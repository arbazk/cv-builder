import { cvSchema, extraKinds, neededPro, plans } from "shared";
import { expect, test } from "vitest";
import examples, { startFrom } from "../site/examples";
import checkCv from "./checkCv";
import { addSection, asKind, blankSection, boxesOf, findSection, sectionGroups, typeOf } from "./extraSections";
import matchJob from "./matchJob";
import outline from "./outline";
import toText from "./toText";

const all = sectionGroups.flatMap(({ types }) => types);

test("every ready-made section can be added and shows what is typed in it", () => {
  expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
  for (const type of all) {
    const cv = cvSchema.parse(addSection(cvSchema.parse({}), type));
    const [extra] = cv.extras;
    expect(typeOf(extra)).toBe(type);
    // Nothing is typed yet, so the CV does not show it. Not even the labels waiting for a value.
    expect(outline(cv)).toEqual([]);
    const items = extra.items.map((item) => ({ ...item, title: item.title || "TITLE", detail: "DETAIL" }));
    const text = toText({ ...cv, extras: [{ ...extra, items, text: extra.kind === "points" ? "TITLE" : "" }] });
    expect(text).toContain(type.title.toUpperCase());
    expect(text).toContain(type.facts ? `${type.facts[0]}: DETAIL` : "TITLE");
  }
});

test("a section employers look for first goes below the summary, others go last", () => {
  const start = cvSchema.parse({ sections: [{ id: "summary" }, { id: "skills" }, { id: "experience", hidden: true }] });
  const withTickets = { ...start, ...addSection(start, findSection("licences")!) };
  expect(withTickets.sections[1].id).toMatch(/^licences-/);
  expect(withTickets.sections.find(({ id }) => id === "experience")?.hidden).toBe(true);
  const both = addSection(withTickets, blankSection);
  expect(both.sections.at(-1)?.id).toMatch(/^own-/);
  expect(both.extras).toHaveLength(2);
});

test("showing a section in another way keeps what was typed", () => {
  const [extra] = cvSchema.parse({ extras: [{ kind: "points", text: "Shifts: nights\nOwn van" }] }).extras;
  const facts = asKind(extra, "facts");
  expect(facts.items).toMatchObject([{ title: "Shifts", detail: "nights" }, { title: "Own van" }]);
  expect(asKind(facts, "points").text).toBe("Shifts, nights\nOwn van");
  expect(asKind(asKind(facts, "tags"), "entries").items).toEqual(facts.items);
  for (const kind of extraKinds) expect(boxesOf(asKind(extra, kind)).length > 0).toBe(kind !== "points");
});

test("a built-in heading can be renamed", () => {
  const cv = cvSchema.parse({ summary: "Hi", sections: [{ id: "summary", title: "About me" }] });
  expect(outline(cv)[0].title).toBe("About me");
});

test.each(examples)("the $id example is complete and can be used on every plan", (example) => {
  expect(checkCv(example.cv, 1)).toEqual([]);
  const order = example.cv.sections.map(({ id }) => id);
  if (order.length) expect(outline(example.cv).map(({ id }) => id)).toEqual(order);
  for (const plan of Object.values(plans)) expect(neededPro(plan, startFrom(example, plan))).toBeNull();
});

test("the job match knows other work than software, also from added sections", () => {
  const labourer = examples.find(({ id }) => id === "labourer")!.cv;
  const { matched, missing } = matchJob("Must have a forklift licence, first aid and manual handling.", labourer);
  expect(matched).toEqual(expect.arrayContaining(["Forklift", "Manual handling"]));
  expect(missing).toEqual(["First aid"]);
});

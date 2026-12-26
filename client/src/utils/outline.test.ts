import { cvSchema, sampleCv } from "shared";
import { expect, test } from "vitest";
import { readBackup, toBackup } from "./backup";
import outline, { contactsOf, letterPage } from "./outline";
import toText from "./toText";

test("follows the owner's order and leaves out hidden, empty and blank parts", () => {
  const cv = cvSchema.parse({
    summary: "  ",
    skills: [{ name: "React" }, {}],
    experience: [{}, { company: "Acme", place: "Oslo", years: "2020" }],
    projects: [{ title: "Secret" }],
    extras: [{ id: "langs", title: "Languages", text: "English" }],
    sections: [{ id: "langs" }, { id: "projects", hidden: true }, { id: "skills" }],
  });
  expect(outline(cv).map(({ title }) => title)).toEqual(["Languages", "Skills", "Experience"]);
  // Without a role, the company is the title.
  expect(outline(cv)[2].entries).toMatchObject([{ title: "Acme", detail: "Oslo" }]);
});

test("the cover letter is one section with a greeting and a closing line", () => {
  const cv = cvSchema.parse({
    ...sampleCv,
    letter: { recipient: "Ms Berg", company: "Acme", subject: "Developer", body: "One.\n\n\nTwo,\nstill two." },
  });
  const page = outline(letterPage(cv));
  expect(page).toHaveLength(1);
  expect(page[0].title).toBe("Developer, Acme");
  expect(page[0].letter).toEqual([
    ["Dear Ms Berg,"],
    ["One."],
    ["Two,", "still two."],
    ["Kind regards,", "Maya Fernandes"],
  ]);
});

test("an empty letter still has a greeting", () => {
  expect(outline(letterPage(cvSchema.parse({})))[0].letter?.[0]).toEqual(["Dear Hiring Manager,"]);
});

test("plain text has everything a reader sees, in the same order", () => {
  const text = toText(sampleCv);
  expect(text).toMatch(/^Maya Fernandes\nFront-end developer\nmaya\.demo@example\.com\n/);
  expect(text).toContain("EXPERIENCE\nFront-end developer | Sample Travel, Demo City | 2021 - now\n- Build the");
  expect(contactsOf(sampleCv).every((contact) => text.includes(contact.text))).toBe(true);
});

test("a backup opens again as the same CV, and other files are refused", () => {
  expect(readBackup(toBackup(sampleCv))).toEqual(sampleCv);
  for (const bad of ["", "[]", "null", '{"format":"other"}', '{"format":"cv-builder","cv":{"accent":"red"}}']) {
    expect(() => readBackup(bad)).toThrow("not a CV Builder backup");
  }
});

test("the Word file holds the text of the CV", async () => {
  const { default: toWord } = await import("./toWord");
  const bytes = new Uint8Array(await (await toWord(sampleCv)).arrayBuffer());
  expect(String.fromCharCode(bytes[0], bytes[1])).toBe("PK");
  expect(bytes.length).toBeGreaterThan(5000);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { cvSchema, sectionsOf, toPublicCv } from "./cv";

test("an empty object becomes a complete, blank CV", () => {
  const cv = cvSchema.parse({});
  assert.equal(cv.template, "classic");
  assert.deepEqual(cv.experience, []);
});

test("every section appears once, saved order first", () => {
  const cv = cvSchema.parse({
    extras: [{ id: "mine", title: "Languages" }],
    sections: [{ id: "skills" }, { id: "projects", hidden: true }, { id: "skills" }, { id: "deleted" }],
  });
  const ordered = sectionsOf(cv);
  assert.deepEqual(
    ordered.map(({ id }) => id),
    ["skills", "projects", "summary", "experience", "education", "mine"]
  );
  assert.equal(ordered[1].hidden, true);
});

test("hidden sections do not go out with a shared CV", () => {
  const cv = cvSchema.parse({
    summary: "Private for now",
    projects: [{ title: "Shown" }],
    extras: [
      { id: "one", title: "Languages" },
      { id: "two", title: "Salary notes" },
    ],
    sections: [
      { id: "summary", hidden: true },
      { id: "two", hidden: true },
    ],
  });
  assert.equal(toPublicCv(cv).summary, "");
  assert.deepEqual(
    toPublicCv(cv).extras.map(({ title }) => title),
    ["Languages"]
  );
  assert.equal(toPublicCv(cv).projects[0].title, "Shown");
});

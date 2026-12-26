import assert from "node:assert/strict";
import { test } from "node:test";
import { cvSchema, sectionIds, sectionsOf, toPublicCv } from "./cv";

test("an empty object becomes a complete, blank CV", () => {
  const cv = cvSchema.parse({});
  assert.equal(cv.template, "classic");
  assert.deepEqual(cv.experience, []);
});

test("every section appears once, saved order first", () => {
  const { sections } = cvSchema.parse({
    sections: [{ id: "skills" }, { id: "projects", hidden: true }, { id: "skills" }],
  });
  const ordered = sectionsOf({ sections });
  assert.deepEqual(
    ordered.map(({ id }) => id),
    ["skills", "projects", "summary", "experience", "education"]
  );
  assert.equal(ordered[1].hidden, true);
  assert.equal(new Set(ordered.map(({ id }) => id)).size, sectionIds.length);
});

test("hidden sections do not go out with a shared CV", () => {
  const cv = cvSchema.parse({
    summary: "Private for now",
    projects: [{ title: "Shown" }],
    sections: [{ id: "summary", hidden: true }],
  });
  assert.equal(toPublicCv(cv).summary, "");
  assert.equal(toPublicCv(cv).projects[0].title, "Shown");
});

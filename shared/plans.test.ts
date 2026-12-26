import assert from "node:assert/strict";
import { test } from "node:test";
import { accents, cvSchema, toPublicCv } from "./cv";
import { neededPro, plans } from "./plans";

const { free, pro } = plans;

test("free covers a complete CV in three designs", () => {
  for (const template of free.templates) {
    const cv = cvSchema.parse({ template, firstName: "Asha", font: "Roboto", textSize: "large" });
    assert.equal(neededPro(free, cv), null);
  }
});

test("the other designs, colours and the cover letter need Pro", () => {
  for (const [change, feature] of [
    [{ template: "modern" }, "This design"],
    [{ accent: accents[1] }, "This colour"],
    [{ letter: { body: "Hello" } }, "The cover letter"],
  ] as const) {
    assert.equal(neededPro(free, cvSchema.parse(change)), feature);
    assert.equal(neededPro(pro, cvSchema.parse(change)), null);
  }
});

test("what was made with Pro can still be edited without it", () => {
  const before = cvSchema.parse({ template: "modern", accent: accents[1], letter: { body: "Hello" } });
  assert.equal(neededPro(free, { ...before, firstName: "New" }, before), null);
  assert.equal(neededPro(free, { ...before, letter: { ...before.letter, body: "" } }, before), null);
  assert.equal(neededPro(free, { ...before, template: "executive" }, before), "This design");
});

test("a shared CV leaves out the cover letter", () => {
  const cv = cvSchema.parse({ letter: { company: "Acme", body: "Private" } });
  assert.equal(JSON.stringify(toPublicCv(cv)).includes("Private"), false);
  assert.equal(JSON.stringify(toPublicCv(cv)).includes("Acme"), false);
});

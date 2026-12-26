import { expect, test } from "vitest";
import { cvSchema } from "shared";
import matchJob from "./matchJob";

const cv = cvSchema.parse({
  summary: "Front-end developer",
  skills: [{ name: "React" }, { name: "NodeJS" }, { name: "Zustand" }],
  experience: [{ description: "Wrote TypeScript and tested it with Jest" }],
});

test("splits the job's skills into matched and missing", () => {
  const result = matchJob("We need React.js, TypeScript, Docker and AWS.", cv);
  expect(result.matched).toEqual(["TypeScript", "React"]);
  expect(result.missing).toEqual(["AWS", "Docker"]);
  expect(result.percent).toBe(50);
});

test("treats different spellings as one skill", () => {
  expect(matchJob("Strong Node.js", cv).matched).toEqual(["Node.js"]);
});

test("does not confuse skills that contain each other", () => {
  expect(matchJob("Java", cvSchema.parse({ skills: [{ name: "JavaScript" }] })).missing).toEqual(["Java"]);
  expect(matchJob("React Native apps", cv)).toMatchObject({ matched: [], missing: ["React Native"] });
  expect(matchJob("C++ and C#", cvSchema.parse({ skills: [{ name: "C#" }] }))).toMatchObject({
    matched: ["C#"],
    missing: ["C++"],
  });
});

test("ignores everyday words", () => {
  expect(matchJob("You express ideas clearly and get enough rest", cv).percent).toBeNull();
});

test("also looks for skills that only the CV lists", () => {
  expect(matchJob("State handled with Zustand", cv).matched).toEqual(["Zustand"]);
});

test("copes with an empty CV and an empty ad", () => {
  expect(matchJob("", {})).toEqual({ matched: [], missing: [], percent: null });
  expect(matchJob("React", {}).missing).toEqual(["React"]);
});

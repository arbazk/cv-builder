import { cvSchema } from "shared";
import { expect, test } from "vitest";
import checkCv from "./checkCv";

const job = { role: "Developer", company: "Acme", years: "2020 - 2022", description: "Built things" };
const good = cvSchema.parse({
  firstName: "Maya",
  lastName: "Fernandes",
  email: "maya@example.com",
  phone: "123",
  summary: "Front-end developer.",
  skills: [{ name: "React" }],
  experience: [{ ...job, years: "2022 - now" }, job],
});

test("finds nothing wrong with a complete CV", () => {
  expect(checkCv(good, 1)).toEqual([]);
});

test("names what is missing", () => {
  const problems = checkCv(cvSchema.parse({ experience: [{ company: "Acme" }] }), 1).join(" ");
  for (const text of ["name", "email", "phone", "skills", "Acme: add your role", "Acme: add the years"]) {
    expect(problems).toContain(text);
  }
});

test("wants the newest job first", () => {
  const cv = { ...good, experience: [...good.experience].reverse() };
  expect(checkCv(cv, 1)).toEqual(["Put your newest job first."]);
});

test("finds repeated skills, long points and too many pages", () => {
  const cv = cvSchema.parse({
    ...good,
    skills: [{ name: "React" }, { name: "react " }],
    experience: [{ ...job, description: "word ".repeat(60) }],
  });
  expect(checkCv(cv, 3)).toHaveLength(3);
});

test("does not count a hidden section", () => {
  expect(checkCv({ ...good, sections: [{ id: "skills", hidden: true, title: "" }] }, 1)).toHaveLength(1);
});

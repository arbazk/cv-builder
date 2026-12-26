import { withoutHidden, type Cv, type Experience } from "shared";
import { typeOf } from "./extraSections";
import { looksLikeEmail } from "./links";

const MAX_SUMMARY = 600;
const MAX_POINT = 250;
const MAX_PAGES = 2;

const pointsOf = (text: string) => text.split("\n").filter((line) => line.trim());

// Sections that say what someone can do, under another heading than Skills.
const SKILL_SECTIONS = ["competencies", "machines", "technology"];

// The last year in "2021 - 2023". A job someone still has counts as the newest.
function endYear({ years }: Experience) {
  if (/now|present|current|today/i.test(years)) return Infinity;
  const found = years.match(/\b(19|20)\d\d\b/g);
  return found ? Number(found.at(-1)) : null;
}

// Things that make a CV hard to read for a person or for hiring software. An empty list is good.
export default function checkCv(fullCv: Cv, pages: number): string[] {
  const cv = withoutHidden(fullCv);
  const problems: string[] = [];
  const check = (problem: unknown, message: string) => {
    if (problem) problems.push(message);
  };

  check(!cv.firstName || !cv.lastName, "Add your first and last name.");
  check(!looksLikeEmail(cv.email), "Add an email address that works.");
  check(!cv.phone, "Add a phone number.");
  check(!cv.summary, "Add a summary of two or three sentences.");
  check(cv.summary.length > MAX_SUMMARY, "Shorten the summary to two or three sentences.");
  const hasSkills = cv.skills.length > 0 || cv.extras.some((extra) => SKILL_SECTIONS.includes(typeOf(extra)?.id || ""));
  check(!hasSkills, "List your skills by name, because software searches for them.");

  const names = cv.skills.map(({ name }) => name.trim().toLowerCase()).filter(Boolean);
  const twice = cv.skills.find(({ name }, index) => names.indexOf(name.trim().toLowerCase()) < index && name.trim());
  check(twice, `${twice?.name} is in your skills twice.`);

  cv.experience.forEach((job, index) => {
    const name = [job.role, job.company].filter(Boolean).join(" at ") || `Job ${index + 1}`;
    check(!job.role, `${name}: add your role.`);
    check(!job.company, `${name}: add the company.`);
    check(endYear(job) === null, `${name}: add the years, such as 2021 - 2023.`);
    check(!job.description.trim(), `${name}: say what you did there.`);
    check(
      pointsOf(job.description).some((point) => point.length > MAX_POINT),
      `${name}: split the long point into shorter ones.`
    );
  });

  const ends = cv.experience.map(endYear).filter((year) => year !== null);
  check(
    ends.some((year, index) => index > 0 && year > ends[index - 1]),
    "Put your newest job first."
  );
  check(pages > MAX_PAGES, `Your CV is ${pages} pages long. Two is enough for most jobs.`);
  return problems;
}

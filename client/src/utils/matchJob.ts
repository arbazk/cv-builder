import type { Cv } from "shared";

// Compares a job ad with a CV. It is a plain word match, so it runs in the browser as you type
// and the job ad is never sent anywhere.

type Skill = { name: string; words?: string[]; exact?: boolean };

// name: how the skill is shown. words: other spellings to look for.
// exact: match capital letters too, for names that are also everyday words.
const KNOWN_SKILLS: Skill[] = [
  { name: "JavaScript", words: ["ES6"] },
  { name: "TypeScript" },
  { name: "React", words: ["React.js", "ReactJS"] },
  { name: "React Native" },
  { name: "Next.js", words: ["NextJS"] },
  { name: "Redux", words: ["Redux Toolkit"] },
  { name: "Vue", words: ["Vue.js", "VueJS"] },
  { name: "Angular", words: ["AngularJS"] },
  { name: "Svelte" },
  { name: "HTML", words: ["HTML5"] },
  { name: "CSS", words: ["CSS3"] },
  { name: "Sass", words: ["SCSS"] },
  { name: "Tailwind CSS", words: ["Tailwind", "TailwindCSS"] },
  { name: "Material UI", words: ["MUI"] },
  { name: "Node.js", words: ["NodeJS", "Node"], exact: true },
  { name: "Express", words: ["Express.js", "ExpressJS"], exact: true },
  { name: "NestJS", words: ["Nest.js"] },
  { name: "GraphQL" },
  { name: "REST APIs", words: ["REST API", "RESTful", "REST"], exact: true },
  { name: "Python" },
  { name: "Django" },
  { name: "FastAPI" },
  { name: "Java" },
  { name: "Spring Boot" },
  { name: "C#" },
  { name: "C++" },
  { name: ".NET" },
  { name: "PHP" },
  { name: "Laravel" },
  { name: "Golang" },
  { name: "SQL" },
  { name: "MongoDB", words: ["Mongo"] },
  { name: "PostgreSQL", words: ["Postgres"] },
  { name: "MySQL" },
  { name: "Redis" },
  { name: "AWS", words: ["Amazon Web Services"] },
  { name: "Azure" },
  { name: "Google Cloud", words: ["GCP"] },
  { name: "Docker" },
  { name: "Kubernetes", words: ["K8s"] },
  { name: "Terraform" },
  { name: "CI/CD" },
  { name: "Git" },
  { name: "Jest" },
  { name: "Cypress" },
  { name: "Playwright" },
  { name: "Figma" },
  { name: "Agile", words: ["Scrum"] },
];

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "Java" must not match "JavaScript", and "React" must not match "React Native",
// so a match may not touch a letter, digit, + or #.
function mentions(text: string, { name, words = [], exact }: Skill) {
  const options = [name, ...words].map(escape).join("|");
  return new RegExp(
    `(?<![\\w.])(?:${options})(?![\\w+#])`,
    exact ? "" : "i"
  ).test(text);
}

function cvToText(cv: Partial<Cv>) {
  const entries = (["skills", "experience", "projects", "education", "extras"] as const).flatMap<object | undefined>(
    (field) => cv[field] || []
  );
  return [cv.summary, ...entries.flatMap((entry) => Object.values(entry || {}) as string[])]
    .filter((value) => typeof value === "string")
    .join("\n");
}

export default function matchJob(jobText: string, cv: Partial<Cv>) {
  // Hide "React Native" while looking for "React", so one does not count as the other.
  const readable = (text: string) => ({
    has: (skill: Skill) =>
      mentions(
        skill.name === "React" ? text.replace(/react[ -]native/gi, " ") : text,
        skill
      ),
  });

  // The CV's own skills count as well, so the match is not limited to the list above.
  const own = (cv.skills || [])
    .map((skill) => skill?.name?.trim())
    .filter(Boolean)
    .filter((name) => !KNOWN_SKILLS.some((known) => mentions(name, known)))
    .map((name): Skill => ({ name }));

  const job = readable(jobText);
  const mine = readable(cvToText(cv));
  const wanted = [...KNOWN_SKILLS, ...own].filter((skill) => job.has(skill));
  const matched = wanted.filter((skill) => mine.has(skill)).map((s) => s.name);
  const missing = wanted.filter((skill) => !mine.has(skill)).map((s) => s.name);

  return {
    matched,
    missing,
    percent: wanted.length ? Math.round((matched.length / wanted.length) * 100) : null,
  };
}

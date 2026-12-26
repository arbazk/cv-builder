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
  { name: "Machine learning" },
  { name: "Data analysis", words: ["data analytics"] },
  { name: "ISO 27001" },
  { name: "SOC 2", words: ["SOC2"] },
  // Site work, trades and transport
  { name: "Forklift", words: ["fork lift", "fork-lift"] },
  { name: "Telehandler" },
  { name: "Excavator" },
  { name: "Manual handling" },
  { name: "Working at height", words: ["work at height", "working at heights"] },
  { name: "Health and safety", words: ["health & safety", "site safety", "HSE"] },
  { name: "First aid" },
  { name: "Driving licence", words: ["driver's licence", "driver's license", "driving license", "driver licence"] },
  { name: "Concreting", words: ["concrete"] },
  { name: "Groundworks", words: ["groundwork"] },
  { name: "Scaffolding" },
  { name: "Bricklaying" },
  { name: "Carpentry", words: ["joinery"] },
  { name: "Plumbing" },
  { name: "Welding" },
  { name: "Painting" },
  { name: "Fault finding", words: ["troubleshooting"] },
  { name: "Inspection and testing" },
  { name: "Route planning" },
  { name: "Stock control", words: ["inventory management", "inventory control", "stock management"] },
  { name: "Quality control", words: ["quality assurance"] },
  // Service, health and teaching
  { name: "Customer service" },
  { name: "Cash handling" },
  { name: "Food hygiene", words: ["food safety", "HACCP"] },
  { name: "Menu planning" },
  { name: "Patient care" },
  { name: "Medication administration", words: ["administering medication", "administer medication"] },
  { name: "Wound care" },
  { name: "Triage" },
  { name: "Lesson planning" },
  // Office and leadership
  { name: "Excel", exact: true },
  { name: "Microsoft Office", words: ["MS Office"] },
  { name: "SAP", exact: true },
  { name: "AutoCAD" },
  { name: "Salesforce" },
  { name: "CRM" },
  { name: "Negotiation", words: ["negotiating"] },
  { name: "Bookkeeping" },
  { name: "Payroll" },
  { name: "Forecasting" },
  { name: "Budgeting", words: ["budget management", "budget"] },
  { name: "Project management" },
  { name: "PMP", exact: true },
  { name: "PRINCE2" },
  { name: "Risk management", words: ["risk assessment"] },
  { name: "Stakeholder management" },
  { name: "Vendor management", words: ["supplier management"] },
  { name: "Due diligence" },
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
  const entries = (["skills", "experience", "projects", "education", "extras"] as const)
    .flatMap<object | undefined>((field) => cv[field] || [])
    .concat((cv.extras || []).flatMap((extra) => extra?.items || []));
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

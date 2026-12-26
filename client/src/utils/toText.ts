import type { Cv, Skill } from "shared";
import outline, { contactsOf, fullName, linesOf, type Fact } from "./outline";

export const skillText = ({ name, level }: Skill) => (level ? `${name} (${level})` : name);
export const factText = ({ label, value }: Fact) => (label ? `${label}: ${value}` : value);

// Plain text, for application forms that ask people to paste their CV.
export default function toText(cv: Cv) {
  const blocks = [
    [fullName(cv), cv.headline, ...contactsOf(cv).map((contact) => contact.text)],
    ...outline(cv).map(({ title, text = "", points, skills = [], facts = [], entries = [] }) => [
      title.toUpperCase(),
      text,
      ...linesOf(points).map((line) => `- ${line}`),
      skills.map(skillText).join(", "),
      ...facts.map(factText),
      ...entries.flatMap((entry) => [
        [entry.title, entry.detail, entry.years].filter(Boolean).join(" | "),
        ...linesOf(entry.text).map((line) => `- ${line}`),
      ]),
    ]),
  ];
  return `${blocks.map((lines) => lines.filter(Boolean).join("\n")).join("\n\n")}\n`;
}

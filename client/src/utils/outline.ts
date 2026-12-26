import { emptyCv, sectionsOf, type Cv, type Extra, type Skill } from "shared";

// What a CV says, apart from how it looks. The designs, the Word file and the plain text are all
// made from this, so they always have the same content in the same order.

export type Entry = { id: string; title: string; detail?: string; years: string; text?: string };
export type Fact = { id: string; label: string; value: string };
export type OutlineSection = {
  id: string;
  title: string;
  text?: string;
  points?: string;
  // Short things side by side: skills, languages, tools.
  skills?: Skill[];
  facts?: Fact[];
  entries?: Entry[];
  letter?: string[][];
};

const LETTER = "letter";

export const fullName = (cv: Cv) => [cv.firstName, cv.lastName].filter(Boolean).join(" ");

export const linesOf = (text = "") =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

// The form adds a blank entry before anything is typed, so skip those.
const filled = <T extends { id: string }>(list: T[]) =>
  list.filter(({ id: _id, ...texts }) => Object.values(texts).some(Boolean));
const joined = (...parts: string[]) => parts.filter(Boolean).join(", ");

const sections: Record<string, { title: string; read: (cv: Cv) => Partial<OutlineSection> }> = {
  summary: { title: "Summary", read: (cv) => ({ text: cv.summary }) },
  experience: {
    title: "Experience",
    read: (cv) => ({
      entries: filled(cv.experience).map(({ id, role, company, place, years, description }) => ({
        id,
        title: role || company,
        detail: role ? joined(company, place) : place,
        years,
        text: description,
      })),
    }),
  },
  projects: {
    title: "Projects",
    read: (cv) => ({
      entries: filled(cv.projects).map(({ id, title, years, description }) => ({
        id,
        title,
        years,
        text: description,
      })),
    }),
  },
  education: {
    title: "Education",
    read: (cv) => ({
      entries: filled(cv.education).map(({ id, qualification, institution, years, result }) => ({
        id,
        title: qualification,
        detail: joined(institution, result),
        years,
      })),
    }),
  },
  skills: { title: "Skills", read: (cv) => ({ skills: filled(cv.skills) }) },
};

const extraContent = ({ kind, text, items }: Extra): Partial<OutlineSection> => {
  if (kind === "points") return { points: text };
  if (kind === "facts") {
    return {
      facts: items.filter(({ detail }) => detail).map(({ id, title, detail }) => ({ id, label: title, value: detail })),
    };
  }
  const list = filled(items);
  if (kind === "tags") {
    return { skills: list.filter(({ title }) => title).map(({ id, title, detail }) => ({ id, name: title, level: detail })) };
  }
  return {
    entries: list.map(({ id, title, detail, years, description }) => ({
      id,
      title: title || detail,
      detail: title ? detail : "",
      years,
      text: description,
    })),
  };
};

// What fits in the narrow column of a design that has one.
export const isNarrow = ({ skills, facts }: OutlineSection) => Boolean(skills || facts);

export const usualTitle = (id: string) => sections[id]?.title;

export const sectionTitle = (cv: Cv, id: string) =>
  cv.sections.find((section) => section.id === id)?.title ||
  usualTitle(id) || cv.extras.find((extra) => extra.id === id)?.title || "Untitled";

// The sections in the owner's order, without the hidden and the empty ones.
export default function outline(cv: Cv): OutlineSection[] {
  return sectionsOf(cv)
    .filter(({ hidden }) => !hidden)
    .map(({ id }) => {
      const extra = cv.extras.find((item) => item.id === id);
      const content =
        id === LETTER ? { letter: letterParts(cv, extra?.text) } : sections[id]?.read(cv) || (extra && extraContent(extra));
      return { id, title: sectionTitle(cv, id), ...content };
    })
    .filter(({ id: _id, title: _title, ...content }) =>
      Object.values(content).some((value) => (typeof value === "string" ? value.trim() : value?.length))
    );
}

const letterParts = (cv: Cv, body = "") =>
  [
    `Dear ${cv.letter.recipient || "Hiring Manager"},`,
    ...body.split(/\n\s*\n/),
    `Kind regards,\n${fullName(cv)}`,
  ]
    .map(linesOf)
    .filter((lines) => lines.length > 0);

// The cover letter as a CV with one section, so every design can show it without knowing about it.
export const letterPage = (cv: Cv): Cv => {
  const { subject, company, body } = cv.letter;
  return {
    ...cv,
    summary: "",
    experience: [],
    projects: [],
    education: [],
    skills: [],
    sections: [],
    extras: [
      {
        id: LETTER,
        title: joined(subject || "Application", company),
        kind: "points",
        private: false,
        text: body || emptyCv.letter.body,
        items: [],
      },
    ],
  };
};

export type ContactItem = { kind: "email" | "phone" | "address" | "link"; text: string };

export const contactsOf = (cv: Cv): ContactItem[] =>
  (
    [
      { kind: "email", text: cv.email },
      { kind: "phone", text: cv.phone },
      { kind: "address", text: cv.address },
      { kind: "link", text: cv.website },
      { kind: "link", text: cv.linkedin },
      { kind: "link", text: cv.github },
    ] as const
  ).filter(({ text }) => text);

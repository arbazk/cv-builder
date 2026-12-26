import { z } from "zod";

// The one description of a CV. The server checks every save against it,
// and both sides take their TypeScript types from it.

const line = z.string().max(300).default("");
const paragraph = z.string().max(5000).default("");
const list = <T extends z.ZodType>(entry: T) => z.array(entry).max(50).default([]);

// Each entry keeps its id when it moves, so the form can follow it.
export const newId = () => Math.random().toString(36).slice(2, 12);
const id = z.string().max(40).default(newId);

export const experienceSchema = z.object({
  id,
  role: line,
  company: line,
  place: line,
  years: line,
  description: paragraph,
});

export const projectSchema = z.object({ id, title: line, years: line, description: paragraph });

export const educationSchema = z.object({
  id,
  qualification: line,
  institution: line,
  years: line,
  result: line,
});

export const skillSchema = z.object({ id, name: line, level: line });

// A section beyond the usual ones, such as Languages, and how it looks: lines of text, entries with
// dates, short tags, or a label and a value. "points" uses the text, the others use the items.
export const extraKinds = ["points", "entries", "tags", "facts"] as const;
export const extraItemSchema = z.object({ id, title: line, detail: line, years: line, description: paragraph });
export const extraSchema = z.object({
  id,
  title: line,
  kind: z.enum(extraKinds).default("points"),
  // Left out of share links, for things like a date of birth or the phone number of a reference.
  private: z.boolean().default(false),
  text: paragraph,
  items: list(extraItemSchema),
});

// The order here is the order of a new CV.
export const sectionIds = ["summary", "experience", "projects", "education", "skills"] as const;
export const sectionSchema = z.object({
  // One of the ids above, or the id of a section of their own.
  id: z.string().max(40),
  hidden: z.boolean().default(false),
  // A heading of their own for one of the usual sections.
  title: line,
});

export const templateIds = [
  "classic",
  "banner",
  "sidebar",
  "modern",
  "split",
  "executive",
  "ledger",
  "compact",
  "portrait",
  "boardroom",
  "profile",
  "timeline",
  "studio",
  "heritage",
] as const;

// Dark colours only, because some designs put white text on them.
export const accents = ["#26324b", "#1f4e8c", "#0f5e5a", "#2c5e36", "#7a2237", "#4b2f99", "#1f1f1f"] as const;
export const fonts = ["Inter", "Roboto", "Noto Serif"] as const;
export const textSizes = ["small", "normal", "large"] as const;

// The greeting and the closing line are added by the design.
export const letterSchema = z.object({
  recipient: line,
  company: line,
  subject: line,
  body: paragraph,
});

export const cvSchema = z.object({
  // For the owner only, to tell their CVs apart.
  name: z.string().trim().min(1).max(100).default("My CV"),
  template: z.enum(templateIds).default("classic"),
  accent: z.enum(accents).default(accents[0]),
  font: z.enum(fonts).default("Inter"),
  textSize: z.enum(textSizes).default("normal"),
  // The order of the sections, and which ones are left out.
  sections: list(sectionSchema),
  // The job ad this CV is written for.
  jobAd: z.string().max(20_000).default(""),
  firstName: line,
  lastName: line,
  // The job title under the name.
  headline: line,
  email: line,
  phone: line,
  website: line,
  linkedin: line,
  github: line,
  address: line,
  summary: paragraph,
  // A picture is stored as a data URL. Anything else, such as a link to another site, is refused.
  image: z
    .string()
    .max(4_000_000)
    .regex(/^(data:image\/(png|jpeg|gif|webp);base64,.*)?$/, "Use a PNG, JPEG, GIF or WebP picture")
    .default(""),
  experience: list(experienceSchema),
  projects: list(projectSchema),
  education: list(educationSchema),
  skills: list(skillSchema),
  extras: list(extraSchema),
  letter: letterSchema.prefault({}),
});

export type Cv = z.infer<typeof cvSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type Extra = z.infer<typeof extraSchema>;
export type ExtraItem = z.infer<typeof extraItemSchema>;
export type ExtraKind = Extra["kind"];
export type Skill = z.infer<typeof skillSchema>;

export const emptyCv: Cv = cvSchema.parse({});

export type TemplateId = Cv["template"];

// A CV as the API returns it to its owner.
export type SavedCv = Cv & { id: string; updatedAt: string; shareId?: string };

// Every section exactly once, in the owner's order. Ones the order does not mention come last.
export function sectionsOf({ sections, extras }: Pick<Cv, "sections" | "extras">): Section[] {
  const ids: string[] = [...sectionIds, ...extras.map((extra) => extra.id)];
  const saved = new Map(
    sections.filter(({ id }) => ids.includes(id)).map((section) => [section.id, section])
  );
  const missing = ids.filter((id) => !saved.has(id));
  return [...saved.values(), ...missing.map((id) => ({ id, hidden: false, title: "" }))];
}

// The CV as a reader sees it: what is in hidden sections is gone.
export function withoutHidden(cv: Cv): Cv {
  const sections = sectionsOf(cv);
  const hidden = new Set(sections.filter((section) => section.hidden).map(({ id }) => id));
  const blank = sectionIds.filter((id) => hidden.has(id)).map((id) => [id, emptyCv[id]]);
  return {
    ...cv,
    ...Object.fromEntries(blank),
    sections: sections.filter((section) => !section.hidden),
    extras: cv.extras.filter(({ id }) => !hidden.has(id)),
  };
}

// A shared link can end up anywhere, so contact details at home, notes to yourself,
// the cover letter, and hidden or private sections never leave the server.
export const toPublicCv = (cv: Cv): Cv => ({
  ...withoutHidden(cv),
  phone: "",
  address: "",
  name: "",
  jobAd: "",
  letter: emptyCv.letter,
  extras: withoutHidden(cv).extras.filter((extra) => !extra.private),
});

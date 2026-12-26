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

export const templateIds = ["classic", "banner", "sidebar"] as const;

export const cvSchema = z.object({
  // For the owner only, to tell their CVs apart.
  name: z.string().trim().min(1).max(100).default("My CV"),
  template: z.enum(templateIds).default("classic"),
  // The job ad this CV is written for.
  jobAd: z.string().max(20_000).default(""),
  firstName: line,
  lastName: line,
  email: line,
  phone: line,
  website: line,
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
});

export type Cv = z.infer<typeof cvSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Skill = z.infer<typeof skillSchema>;

export const emptyCv: Cv = cvSchema.parse({});

export type TemplateId = Cv["template"];

// A CV as the API returns it to its owner.
export type SavedCv = Cv & { id: string; updatedAt: string; shareId?: string };

// A shared link can end up anywhere, so contact details at home and notes to yourself stay private.
const PRIVATE = { phone: "", address: "", name: "", jobAd: "" };

export const toPublicCv = (cv: Cv): Cv => ({ ...cv, ...PRIVATE });

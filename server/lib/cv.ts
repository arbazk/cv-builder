import type { User } from "../stores/types";

type Entry = Record<string, string>;

export type Cv = {
  firstName: string;
  lastName: string;
  email: string;
  mobileNo: string;
  portfolio: string;
  careerObjective: string;
  address: string;
  image: string;
  education: Entry[];
  skills: Entry[];
  experience: Entry[];
  projects: Entry[];
};

const TEXT_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "mobileNo",
  "portfolio",
  "careerObjective",
  "address",
  "image",
] as const;
const LIST_FIELDS = ["education", "skills", "experience", "projects"] as const;

// A shared link can end up anywhere, so phone number and address stay private.
const PRIVATE_FIELDS: string[] = ["mobileNo", "address"];

const isEntry = (item: unknown): item is Entry =>
  item !== null && typeof item === "object" && !Array.isArray(item);

// Keeps only the fields a user may edit. Returns { changes } or { error }.
export function readChanges(
  body: Record<string, unknown> = {}
): { changes: Partial<Cv>; error?: undefined } | { error: string } {
  const changes: Partial<Cv> = {};
  for (const field of TEXT_FIELDS) {
    const value = body[field];
    if (value == null) continue;
    if (typeof value !== "string") return { error: `${field} must be text` };
    changes[field] = value;
  }
  for (const field of LIST_FIELDS) {
    const value = body[field];
    if (value == null) continue;
    if (!Array.isArray(value) || !value.every(isEntry)) {
      return { error: `${field} must be a list of entries` };
    }
    changes[field] = value;
  }
  return { changes };
}

// What the owner gets back: everything except the password hash.
export function toOwner(user: User) {
  const { password: _password, ...rest } = user;
  return rest;
}

export function toPublic(user: User) {
  const fields = [...TEXT_FIELDS, ...LIST_FIELDS].filter(
    (field) => !PRIVATE_FIELDS.includes(field)
  );
  return {
    template: user.shareTemplate,
    cv: Object.fromEntries(fields.map((field) => [field, user[field]])),
  };
}

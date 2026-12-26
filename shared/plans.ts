import { accents, emptyCv, templateIds, type Cv, type TemplateId } from "./cv";

// What the free plan and Pro allow. The server enforces it, and the app reads the same rules to
// show what is locked, so the two cannot disagree.

export type Plan = {
  id: "free" | "pro";
  maxCvs: number;
  templates: readonly TemplateId[];
  colours: boolean;
  letter: boolean;
  share: boolean;
  word: boolean;
};

export const plans: Record<Plan["id"], Plan> = {
  free: {
    id: "free",
    maxCvs: 1,
    templates: ["classic", "banner", "sidebar"],
    colours: false,
    letter: false,
    share: false,
    word: false,
  },
  pro: {
    id: "pro",
    maxCvs: 30,
    templates: templateIds,
    colours: true,
    letter: true,
    share: true,
    word: true,
  },
};

// amount is in the smallest unit of the currency, such as cents.
export type Pass = { id: "month" | "year"; name: string; days: number; amount: number; currency: string };

export type Order = Pick<Pass, "days" | "amount" | "currency"> & { id: string; status: "pending" | "paid" };

export type Account = { userName: string; email: string; plan: Plan["id"]; proUntil: string | null };

// Names the part of Pro that a change needs, or null. "before" is the CV as it is saved now:
// what someone made while they had Pro stays theirs, so only something new is refused.
export function neededPro(plan: Plan, cv: Cv, before: Cv = emptyCv): string | null {
  if (!plan.templates.includes(cv.template) && cv.template !== before.template) return "This design";
  if (!plan.colours && cv.accent !== accents[0] && cv.accent !== before.accent) return "This colour";
  const letterFields = Object.keys(cv.letter) as (keyof Cv["letter"])[];
  if (!plan.letter && letterFields.some((key) => cv.letter[key] && cv.letter[key] !== before.letter[key])) {
    return "The cover letter";
  }
  return null;
}

export const needsPro = (feature: string) => `${feature} is part of Pro`;

import type { ComponentType } from "react";
import type { Cv, TemplateId } from "shared";
import oneColumn from "./OneColumn";
import twoColumns from "./TwoColumns";

export type Template = {
  id: TemplateId;
  name: string;
  about: string;
  Component: ComponentType<{ cv: Cv }>;
};

// To add a design:
// 1. Add its id to shared/cv.ts, and to shared/plans.ts if it is free.
// 2. List it here. A new layout is a component that takes { cv }.
// 3. Style it in styles/cv.css. The PDF copies text, background colours, bottom borders, bullets
//    and round photos, so a design can use only those.
// 4. Say what it is good for in site/templateAdvice.ts, which makes its public page.
const templates: Template[] = [
  { id: "classic", name: "Classic", about: "Centred name, thin lines", Component: oneColumn("cv-classic") },
  { id: "banner", name: "Banner", about: "Shaded headings", Component: oneColumn("cv-banner") },
  { id: "sidebar", name: "Sidebar", about: "Dark column on the left", Component: twoColumns("cv-sidebar", true) },
  { id: "modern", name: "Modern", about: "A band of colour on top", Component: oneColumn("cv-modern") },
  { id: "split", name: "Split", about: "Light column on the right", Component: twoColumns("cv-split", false) },
  { id: "executive", name: "Executive", about: "Large type, lots of calm", Component: oneColumn("cv-executive") },
  { id: "ledger", name: "Ledger", about: "Headings in the margin", Component: oneColumn("cv-ledger") },
  { id: "compact", name: "Compact", about: "Small margins, fits more", Component: oneColumn("cv-compact") },
];

export const findTemplate = (id: string) => templates.find((template) => template.id === id) || templates[0];

export default templates;

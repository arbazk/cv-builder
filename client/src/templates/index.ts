import type { ComponentType } from "react";
import type { Cv, TemplateId } from "shared";
import Banner from "./Banner";
import Classic from "./Classic";
import Sidebar from "./Sidebar";

type Template = { id: TemplateId; name: string; Component: ComponentType<{ cv: Cv }> };

// To add a design, write a component that takes { cv }, list it here and add its id to shared/cv.ts.
const templates: Template[] = [
  { id: "classic", name: "Classic", Component: Classic },
  { id: "banner", name: "Banner", Component: Banner },
  { id: "sidebar", name: "Sidebar", Component: Sidebar },
];

export default templates;

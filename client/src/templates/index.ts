import type { ComponentType } from "react";
import type { Cv } from "shared";
import Banner from "./Banner";
import Classic from "./Classic";
import Sidebar from "./Sidebar";

type Template = { id: string; name: string; Component: ComponentType<{ cv: Cv }> };

// To add a design, write a component that takes { cv } and list it here.
const templates: Template[] = [
  { id: "classic", name: "Classic", Component: Classic },
  { id: "banner", name: "Banner", Component: Banner },
  { id: "sidebar", name: "Sidebar", Component: Sidebar },
];

export const findTemplate = (id?: string) => templates.find((template) => template.id === id);

export default templates;

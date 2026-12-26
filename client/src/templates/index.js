import Banner from "./Banner";
import Classic from "./Classic";
import Sidebar from "./Sidebar";

// To add a design, write a component that takes { cv } and list it here.
const templates = [
  { id: "classic", name: "Classic", Component: Classic },
  { id: "banner", name: "Banner", Component: Banner },
  { id: "sidebar", name: "Sidebar", Component: Sidebar },
];

export const findTemplate = (id) => templates.find((template) => template.id === id);

export default templates;

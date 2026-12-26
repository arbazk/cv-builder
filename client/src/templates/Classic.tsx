import type { Cv } from "shared";
import { Contact, Photo, Sections, fullName } from "./parts";

export default function Classic({ cv }: { cv: Cv }) {
  return (
    <div className="cv cv-classic">
      <header>
        <Photo cv={cv} />
        <h1>{fullName(cv)}</h1>
        <Contact cv={cv} />
      </header>
      <Sections cv={cv} />
    </div>
  );
}

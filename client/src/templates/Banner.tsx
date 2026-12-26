import type { Cv } from "shared";
import { Contact, Photo, Sections, fullName } from "./parts";

export default function Banner({ cv }: { cv: Cv }) {
  return (
    <div className="cv cv-banner">
      <header>
        <div>
          <h1>{fullName(cv)}</h1>
          <Contact cv={cv} />
        </div>
        <Photo cv={cv} />
      </header>
      <Sections cv={cv} />
    </div>
  );
}

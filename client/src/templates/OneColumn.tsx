import type { Cv } from "shared";
import { Contact, Headline, Name, Photo, Sections } from "./parts";

// For designs with everything in one column. What sets them apart is in cv.css, under "className".
const oneColumn = (className: string) =>
  function OneColumn({ cv }: { cv: Cv }) {
    return (
      <div className={`cv ${className}`}>
        <header>
          <div className="cv-top">
            <Name cv={cv} />
            <Headline cv={cv} />
          </div>
          <Contact cv={cv} />
          <Photo cv={cv} />
        </header>
        <Sections cv={cv} />
      </div>
    );
  };

export default oneColumn;

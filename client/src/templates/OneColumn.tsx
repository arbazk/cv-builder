import type { Cv } from "shared";
import { isNarrow, type OutlineSection } from "../utils/outline";
import { Contact, Headline, Name, Photo, Sections } from "./parts";

// For designs with a header on top. What sets them apart is in cv.css, under "className".
// With "side", short sections and the ones it names go to a narrow column next to the others.
const oneColumn = (className: string, side?: string[]) =>
  function OneColumn({ cv }: { cv: Cv }) {
    const isSide = (section: OutlineSection) => isNarrow(section) || Boolean(side?.includes(section.id));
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
        {side ? (
          <div className="cv-columns">
            <div>
              <Sections cv={cv} only={(section) => !isSide(section)} />
            </div>
            <aside>
              <Sections cv={cv} only={isSide} />
            </aside>
          </div>
        ) : (
          <Sections cv={cv} />
        )}
      </div>
    );
  };

export default oneColumn;

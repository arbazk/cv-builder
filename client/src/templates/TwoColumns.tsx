import type { Cv } from "shared";
import { isNarrow } from "../utils/outline";
import { Contact, Headline, Name, Photo, Section, Sections } from "./parts";

// For designs with a side column. cv.css puts it on the left or the right.
// The name comes first, so software that reads the text meets it before anything else.
const twoColumns = (className: string, sideFirst: boolean) =>
  function TwoColumns({ cv }: { cv: Cv }) {
    const side = (
      <aside>
        <Photo cv={cv} />
        <Section title="Contact">
          <Contact cv={cv} />
        </Section>
        <Sections cv={cv} only={isNarrow} />
      </aside>
    );
    return (
      <div className={`cv ${className}`}>
        <div className="cv-top">
          <Name cv={cv} />
          <Headline cv={cv} />
        </div>
        {sideFirst && side}
        <div className="cv-main">
          <Sections cv={cv} only={(section) => !isNarrow(section)} />
        </div>
        {!sideFirst && side}
      </div>
    );
  };

export default twoColumns;

import type { Cv } from "shared";
import { Contact, Photo, Section, Sections, fullName } from "./parts";

export default function Sidebar({ cv }: { cv: Cv }) {
  return (
    <div className="cv cv-sidebar">
      {/* First, so software that reads the text meets the name before anything else. */}
      <h1>{fullName(cv)}</h1>
      <aside>
        <Photo cv={cv} />
        <Section title="Contact">
          <Contact cv={cv} />
        </Section>
        <Sections cv={cv} only={["skills"]} />
      </aside>
      <div className="cv-main">
        <Sections cv={cv} except={["skills"]} />
      </div>
    </div>
  );
}

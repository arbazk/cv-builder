import type { Cv } from "shared";
import { Contact, Photo, Section, Sections, fullName } from "./parts";

export default function Sidebar({ cv }: { cv: Cv }) {
  return (
    <div className="cv cv-sidebar">
      <aside>
        <Photo cv={cv} />
        <Section title="Contact">
          <Contact cv={cv} />
        </Section>
        <Sections cv={cv} only={["skills"]} />
      </aside>
      <div className="cv-main">
        <h1>{fullName(cv)}</h1>
        <Sections cv={cv} except={["skills"]} />
      </div>
    </div>
  );
}

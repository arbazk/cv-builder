import type { Cv } from "shared";
import { Contact, Education, Experience, Photo, Projects, Section, Skills, Summary, fullName } from "./parts";

export default function Sidebar({ cv }: { cv: Cv }) {
  return (
    <div className="cv cv-sidebar">
      <aside>
        <Photo cv={cv} />
        <Section title="Contact">
          <Contact cv={cv} />
        </Section>
        <Skills cv={cv} />
      </aside>
      <div className="cv-main">
        <h1>{fullName(cv)}</h1>
        <Summary cv={cv} title="About" />
        <Experience cv={cv} />
        <Projects cv={cv} />
        <Education cv={cv} />
      </div>
    </div>
  );
}

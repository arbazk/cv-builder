import type { Cv } from "shared";
import { Contact, Education, Experience, Photo, Projects, Skills, Summary, fullName } from "./parts";

export default function Classic({ cv }: { cv: Cv }) {
  return (
    <div className="cv cv-classic">
      <header>
        <Photo cv={cv} />
        <h1>{fullName(cv)}</h1>
        <Contact cv={cv} />
      </header>
      <Summary cv={cv} />
      <Experience cv={cv} />
      <Projects cv={cv} />
      <Education cv={cv} />
      <Skills cv={cv} />
    </div>
  );
}

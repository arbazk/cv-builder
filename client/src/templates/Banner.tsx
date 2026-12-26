import type { Cv } from "shared";
import { Contact, Education, Experience, Photo, Projects, Skills, Summary, fullName } from "./parts";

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
      <Summary cv={cv} />
      <Education cv={cv} />
      <Experience cv={cv} />
      <Projects cv={cv} />
      <Skills cv={cv} />
    </div>
  );
}

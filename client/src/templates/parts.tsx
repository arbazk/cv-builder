import type { ComponentType, ReactNode } from "react";
import { sectionsOf, type Cv, type sectionIds } from "shared";
import { looksLikeEmail, toLink } from "../utils/links";

type WithCv = { cv: Cv };

export const fullName = (cv: Cv) =>
  [cv.firstName, cv.lastName].filter(Boolean).join(" ") || "Your name";

export const Photo = ({ cv }: WithCv) =>
  cv.image ? <img className="cv-photo" src={cv.image} alt={fullName(cv)} /> : null;

export const Section = ({
  title,
  show = true,
  children,
}: {
  title: string;
  show?: boolean;
  children: ReactNode;
}) =>
  show ? (
    <section className="cv-section">
      <h2>{title}</h2>
      {children}
    </section>
  ) : null;

const lines = (text = "") =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const Points = ({ text }: { text?: string }) => {
  const points = lines(text);
  if (points.length === 0) return null;
  if (points.length === 1) return <p>{points[0]}</p>;
  return (
    <ul>
      {points.map((point, index) => (
        <li key={index}>{point}</li>
      ))}
    </ul>
  );
};

// The form adds a blank entry before anything is typed, so skip those.
const filled = <T extends { id: string }>(list: T[]) =>
  list.filter(({ id: _id, ...texts }) => Object.values(texts).some(Boolean));
const joined = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(", ");

const Entry = ({
  title,
  detail,
  years,
  text,
}: {
  title: string;
  detail?: string;
  years: string;
  text?: string;
}) => (
  <article className="cv-entry">
    <div className="cv-entry-head">
      <strong>{title}</strong>
      <span>{years}</span>
    </div>
    {detail && <div className="cv-entry-detail">{detail}</div>}
    <Points text={text} />
  </article>
);

const Summary = ({ cv }: WithCv) => (
  <Section title={TITLES.summary} show={Boolean(cv.summary)}>
    <p>{cv.summary}</p>
  </Section>
);

const Experience = ({ cv }: WithCv) => (
  <Section title={TITLES.experience} show={filled(cv.experience).length > 0}>
    {filled(cv.experience).map((job) => (
      <Entry
        key={job.id}
        title={job.role || job.company}
        detail={job.role ? joined(job.company, job.place) : job.place}
        years={job.years}
        text={job.description}
      />
    ))}
  </Section>
);

const Projects = ({ cv }: WithCv) => (
  <Section title={TITLES.projects} show={filled(cv.projects).length > 0}>
    {filled(cv.projects).map((project) => (
      <Entry
        key={project.id}
        title={project.title}
        years={project.years}
        text={project.description}
      />
    ))}
  </Section>
);

const Education = ({ cv }: WithCv) => (
  <Section title={TITLES.education} show={filled(cv.education).length > 0}>
    {filled(cv.education).map((item) => (
      <Entry
        key={item.id}
        title={item.qualification}
        detail={joined(item.institution, item.result)}
        years={item.years}
      />
    ))}
  </Section>
);

const Skills = ({ cv }: WithCv) => (
  <Section title={TITLES.skills} show={filled(cv.skills).length > 0}>
    <ul className="cv-skills">
      {filled(cv.skills).map((skill) => (
        <li key={skill.id}>
          {skill.name}
          {skill.level && <small> ({skill.level})</small>}
        </li>
      ))}
    </ul>
  </Section>
);

const ContactLink = ({ href, children }: { href?: string; children: string }) =>
  href ? (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ) : (
    children
  );

export const Contact = ({ cv }: WithCv) => (
  <address className="cv-contact">
    {cv.email && (
      <div>
        <ContactLink href={looksLikeEmail(cv.email) ? `mailto:${cv.email}` : undefined}>
          {cv.email}
        </ContactLink>
      </div>
    )}
    {cv.phone && <div>{cv.phone}</div>}
    {cv.address && <div>{cv.address}</div>}
    {cv.website && (
      <div>
        <ContactLink href={toLink(cv.website)}>{cv.website}</ContactLink>
      </div>
    )}
  </address>
);

type SectionId = (typeof sectionIds)[number];

const sections: Record<SectionId, ComponentType<WithCv>> = {
  summary: Summary,
  experience: Experience,
  projects: Projects,
  education: Education,
  skills: Skills,
};

const TITLES: Record<string, string> = {
  summary: "Summary",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  skills: "Skills",
};

export const sectionTitle = (cv: Cv, id: string) =>
  TITLES[id] || cv.extras.find((extra) => extra.id === id)?.title || "Untitled";

const Extra = ({ cv, id }: WithCv & { id: string }) => {
  const text = cv.extras.find((extra) => extra.id === id)?.text;
  return (
    <Section title={sectionTitle(cv, id)} show={Boolean(text)}>
      <Points text={text} />
    </Section>
  );
};

// The sections in the owner's order, without the hidden ones. A design with two columns
// uses "only" and "except" to say what goes where.
export const Sections = ({
  cv,
  only,
  except = [],
}: WithCv & { only?: string[]; except?: string[] }) =>
  sectionsOf(cv)
    .filter(({ id, hidden }) => !hidden && !except.includes(id) && (!only || only.includes(id)))
    .map(({ id }) => {
      const BuiltIn = sections[id as SectionId];
      return BuiltIn ? <BuiltIn cv={cv} key={id} /> : <Extra cv={cv} id={id} key={id} />;
    });

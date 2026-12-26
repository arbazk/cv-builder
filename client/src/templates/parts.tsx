import { Fragment, createContext, useContext, type ReactNode } from "react";
import type { Cv } from "shared";
import { looksLikeEmail, toLink } from "../utils/links";
import outline, {
  contactsOf,
  fullName,
  linesOf,
  type ContactItem,
  type Entry,
  type OutlineSection,
} from "../utils/outline";

type WithCv = { cv: Cv };

// True for a small picture of a CV. Its headings and links are not those of the page it is on.
export const PictureContext = createContext(false);

export const Name = ({ cv }: WithCv) => {
  const Tag = useContext(PictureContext) ? "div" : "h1";
  return <Tag className="cv-name">{fullName(cv) || "Your name"}</Tag>;
};

export const Headline = ({ cv }: WithCv) =>
  cv.headline ? <div className="cv-headline">{cv.headline}</div> : null;

export const Photo = ({ cv }: WithCv) =>
  cv.image ? <img className="cv-photo" src={cv.image} alt={fullName(cv)} /> : null;

export const Section = ({ title, letter, children }: { title: string; letter?: boolean; children: ReactNode }) => {
  const Tag = useContext(PictureContext) ? "div" : "h2";
  return (
    <section className={letter ? "cv-section cv-letter" : "cv-section"}>
      <Tag className="cv-title">{title}</Tag>
      {children}
    </section>
  );
};

const Points = ({ text }: { text?: string }) => {
  const points = linesOf(text);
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

const EntryView = ({ title, detail, years, text }: Entry) => (
  <article className="cv-entry">
    {/* The line and the dot of the Timeline design. Other designs hide them. */}
    <div className="cv-rail" />
    <div className="cv-dot" />
    <div className="cv-entry-head">
      <strong>{title}</strong>
      <span>{years}</span>
    </div>
    {detail && <div className="cv-entry-detail">{detail}</div>}
    <Points text={text} />
  </article>
);

const Content = ({ text, points, skills, facts, entries, letter }: OutlineSection) => (
  <>
    {text && <p>{text}</p>}
    <Points text={points} />
    {skills && (
      <ul className="cv-skills">
        {skills.map((skill) => (
          <li key={skill.id}>
            {skill.name}
            {skill.level && <small> ({skill.level})</small>}
          </li>
        ))}
      </ul>
    )}
    {facts && (
      <ul className="cv-facts">
        {facts.map(({ id, label, value }) => (
          <li key={id}>
            {label && <strong>{label}: </strong>}
            {value}
          </li>
        ))}
      </ul>
    )}
    {entries?.map((entry) => <EntryView {...entry} key={entry.id} />)}
    {letter?.map((lines, index) => (
      <p key={index}>
        {lines.map((line, at) => (
          <Fragment key={at}>
            {at > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </p>
    ))}
  </>
);

// A design with two columns uses "only" to say what goes where.
export const Sections = ({ cv, only = () => true }: WithCv & { only?: (section: OutlineSection) => boolean }) =>
  outline(cv)
    .filter(only)
    .map((section) => (
      <Section title={section.title} letter={Boolean(section.letter)} key={section.id}>
        <Content {...section} />
      </Section>
    ));

export const contactLink = ({ kind, text }: ContactItem) => {
  if (kind === "email" && looksLikeEmail(text)) return `mailto:${text}`;
  return kind === "link" ? toLink(text) : undefined;
};

export const Contact = ({ cv }: WithCv) => {
  const isPicture = useContext(PictureContext);
  return (
    <address className="cv-contact">
      {contactsOf(cv).map((item, index) => {
        const href = isPicture ? undefined : contactLink(item);
        return (
          <div key={index}>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer">
                {item.text}
              </a>
            ) : (
              item.text
            )}
          </div>
        );
      })}
    </address>
  );
};

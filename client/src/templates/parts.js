import React from "react";

export const fullName = (cv) =>
  [cv.firstName, cv.lastName].filter(Boolean).join(" ") || "Your name";

export const Photo = ({ cv }) =>
  cv.image ? <img className="cv-photo" src={cv.image} alt={fullName(cv)} /> : null;

export const Section = ({ title, show = true, children }) =>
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

const Points = ({ text }) => {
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

// The form adds an empty (undefined) entry before anything is typed, so skip those.
const filled = (list) => (list || []).filter(Boolean);
const joined = (...parts) => parts.filter(Boolean).join(", ");

const Entry = ({ title, detail, years, text }) => (
  <article className="cv-entry">
    <div className="cv-entry-head">
      <strong>{title}</strong>
      <span>{years}</span>
    </div>
    {detail && <div className="cv-entry-detail">{detail}</div>}
    <Points text={text} />
  </article>
);

export const Summary = ({ cv, title = "Summary" }) => (
  <Section title={title} show={Boolean(cv.careerObjective)}>
    <p>{cv.careerObjective}</p>
  </Section>
);

export const Experience = ({ cv }) => (
  <Section title="Experience" show={filled(cv.experience).length > 0}>
    {filled(cv.experience).map((job, index) => (
      <Entry
        key={index}
        title={job.role || job.company}
        detail={job.role ? joined(job.company, job.place) : job.place}
        years={job.yearRange}
        text={job.description}
      />
    ))}
  </Section>
);

export const Projects = ({ cv }) => (
  <Section title="Projects" show={filled(cv.projects).length > 0}>
    {filled(cv.projects).map((project, index) => (
      <Entry
        key={index}
        title={project.title}
        years={project.yearRange}
        text={project.description}
      />
    ))}
  </Section>
);

export const Education = ({ cv }) => (
  <Section title="Education" show={filled(cv.education).length > 0}>
    {filled(cv.education).map((item, index) => (
      <Entry
        key={index}
        title={item.qualification}
        detail={joined(item.institution, item.Percentage)}
        years={item.yearRange}
      />
    ))}
  </Section>
);

export const Skills = ({ cv }) => (
  <Section title="Skills" show={filled(cv.skills).length > 0}>
    <ul className="cv-skills">
      {filled(cv.skills).map((skill, index) => (
        <li key={index}>
          {skill.technology}
          {skill.rating && <small> ({skill.rating})</small>}
        </li>
      ))}
    </ul>
  </Section>
);

export const Contact = ({ cv }) => (
  <address className="cv-contact">
    {[cv.email, cv.mobileNo, cv.address, cv.portfolio].filter(Boolean).map((line) => (
      <div key={line}>{line}</div>
    ))}
  </address>
);

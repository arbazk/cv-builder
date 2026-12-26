import { useState } from "react";
import { Link } from "react-router-dom";
import { accents, plans, sampleCv, type Cv, type TemplateId } from "shared";
import templates from "../templates";
import CvPicture from "../templates/CvPicture";
import { StartButton } from "./SitePage";
import { homeQuestions, type Question } from "./questions";

export const Questions = ({ list }: { list: Question[] }) => (
  <dl className="questions">
    {list.map(({ question, answer }) => (
      <div key={question}>
        <dt>{question}</dt>
        <dd>{answer}</dd>
      </div>
    ))}
  </dl>
);

export default function Home() {
  const [template, setTemplate] = useState<TemplateId>("modern");
  const [accent, setAccent] = useState<Cv["accent"]>("#4b2f99");

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Write your CV and watch it take shape</h1>
          <p className="lead">
            Type on the left, see the finished page on the right. Change the design at any time, then
            download a PDF that hiring software can read.
          </p>
          <StartButton />
          <p className="hint">Free for one CV. No card needed.</p>
        </div>
        <div className="hero-cv">
          <CvPicture cv={{ ...sampleCv, template, accent }} width={420} />
          <div className="hero-controls">
            <div className="choices" role="group" aria-label="Try a design">
              {templates.map(({ id, name }) => (
                <button type="button" key={id} aria-pressed={template === id} onClick={() => setTemplate(id)}>
                  {name}
                </button>
              ))}
            </div>
            <div className="swatches" role="group" aria-label="Try a colour">
              {accents.map((color) => (
                <button
                  type="button"
                  key={color}
                  className="swatch"
                  style={{ background: color }}
                  aria-label={`Colour ${color}`}
                  aria-pressed={accent === color}
                  onClick={() => setAccent(color)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band-inner">
          <h2>More than a nice layout</h2>
          <div className="features">
            <div>
              <h3>A check that tells you what to fix</h3>
              <p>
                It finds missing contact details, jobs without dates, skills you listed twice and points
                that are too long. It also shows the plain text that hiring software gets.
              </p>
            </div>
            <div>
              <h3>See how you match a job</h3>
              <p>
                Paste a job ad to see which of its skills your CV already mentions, and which it does not.
              </p>
            </div>
            <div>
              <h3>Real text in your PDF</h3>
              <p>
                Some builders export a picture of your CV. This one writes real text that people can search
                and copy, and pages break between lines, never through them.
              </p>
            </div>
            <div>
              <h3>A version for every job</h3>
              <p>
                Copy your CV and adapt it. With Pro you can keep up to {plans.pro.maxCvs} versions, each with
                its own design, cover letter and share link.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap">
        <h2>Eight designs, the same content</h2>
        <p>Switch whenever you like. Nothing you typed has to be moved or written again.</p>
        <ul className="template-grid">
          {templates.slice(0, 4).map((item) => (
            <li key={item.id}>
              <Link to={`/templates/${item.id}`}>
                <CvPicture cv={{ ...sampleCv, template: item.id }} width={240} />
                <strong>{item.name}</strong>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/templates">See all CV templates</Link>
      </section>

      <section className="wrap">
        <h2>Questions</h2>
        <Questions list={homeQuestions} />
        <p>
          <StartButton />
        </p>
      </section>
    </>
  );
}

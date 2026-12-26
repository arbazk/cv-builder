import { Link } from "react-router-dom";
import { findTemplate } from "../templates";
import CvPicture from "../templates/CvPicture";
import outline from "../utils/outline";
import { StartButton } from "./SitePage";
import examples, { type Example } from "./examples";

export function Examples() {
  return (
    <div className="wrap">
      <h1>CV examples by job</h1>
      <p className="lead">
        A labourer needs tickets and start dates on the first page. A CTO needs scope and results there. Each
        example has the sections that people hiring for that job look for.
      </p>
      <ul className="template-grid">
        {examples.map((example) => (
          <li key={example.id}>
            <Link to={`/examples/${example.id}`}>
              <CvPicture cv={example.cv} width={240} />
              <strong>{example.job}</strong>
            </Link>
            <span className="hint">{example.also}</span>
          </li>
        ))}
      </ul>
      <StartButton />
    </div>
  );
}

export function ExampleDetail({ example }: { example: Example }) {
  const { job, intro, tips, cv } = example;
  const design = findTemplate(cv.template);
  return (
    <div className="wrap">
      <p>
        <Link to="/examples">All CV examples</Link>
      </p>
      <div className="template-detail">
        <CvPicture cv={cv} width={480} />
        <div>
          <h1>{job} CV example</h1>
          <p className="lead">{intro}</p>
          <h2>What makes it work</h2>
          <ul>
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          <h2>Sections, in this order</h2>
          <p>
            {outline(cv)
              .map(({ title }) => title)
              .join(", ")}
          </p>
          <p>
            Shown in the <Link to={`/templates/${design.id}`}>{design.name} design</Link>. It works in all the
            others too.
          </p>
          <StartButton />
          <p className="hint">Then choose “Start from an example” to open this one and make it yours.</p>
        </div>
      </div>
    </div>
  );
}

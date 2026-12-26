import { Link } from "react-router-dom";
import templates, { type Template } from "../templates";
import CvPicture from "../templates/CvPicture";
import { StartButton } from "./SitePage";
import showcase from "./showcase";
import templateAdvice from "./templateAdvice";

const TemplateGrid = ({ list }: { list: Template[] }) => (
  <ul className="template-grid">
    {list.map(({ id, name, about }) => (
      <li key={id}>
        <Link to={`/templates/${id}`}>
          <CvPicture cv={showcase(id)} width={240} />
          <strong>{name}</strong>
        </Link>
        <span className="hint">{about}</span>
      </li>
    ))}
  </ul>
);

export function Templates() {
  return (
    <div className="wrap">
      <h1>CV templates</h1>
      <p className="lead">
        Every template shows the same content, so you can write first and choose later. All of them have a
        place for a photo, look complete without one, fit A4 and give a PDF with real text.
      </p>
      <TemplateGrid list={templates} />
      <StartButton />
    </div>
  );
}

export function TemplateDetail({ template }: { template: Template }) {
  const { intro, goodFor, thinkAgain } = templateAdvice[template.id];
  const at = templates.indexOf(template);
  const others = [1, 2, 3, 4].map((step) => templates[(at + step) % templates.length]);
  return (
    <div className="wrap">
      <p>
        <Link to="/templates">All CV templates</Link>
      </p>
      <div className="template-detail">
        <CvPicture cv={showcase(template.id)} width={480} />
        <div>
          <h1>{template.name} CV template</h1>
          <p className="lead">{intro}</p>
          <h2>Good for</h2>
          <p>{goodFor}</p>
          <h2>Think again if</h2>
          <p>{thinkAgain}</p>
          <StartButton>Create my CV</StartButton>
        </div>
      </div>
      <h2>Other templates</h2>
      <TemplateGrid list={others} />
    </div>
  );
}

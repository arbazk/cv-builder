import { Link } from "react-router-dom";
import { StartButton } from "./SitePage";
import guides, { type Guide } from "./guideTexts";

export const Guides = () => (
  <div className="wrap">
    <h1>CV guides</h1>
    <p className="lead">Short, practical advice on the parts of a CV that people find hardest.</p>
    <ul className="guide-list">
      {guides.map(({ slug, heading, description }) => (
        <li key={slug}>
          <h2>
            <Link to={`/guides/${slug}`}>{heading}</Link>
          </h2>
          <p>{description}</p>
        </li>
      ))}
    </ul>
  </div>
);

export const GuidePage = ({ guide }: { guide: Guide }) => (
  <article className="wrap guide">
    <p>
      <Link to="/guides">All CV guides</Link>
    </p>
    <h1>{guide.heading}</h1>
    <p className="lead">{guide.intro}</p>
    {guide.parts.map(({ title, text = [], list = [], example }) => (
      <section key={title}>
        <h2>{title}</h2>
        {text.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {list.length > 0 && (
          <ul>
            {list.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {example && <blockquote>{example}</blockquote>}
      </section>
    ))}
    <StartButton />
  </article>
);

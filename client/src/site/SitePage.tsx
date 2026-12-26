import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { getToken } from "../api/client";
import type { Page } from "./pages";

// The frame of the public pages. They use plain HTML and no component library, so they load fast.
export default function SitePage({ page }: { page: Page }) {
  // The page is written before anyone reads it, so check after loading whether they have an account.
  const [hasAccount, setHasAccount] = useState(false);
  useEffect(() => setHasAccount(Boolean(getToken())), []);
  useEffect(() => {
    document.title = page.title;
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="site">
      <header className="site-header">
        <Link to="/" className="brand">
          CV Builder
        </Link>
        <nav aria-label="Main">
          <Link to="/templates">Templates</Link>
          <Link to="/examples">Examples</Link>
          <Link to="/guides">Guides</Link>
          <Link to="/pricing">Pricing</Link>
          {hasAccount ? (
            <Link to="/dashboard" className="button small">Your CVs</Link>
          ) : (
            <Link to="/login" className="button small quiet">Log in</Link>
          )}
        </nav>
      </header>
      <main>{page.content}</main>
      <footer className="site-footer">
        <nav aria-label="Footer">
          <Link to="/templates">CV templates</Link>
          <Link to="/examples">CV examples</Link>
          <Link to="/guides">CV guides</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/register">Create a CV</Link>
        </nav>
      </footer>
    </div>
  );
}

export const StartButton = ({ children = "Create my CV" }: { children?: ReactNode }) => (
  <Link to="/register" className="button">
    {children}
  </Link>
);

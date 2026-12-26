import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="auth">
      <Link to="/" className="brand">
        CV Builder
      </Link>
      <section className="auth-card">
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}

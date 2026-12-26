import React from "react";

export default function AuthCard({ title, children }) {
  return (
    <main className="auth">
      <section className="auth-card">
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}

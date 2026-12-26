import React from "react";
import { Alert, Spin } from "antd";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import templates from "../templates";
import useMe from "../utils/useMe";

export default function Home() {
  const { user, error } = useMe();

  return (
    <>
      <Header userName={user?.userName} />
      <main className="page">
        <h1>Choose a design</h1>
        <p>Your details stay the same in every design, so you can switch at any time.</p>
        {error && <Alert type="error" message={error} />}
        {!user && !error && <Spin className="page-spinner" size="large" />}
        {user && (
          <div className="designs">
            {templates.map(({ id, name, Component }) => (
              <Link to={`/edit/${id}`} className="design" key={id}>
                <div className="design-preview" aria-hidden="true">
                  <Component cv={user} />
                </div>
                <span>{name}</span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

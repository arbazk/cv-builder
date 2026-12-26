import type { Cv } from "shared";
import templates from ".";

// A CV in the design that its owner chose.
export default function CvPage({ cv }: { cv: Cv }) {
  const { Component } = templates.find(({ id }) => id === cv.template) || templates[0];
  return <Component cv={cv} />;
}

import type { CSSProperties } from "react";
import type { Cv } from "shared";
import { findTemplate } from ".";

const TEXT_SIZE = { small: "13px", normal: "14px", large: "15px" };

// A CV in the design, colour, font and text size that its owner chose. cv.css reads these variables.
export default function CvPage({ cv }: { cv: Cv }) {
  const { Component } = findTemplate(cv.template);
  const look = {
    "--accent": cv.accent,
    "--font": `"${cv.font}"`,
    "--text-size": TEXT_SIZE[cv.textSize],
  } as CSSProperties;

  return (
    <div className="cv-look" style={look}>
      <Component cv={cv} />
    </div>
  );
}

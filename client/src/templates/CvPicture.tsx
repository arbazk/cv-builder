import type { CSSProperties } from "react";
import type { Cv } from "shared";
import CvPage from "./CvPage";
import { PictureContext } from "./parts";

// The first page of a CV, scaled down to "width" pixels. It is the real design, not an image.
export default function CvPicture({ cv, width }: { cv: Cv; width: number }) {
  return (
    <div className="cv-picture" style={{ "--width": width } as CSSProperties} aria-hidden="true">
      <PictureContext.Provider value>
        <CvPage cv={cv} />
      </PictureContext.Provider>
    </div>
  );
}

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Cv } from "shared";
import CvPage from "../templates/CvPage";
import paginate, { PAGE_HEIGHT } from "../utils/paginate";

// The CV on A4 pages, as it prints.
export default function Paper({ cv, paperRef }: { cv: Cv; paperRef?: RefObject<HTMLDivElement> }) {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = paperRef || ownRef;
  const [pages, setPages] = useState(1);
  const [fontsReady, setFontsReady] = useState(0);

  // A font that arrives late changes the height of the text, so lay the pages out again.
  useLayoutEffect(() => {
    const again = () => setFontsReady((count) => count + 1);
    document.fonts.addEventListener("loadingdone", again);
    return () => document.fonts.removeEventListener("loadingdone", again);
  }, []);

  useLayoutEffect(() => {
    const page = ref.current?.querySelector<HTMLElement>(".cv");
    if (page) setPages(paginate(page));
  }, [cv, fontsReady, ref]);

  return (
    <div className="paper" ref={ref}>
      <CvPage cv={cv} />
      {Array.from({ length: pages - 1 }, (_, index) => (
        <div className="page-line no-print" key={index} style={{ top: (index + 1) * PAGE_HEIGHT }}>
          Page {index + 2}
        </div>
      ))}
    </div>
  );
}

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Cv } from "shared";
import CvPage from "../templates/CvPage";
import paginate, { PAGE_HEIGHT, PAGE_WIDTH } from "../utils/paginate";

// The CV on A4 pages, as it prints. On a small screen it is scaled down to fit.
export default function Paper({ cv, paperRef }: { cv: Cv; paperRef?: RefObject<HTMLDivElement> }) {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = paperRef || ownRef;
  const space = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pages, setPages] = useState(1);
  const [fontsReady, setFontsReady] = useState(0);

  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(1, space.current!.clientWidth / PAGE_WIDTH));
    const observer = new ResizeObserver(fit);
    observer.observe(space.current!);
    fit();
    return () => observer.disconnect();
  }, []);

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
    <div className="paper-space" ref={space} style={{ height: pages * PAGE_HEIGHT * scale }}>
      <div className="paper" ref={ref} style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
        <CvPage cv={cv} />
        {Array.from({ length: pages - 1 }, (_, index) => (
          <div className="page-line no-print" key={index} style={{ top: (index + 1) * PAGE_HEIGHT }}>
            Page {index + 2}
          </div>
        ))}
      </div>
    </div>
  );
}

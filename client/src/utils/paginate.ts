// Lays a CV out on A4 pages. Anything that would be cut by the end of a page moves to the
// next one, so the preview, the PDF and the printed CV all break in the same places.

// The height of A4 at 96 dots per inch, and the space kept free at the top and bottom of each page.
export const PAGE_HEIGHT = 1122.5;
export const PAGE_WIDTH = 794;
// app.css has the same margin for printing.
const MARGIN = 40;
const USABLE = PAGE_HEIGHT - 2 * MARGIN;
// An entry shorter than this is never split.
const SHORT = 130;

// Where something that now covers top to bottom should start.
export function placeOnPage(top: number, bottom: number) {
  const page = Math.floor(top / PAGE_HEIGHT);
  const end = (page + 1) * PAGE_HEIGHT - MARGIN;
  const fits = bottom - top <= USABLE;
  if (bottom > end && fits) return (page + 1) * PAGE_HEIGHT + MARGIN;
  return page === 0 ? top : Math.max(top, page * PAGE_HEIGHT + MARGIN);
}

export const pagesFor = (bottom: number) => Math.max(1, Math.ceil(bottom / PAGE_HEIGHT));

// From the top of "first" to the bottom of "last" stays on one page.
type Unit = { first: HTMLElement; last: HTMLElement };

const all = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];

function unitsOf(section: HTMLElement): Unit[] {
  const alone = (element: HTMLElement): Unit => ({ first: element, last: element });

  const units = all(section, ".cv-entry, :scope > p, :scope > ul").flatMap((part) => {
    if (part.matches("ul")) {
      // Skills side by side move together. A list from top to bottom can break between lines.
      return getComputedStyle(part).display === "flex" ? [alone(part)] : all(part, "li").map(alone);
    }
    if (part.offsetHeight < SHORT) return [alone(part)];
    // A longer one may run over the page, but its title keeps at least one line with it.
    const [firstLine = part, ...lines] = all(part, "li");
    return [{ first: part, last: firstLine }, ...lines.map(alone)];
  });

  // A section title never stays behind on its own.
  if (units.length > 0) units[0] = { first: section, last: units[0].last };
  return units;
}

// The preview is scaled down on small screens. Anything that measures the page does it at full size.
export function atFullSize<Result>(cv: HTMLElement, measure: () => Result): Result {
  const paper = cv.closest<HTMLElement>(".paper");
  const transform = paper?.style.transform || "";
  if (paper) paper.style.transform = "";
  try {
    return measure();
  } finally {
    if (paper) paper.style.transform = transform;
  }
}

// Moves what needs moving and returns the number of pages.
export default function paginate(cv: HTMLElement) {
  return atFullSize(cv, () => layOut(cv));
}

function layOut(cv: HTMLElement) {
  for (const element of all(cv, "[data-moved]")) {
    element.style.paddingTop = "";
    delete element.dataset.moved;
  }
  cv.style.height = "";

  const start = cv.getBoundingClientRect().top;
  const topOf = (element: Element) => element.getBoundingClientRect().top - start;
  const bottomOf = (element: Element) => element.getBoundingClientRect().bottom - start;

  let end = 0;
  for (const { first, last } of all(cv, ".cv-section").flatMap(unitsOf)) {
    const target = placeOnPage(topOf(first), bottomOf(last));
    const missing = target - topOf(first);
    if (missing > 0.5) {
      // When printing, app.css starts a new page at everything that is marked here.
      first.style.paddingTop = `${parseFloat(getComputedStyle(first).paddingTop) + missing}px`;
      first.dataset.moved = "";
    }
    end = Math.max(end, bottomOf(last));
  }

  const pages = pagesFor(end);
  // One pixel short, so rounding never prints an empty page at the end.
  cv.style.height = `${pages * PAGE_HEIGHT - 1}px`;
  return pages;
}

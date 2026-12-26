import { jsPDF } from "jspdf";
import interBold from "../fonts/Inter-Bold.ttf?url";
import interRegular from "../fonts/Inter-Regular.ttf?url";
import notoSerifBold from "../fonts/NotoSerif-Bold.ttf?url";
import notoSerifRegular from "../fonts/NotoSerif-Regular.ttf?url";
import robotoBold from "../fonts/Roboto-Bold.ttf?url";
import robotoRegular from "../fonts/Roboto-Regular.ttf?url";
import type { Cv } from "shared";
import { PAGE_HEIGHT, atFullSize, pagesFor } from "./paginate";
import textLines from "./textLines";

// Draws the CV on the screen into a PDF, with text that can be selected, searched and read by
// hiring software. It copies every line from where the browser put it, so the designs are
// written once, in React and CSS, and the PDF always matches the preview.

const FONT_FILES: Record<Cv["font"], { normal: string; bold: string }> = {
  Inter: { normal: interRegular, bold: interBold },
  Roboto: { normal: robotoRegular, bold: robotoBold },
  "Noto Serif": { normal: notoSerifRegular, bold: notoSerifBold },
};
const PHOTO_SCALE = 3;

async function readBase64(url: string) {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function addFonts(pdf: jsPDF, font: Cv["font"]) {
  for (const weight of ["normal", "bold"] as const) {
    const file = `${font}-${weight}.ttf`;
    pdf.addFileToVFS(file, await readBase64(FONT_FILES[font][weight]));
    pdf.addFont(file, font, weight);
  }
}

// How far below the top of a line the letters stand, as a part of the line's height.
function baselineOf(style: CSSStyleDeclaration) {
  const context = document.createElement("canvas").getContext("2d")!;
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = context.measureText("x");
  return up / (up + down);
}

// The picture as the design shows it: filled, centred and cut to a circle.
function roundPhoto(image: HTMLImageElement, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * PHOTO_SCALE;
  const context = canvas.getContext("2d")!;
  const radius = canvas.width / 2;
  context.arc(radius, radius, radius, 0, 2 * Math.PI);
  context.clip();
  const scale = canvas.width / Math.min(image.naturalWidth, image.naturalHeight);
  const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale];
  context.drawImage(image, radius - width / 2, radius - height / 2, width, height);
  return canvas.toDataURL("image/png");
}

const visible = (color: string) => color !== "transparent" && !/, 0\)$/.test(color);
const rgb = (color: string) => (color.match(/[\d.]+/g) || []).slice(0, 3).map(Number) as [number, number, number];

export default async function makePdf(page: HTMLElement, cv: Cv) {
  await document.fonts.ready;
  const pdf = new jsPDF({ unit: "px", format: "a4", hotfixes: ["px_scaling"], compress: true });
  await addFonts(pdf, cv.font);
  const name = `${cv.firstName} ${cv.lastName}`.trim();
  pdf.setProperties({ title: `${name || "My"} CV`, author: name });
  atFullSize(page, () => draw(pdf, page, cv));
  return pdf;
}

function draw(pdf: jsPDF, page: HTMLElement, cv: Cv) {
  const origin = page.getBoundingClientRect();
  const pages = pagesFor(origin.height);
  while (pdf.getNumberOfPages() < pages) pdf.addPage();

  // Turns a place on the screen into a page and a place on it.
  const locate = (rect: DOMRect) => {
    const top = rect.top - origin.top;
    const index = Math.min(pages - 1, Math.max(0, Math.floor((top + rect.height / 2) / PAGE_HEIGHT)));
    pdf.setPage(index + 1);
    return { x: rect.left - origin.left, y: top - index * PAGE_HEIGHT };
  };

  // Colour can run over several pages, like the side column does.
  const fill = (color: string, x: number, top: number, width: number, height: number) => {
    for (let index = 0; index < pages; index += 1) {
      const from = Math.max(top, index * PAGE_HEIGHT);
      // The page itself ends one pixel early, so colour that reaches the end goes to the edge.
      const reachesEnd = top + height >= pages * PAGE_HEIGHT - 2;
      const to = Math.min(reachesEnd ? pages * PAGE_HEIGHT + 2 : top + height, (index + 1) * PAGE_HEIGHT + 2);
      if (to <= from) continue;
      pdf.setPage(index + 1);
      pdf.setFillColor(...rgb(color));
      pdf.rect(x, from - index * PAGE_HEIGHT, width, to - from, "F");
    }
  };

  const drawBox = (element: HTMLElement, style: CSSStyleDeclaration) => {
    const rect = element.getBoundingClientRect();
    const [x, top] = [rect.left - origin.left, rect.top - origin.top];
    if (visible(style.backgroundColor)) fill(style.backgroundColor, x, top, rect.width, rect.height);

    const border = parseFloat(style.borderBottomWidth);
    if (border > 0 && style.borderBottomStyle !== "none") {
      const line = style.borderBottomStyle === "double" ? border / 3 : border;
      const bottom = top + rect.height;
      fill(style.borderBottomColor, x, bottom - line, rect.width, line);
      if (line < border) fill(style.borderBottomColor, x, bottom - border, rect.width, line);
    }
  };

  const drawBullet = (item: HTMLElement, style: CSSStyleDeclaration) => {
    const lineHeight = parseFloat(style.lineHeight);
    const rect = item.getBoundingClientRect();
    const { x, y } = locate(new DOMRect(rect.left, rect.top + parseFloat(style.paddingTop), 0, lineHeight));
    pdf.setFillColor(...rgb(style.color));
    pdf.circle(x - 14, y + lineHeight / 2 + 1, 2.3, "F");
  };

  const missing = new Set<string>();
  const drawText = (node: Text) => {
    const style = getComputedStyle(node.parentElement!);
    pdf.setFont(cv.font, Number(style.fontWeight) >= 600 ? "bold" : "normal");
    // jsPDF takes the letter size in points, which are 3/4 of a pixel.
    pdf.setFontSize(parseFloat(style.fontSize) * 0.75);
    const baseline = baselineOf(style);
    const letters = pdf.getFont().metadata.cmap.unicode.codeMap;
    for (const { text, rect } of textLines(node)) {
      for (const letter of text) if (!letters[letter.codePointAt(0)!]) missing.add(letter);
      const { x, y } = locate(rect);
      pdf.setTextColor(...rgb(style.color));
      pdf.text(text, x, y + rect.height * baseline);
    }
  };

  const drawLink = (link: HTMLAnchorElement) => {
    for (const rect of link.getClientRects()) {
      const { x, y } = locate(rect);
      pdf.link(x, y, rect.width, rect.height, { url: link.href });
    }
  };

  // Document order, so software that reads the PDF gets the text in the order a person does.
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let node: Node | null = page; node; node = walker.nextNode()) {
    if (node instanceof Text) {
      drawText(node);
    } else if (node instanceof HTMLImageElement) {
      const rect = node.getBoundingClientRect();
      const { x, y } = locate(rect);
      pdf.addImage(roundPhoto(node, rect.width), "PNG", x, y, rect.width, rect.height);
    } else if (node instanceof HTMLElement) {
      const style = getComputedStyle(node);
      drawBox(node, style);
      if (style.display === "list-item" && style.listStyleType === "disc") drawBullet(node, style);
      if (node instanceof HTMLAnchorElement) drawLink(node);
    }
  }

  if (missing.size > 0) {
    throw new Error(
      `The PDF fonts have no ${[...missing].slice(0, 5).join(" ")}. Use Print and choose "Save as PDF" instead.`
    );
  }
}

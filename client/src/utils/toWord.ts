import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
  type ParagraphChild,
} from "docx";
import type { Cv } from "shared";
import { contactLink } from "../templates/parts";
import outline, { contactsOf, fullName, linesOf, type Entry, type OutlineSection } from "./outline";
import { factText, skillText } from "./toText";

// A Word file with real headings and lists, so it can be edited and read by hiring software.
// Import this only when someone asks for it, because the docx library is large.

const TEXT_WIDTH = 9638; // A4 without 2 cm on both sides, in twentieths of a point.
const GREY = "5D6474";
// Fonts that come with Word and look close to the ones on the page.
const WORD_FONTS: Record<Cv["font"], string> = { Inter: "Calibri", Roboto: "Arial", "Noto Serif": "Georgia" };

const plain = (text: string) => new Paragraph({ children: [new TextRun(text)] });
const points = (text?: string) => {
  const lines = linesOf(text);
  if (lines.length === 1) return [plain(lines[0])];
  return lines.map((line) => new Paragraph({ bullet: { level: 0 }, children: [new TextRun(line)] }));
};

const entry = ({ title, detail, years, text }: Entry) => [
  new Paragraph({
    keepNext: Boolean(detail || text),
    spacing: { before: 120 },
    tabStops: [{ type: TabStopType.RIGHT, position: TEXT_WIDTH }],
    children: [
      new TextRun({ text: title, bold: true }),
      ...(years ? [new TextRun({ text: `\t${years}`, color: GREY })] : []),
    ],
  }),
  ...(detail ? [new Paragraph({ children: [new TextRun({ text: detail, color: GREY })] })] : []),
  ...points(text),
];

const section = (part: OutlineSection, color: string) => [
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true,
    spacing: { before: 280, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 2, color } },
    children: [new TextRun(part.title)],
  }),
  ...linesOf(part.text).map(plain),
  ...points(part.points),
  ...(part.skills ? [plain(part.skills.map(skillText).join(", "))] : []),
  ...(part.facts || []).map((fact) => plain(factText(fact))),
  ...(part.entries || []).flatMap(entry),
];

function contacts(cv: Cv) {
  return contactsOf(cv).flatMap((contact, index) => {
    const link = contactLink(contact);
    const text = new TextRun({ text: contact.text, color: GREY });
    return [
      ...(index > 0 ? [new TextRun({ text: "  |  ", color: GREY })] : []),
      link ? new ExternalHyperlink({ link, children: [text] }) : text,
    ];
  });
}

export default function toWord(cv: Cv): Promise<Blob> {
  const color = cv.accent.slice(1);
  const font = WORD_FONTS[cv.font];
  const heading = (size: number) => ({ run: { font, size, bold: true, color } });
  const centred = (children: ParagraphChild[]) => new Paragraph({ alignment: AlignmentType.CENTER, children });

  return Packer.toBlob(
    new Document({
      title: `${fullName(cv) || "My"} CV`,
      creator: fullName(cv),
      styles: {
        default: { document: { run: { font, size: 21 } }, heading1: heading(40), heading2: heading(26) },
      },
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 },
            },
          },
          children: [
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
              children: [new TextRun(fullName(cv) || "Your name")],
            }),
            ...(cv.headline ? [centred([new TextRun({ text: cv.headline, size: 24 })])] : []),
            centred(contacts(cv)),
            ...outline(cv).flatMap((part) => section(part, color)),
          ],
        },
      ],
    })
  );
}

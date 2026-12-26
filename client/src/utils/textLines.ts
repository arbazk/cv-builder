export type TextLine = { text: string; rect: DOMRect };

// Where the browser broke a piece of text into lines, and where each line is on the screen.
export default function textLines(node: Text): TextLine[] {
  const range = document.createRange();
  const lines: TextLine[] = [];
  let index = 0;

  for (const letter of node.data) {
    range.setStart(node, index);
    index += letter.length;
    range.setEnd(node, index);
    const rect = range.getClientRects()[0];
    // The space at the end of a line takes no room.
    if (!rect || rect.width === 0) continue;

    const line = lines.at(-1);
    if (line && Math.abs(line.rect.top - rect.top) < 2) {
      line.text += /\s/.test(letter) ? " " : letter;
      line.rect = new DOMRect(line.rect.left, line.rect.top, rect.right - line.rect.left, line.rect.height);
    } else if (letter.trim()) {
      lines.push({ text: letter, rect });
    }
  }
  return lines.map(({ text, rect }) => ({ text: text.trimEnd(), rect }));
}

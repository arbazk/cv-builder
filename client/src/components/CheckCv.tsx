import { useEffect, useState, type RefObject } from "react";
import { Alert, Button, message } from "antd";
import type { Cv } from "shared";
import checkCv from "../utils/checkCv";
import { pagesFor } from "../utils/paginate";

type Props = { cv: Cv; paper: RefObject<HTMLDivElement> };

// What a hiring system gets from the PDF: only the text, in reading order.
export default function CheckCv({ cv, paper }: Props) {
  const [page, setPage] = useState({ text: "", pages: 1 });

  // The preview has the final text and height, so read them after it has changed.
  useEffect(() => {
    const element = paper.current?.querySelector<HTMLElement>(".cv");
    if (element) setPage({ text: element.innerText.trim(), pages: pagesFor(element.offsetHeight) });
  }, [cv, paper]);

  const problems = checkCv(cv, page.pages);
  const copy = () =>
    navigator.clipboard.writeText(page.text).then(
      () => message.success("Text copied"),
      () => message.info("Select the text and copy it")
    );

  return (
    <section className="check">
      {problems.length === 0 ? (
        <Alert type="success" showIcon message="Nothing to fix. Read it once more yourself." />
      ) : (
        <ul>
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}
      <h3>What hiring software reads</h3>
      <p className="hint">
        It gets the text without the design, in this order. If something looks out of place here, it
        does there too.
      </p>
      <pre>{page.text}</pre>
      <Button onClick={copy}>Copy the text</Button>
    </section>
  );
}

import { useState, type RefObject } from "react";
import { Button, Dropdown, Modal, Space, message } from "antd";
import { DownloadOutlined, MoreOutlined } from "@ant-design/icons";
import type { Cv } from "shared";
import { useAccount } from "../account/AccountContext";
import { ProTag, useUpgrade } from "../account/Upgrade";
import { messageOf } from "../api/client";
import { toBackup } from "../utils/backup";
import { fullName } from "../utils/outline";
import saveFile from "../utils/saveFile";
import toText from "../utils/toText";

// "paper" is the preview: the PDF is a copy of what it shows, which can also be the letter.
type Props = { cv: Cv; paper: RefObject<HTMLDivElement>; isLetter: boolean };

export default function DownloadButton({ cv, paper, isLetter }: Props) {
  const { plan } = useAccount();
  const upgrade = useUpgrade();
  const [busy, setBusy] = useState(false);
  const [askPrint, setAskPrint] = useState(false);
  const name = fullName(cv) || "My";

  const run = async (action: () => unknown) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      message.error(messageOf(err), 8);
    } finally {
      setBusy(false);
    }
  };

  // The PDF and Word libraries are large, so they load only when they are needed.
  const pdf = async () => {
    const { default: makePdf, MissingLetters } = await import("../utils/makePdf");
    try {
      const file = await makePdf(paper.current!.querySelector<HTMLElement>(".cv")!, cv);
      saveFile(`${name} ${isLetter ? "cover letter" : "CV"}.pdf`, file.output("blob"));
    } catch (err) {
      if (!(err instanceof MissingLetters)) throw err;
      setAskPrint(true);
    }
  };
  const word = async () => {
    if (!plan.word) return upgrade("The Word file");
    const { default: toWord } = await import("../utils/toWord");
    saveFile(`${name} CV.docx`, await toWord(cv));
  };

  const items = [
    { key: "word", label: <>Word file {!plan.word && <ProTag />}</>, onClick: () => run(word) },
    {
      key: "text",
      label: "Plain text, for application forms",
      onClick: () => saveFile(`${name} CV.txt`, new Blob([toText(cv)], { type: "text/plain" })),
    },
    {
      key: "backup",
      label: "Backup, to open here again",
      onClick: () => saveFile(`${name} CV backup.json`, new Blob([toBackup(cv)], { type: "application/json" })),
    },
  ];

  return (
    <>
      <Space.Compact>
        <Button type="primary" icon={<DownloadOutlined />} loading={busy} onClick={() => run(pdf)}>
          Download PDF
        </Button>
        <Dropdown trigger={["click"]} menu={{ items }} placement="bottomRight">
          <Button type="primary" icon={<MoreOutlined />} aria-label="Other formats" title="Other formats" />
        </Dropdown>
      </Space.Compact>
      <Modal
        title="One more step for your language"
        open={askPrint}
        onCancel={() => setAskPrint(false)}
        okText="Open the print window"
        onOk={() => {
          setAskPrint(false);
          // After the window has closed, so it is not on the printed page.
          setTimeout(() => window.print(), 400);
        }}
      >
        <p>
          Your browser can make this PDF, because it has the letters of your language. In the next window,
          choose <strong>Save as PDF</strong> as the printer, then press Save. On an iPhone, press the
          share button there and then Save to Files.
        </p>
      </Modal>
    </>
  );
}

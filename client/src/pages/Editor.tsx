import { useRef, useState } from "react";
import { Alert, Button, Input, Segmented, Spin, Tabs, message } from "antd";
import { DownloadOutlined, PrinterOutlined, RedoOutlined, UndoOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import type { SavedCv } from "shared";
import { getCv, messageOf } from "../api/client";
import CheckCv from "../components/CheckCv";
import CvForm from "../components/CvForm";
import Header from "../components/Header";
import JobMatch from "../components/JobMatch";
import LayoutForm from "../components/LayoutForm";
import Paper from "../components/Paper";
import SaveStatus from "../components/SaveStatus";
import ShareButton from "../components/ShareButton";
import templates from "../templates";
import useCvEditor from "../utils/useCvEditor";
import useLoad from "../utils/useLoad";

export default function EditorPage() {
  const { cvId = "" } = useParams();
  const { data: saved, error } = useLoad(() => getCv(cvId), cvId);

  return (
    <>
      <Header />
      <main className="page">
        {error && <Alert type="error" message={error} />}
        {!saved && !error && <Spin className="page-spinner" size="large" />}
        {saved && <Editor saved={saved} key={saved.id} />}
      </main>
    </>
  );
}

function Editor({ saved }: { saved: SavedCv }) {
  const { cv, change, undo, redo, canUndo, canRedo, status, saveNow } = useCvEditor(saved);
  const [shareId, setShareId] = useState(saved.shareId);
  const [makingPdf, setMakingPdf] = useState(false);
  const paper = useRef<HTMLDivElement>(null);

  const downloadPdf = async () => {
    setMakingPdf(true);
    try {
      // Loaded only when it is needed, because it is large.
      const { default: makePdf, pdfName } = await import("../utils/makePdf");
      const pdf = await makePdf(paper.current!.querySelector<HTMLElement>(".cv")!, cv);
      pdf.save(pdfName(cv));
    } catch (err) {
      message.error(messageOf(err), 8);
    } finally {
      setMakingPdf(false);
    }
  };

  return (
    <>
      <div className="toolbar">
        <div className="toolbar-main">
          <Input
            aria-label="Name of this CV"
            maxLength={100}
            value={cv.name}
            onChange={(event) => change({ name: event.target.value }, "name")}
          />
          <Segmented
            aria-label="Design"
            value={cv.template}
            options={templates.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(template) => change({ template })}
          />
          <Button icon={<UndoOutlined />} aria-label="Undo" title="Undo (Ctrl + Z)" disabled={!canUndo} onClick={undo} />
          <Button icon={<RedoOutlined />} aria-label="Redo" title="Redo (Ctrl + Y)" disabled={!canRedo} onClick={redo} />
          <SaveStatus status={status} onRetry={() => saveNow().catch(() => {})} />
        </div>
        <div className="toolbar-actions">
          <ShareButton cvId={saved.id} shareId={shareId} onChange={setShareId} beforeShare={saveNow} />
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
            Print
          </Button>
          <Button type="primary" icon={<DownloadOutlined />} loading={makingPdf} onClick={downloadPdf}>
            Download PDF
          </Button>
        </div>
      </div>
      <div className="editor">
        <div className="editor-form">
          <Tabs
            type="card"
            items={[
              { key: "edit", label: "Edit", children: <CvForm cv={cv} onChange={change} /> },
              { key: "layout", label: "Layout", children: <LayoutForm cv={cv} onChange={change} /> },
              {
                key: "match",
                label: "Match a job",
                children: <JobMatch cv={cv} onChange={(jobAd) => change({ jobAd }, "jobAd")} />,
              },
              { key: "check", label: "Check", children: <CheckCv cv={cv} paper={paper} /> },
            ]}
          />
        </div>
        <div className="editor-preview">
          <Paper cv={cv} paperRef={paper} />
        </div>
      </div>
    </>
  );
}

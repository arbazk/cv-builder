import { useState } from "react";
import { Alert, Button, Input, Segmented, Spin, Tabs } from "antd";
import { DownloadOutlined, PrinterOutlined, RedoOutlined, UndoOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import { Margin, usePDF } from "react-to-pdf";
import type { SavedCv } from "shared";
import { getCv } from "../api/client";
import CvForm from "../components/CvForm";
import Header from "../components/Header";
import JobMatch from "../components/JobMatch";
import LayoutForm from "../components/LayoutForm";
import SaveStatus from "../components/SaveStatus";
import ShareButton from "../components/ShareButton";
import templates from "../templates";
import CvPage from "../templates/CvPage";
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
  const { toPDF, targetRef } = usePDF({
    filename: `${[cv.firstName, cv.lastName].filter(Boolean).join(" ") || "My"} CV.pdf`,
    page: { format: "A4", margin: Margin.NONE },
  });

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
          <Button type="primary" icon={<DownloadOutlined />} onClick={() => toPDF()}>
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
            ]}
          />
        </div>
        <div className="editor-preview">
          <div className="paper" ref={targetRef}>
            <CvPage cv={cv} />
          </div>
        </div>
      </div>
    </>
  );
}

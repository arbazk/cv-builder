import { useMemo, useRef, useState } from "react";
import { Alert, Button, Input, Segmented, Spin, Tabs } from "antd";
import { PrinterOutlined, RedoOutlined, UndoOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import type { SavedCv } from "shared";
import { getCv } from "../api/client";
import CheckCv from "../components/CheckCv";
import CvForm from "../components/CvForm";
import DownloadButton from "../components/DownloadButton";
import JobMatch from "../components/JobMatch";
import LayoutForm from "../components/LayoutForm";
import LetterForm from "../components/LetterForm";
import Paper from "../components/Paper";
import SaveStatus from "../components/SaveStatus";
import ShareButton from "../components/ShareButton";
import { letterPage } from "../utils/outline";
import useCvEditor from "../utils/useCvEditor";
import useLoad from "../utils/useLoad";
import useTitle from "../utils/useTitle";

export default function EditorPage() {
  const { cvId = "" } = useParams();
  const { data: saved, error } = useLoad(() => getCv(cvId), cvId);

  if (error) return <Alert type="error" message={error} />;
  if (!saved) return <Spin className="page-spinner" size="large" />;
  return <Editor saved={saved} key={saved.id} />;
}

function Editor({ saved }: { saved: SavedCv }) {
  const { cv, change, undo, redo, canUndo, canRedo, status, saveNow } = useCvEditor(saved);
  const [shareId, setShareId] = useState(saved.shareId);
  const [tab, setTab] = useState("edit");
  // A phone has no room for the form and the page side by side, so it shows one of them.
  const [view, setView] = useState<"form" | "preview">("form");
  const paper = useRef<HTMLDivElement>(null);
  useTitle(cv.name);

  // While the letter is being written, the preview, the PDF and printing are about the letter.
  const isLetter = tab === "letter";
  const shown = useMemo(() => (isLetter ? letterPage(cv) : cv), [cv, isLetter]);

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
          <Button icon={<UndoOutlined />} aria-label="Undo" title="Undo (Ctrl + Z)" disabled={!canUndo} onClick={undo} />
          <Button icon={<RedoOutlined />} aria-label="Redo" title="Redo (Ctrl + Y)" disabled={!canRedo} onClick={redo} />
          <SaveStatus status={status} onRetry={() => saveNow().catch(() => {})} />
        </div>
        <div className="toolbar-actions">
          <ShareButton cvId={saved.id} shareId={shareId} onChange={setShareId} beforeShare={saveNow} />
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
            Print
          </Button>
          <DownloadButton cv={cv} paper={paper} isLetter={isLetter} />
        </div>
      </div>
      <div className="view-switch">
        <Segmented
          block
          aria-label="View"
          value={view}
          options={[
            { value: "form", label: "Edit" },
            { value: "preview", label: "Preview" },
          ]}
          onChange={setView}
        />
      </div>
      <div className={`editor shows-${view}`}>
        <div className="editor-form">
          <Tabs
            type="card"
            activeKey={tab}
            onChange={setTab}
            items={[
              { key: "edit", label: "Edit", children: <CvForm cv={cv} onChange={change} onDone={() => setTab("layout")} /> },
              { key: "layout", label: "Design", children: <LayoutForm cv={cv} onChange={change} /> },
              {
                key: "match",
                label: "Match a job",
                children: <JobMatch cv={cv} onChange={(jobAd) => change({ jobAd }, "jobAd")} />,
              },
              {
                key: "check",
                label: "Check",
                // It reads the preview, so it must not stay around while that shows the letter.
                destroyOnHidden: true,
                children: <CheckCv cv={cv} paper={paper} />,
              },
              { key: "letter", label: "Cover letter", children: <LetterForm cv={cv} onChange={change} /> },
            ]}
          />
        </div>
        <div className="editor-preview">
          <Paper cv={shown} paperRef={paper} />
        </div>
      </div>
    </>
  );
}

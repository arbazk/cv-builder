import { useMemo, useState } from "react";
import { Alert, Button, Form, Input, Segmented, Spin, Tabs, message } from "antd";
import { DownloadOutlined, PrinterOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import { Margin, usePDF } from "react-to-pdf";
import { cvSchema, emptyCv, type Cv } from "shared";
import { getCv, messageOf, saveCv } from "../api/client";
import CvForm from "../components/CvForm";
import Header from "../components/Header";
import JobMatch from "../components/JobMatch";
import ShareButton from "../components/ShareButton";
import templates from "../templates";
import CvPage from "../templates/CvPage";
import useLoad from "../utils/useLoad";

export default function Editor() {
  const { cvId = "" } = useParams();
  const { data: saved, setData: setSaved, error } = useLoad(() => getCv(cvId), cvId);
  const [draft, setDraft] = useState<Partial<Cv> | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<Cv>();
  const change = (values: Partial<Cv>) => setDraft((current) => ({ ...current, ...values }));

  // What is typed goes on top of what is saved, so the preview is always complete.
  const cv: Cv = useMemo(() => ({ ...emptyCv, ...saved, ...draft }), [saved, draft]);
  const { toPDF, targetRef } = usePDF({
    filename: `${[cv.firstName, cv.lastName].filter(Boolean).join(" ") || "My"} CV.pdf`,
    page: { format: "A4", margin: Margin.NONE },
  });

  const save = async () => {
    try {
      await form.validateFields();
    } catch {
      throw new Error("Fill in the marked boxes first");
    }
    setSaving(true);
    try {
      setSaved(await saveCv(cvId, cvSchema.parse({ ...cv, name: cv.name.trim() || "My CV" })));
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const saveAndTell = () =>
    save().then(
      () => message.success("Saved"),
      (err) => message.error(messageOf(err))
    );

  return (
    <>
      <Header />
      <main className="page">
        {error && <Alert type="error" message={error} />}
        {!saved && !error && <Spin className="page-spinner" size="large" />}
        {saved && (
          <>
            <div className="toolbar">
              <div className="toolbar-main">
                <Input
                  aria-label="Name of this CV"
                  maxLength={100}
                  value={cv.name}
                  onChange={(event) => change({ name: event.target.value })}
                />
                <Segmented
                  aria-label="Design"
                  value={cv.template}
                  options={templates.map(({ id, name }) => ({ value: id, label: name }))}
                  onChange={(template) => change({ template })}
                />
              </div>
              <div className="toolbar-actions">
                <Button onClick={saveAndTell} loading={saving} type={draft ? "primary" : "default"}>
                  {draft ? "Save changes" : "Save"}
                </Button>
                <ShareButton cv={saved} onChange={setSaved} beforeShare={save} />
                <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
                  Print
                </Button>
                <Button icon={<DownloadOutlined />} onClick={() => toPDF()}>
                  Download PDF
                </Button>
              </div>
            </div>
            <div className="editor">
              <div className="editor-form">
                <Tabs
                  type="card"
                  items={[
                    {
                      key: "edit",
                      label: "Edit",
                      forceRender: true,
                      children: <CvForm form={form} cv={saved} onChange={change} />,
                    },
                    {
                      key: "match",
                      label: "Match a job",
                      children: <JobMatch cv={cv} onChange={(jobAd) => change({ jobAd })} />,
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
        )}
      </main>
    </>
  );
}

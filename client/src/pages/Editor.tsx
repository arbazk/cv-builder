import { useMemo, useState } from "react";
import { Alert, Button, Form, Segmented, Spin, Tabs, message } from "antd";
import { DownloadOutlined, PrinterOutlined } from "@ant-design/icons";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Margin, usePDF } from "react-to-pdf";
import CvForm from "../components/CvForm";
import Header from "../components/Header";
import JobMatch from "../components/JobMatch";
import ShareButton from "../components/ShareButton";
import { emptyCv, type Cv } from "shared";
import { messageOf, saveMe } from "../api/client";
import templates, { findTemplate } from "../templates";
import useMe from "../utils/useMe";

export default function Editor() {
  const { templateId = "" } = useParams();
  const navigate = useNavigate();
  const template = findTemplate(templateId);
  const { user, setUser, error } = useMe();
  const [draft, setDraft] = useState<Partial<Cv> | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<Cv>();

  // What is typed goes on top of what is saved, so the preview is always complete.
  const cv = useMemo(() => ({ ...emptyCv, ...user, ...draft }), [user, draft]);
  const { toPDF, targetRef } = usePDF({
    filename: `${[cv.firstName, cv.lastName].filter(Boolean).join(" ") || "My"} CV.pdf`,
    page: { format: "A4", margin: Margin.NONE },
  });

  if (!template) return <Navigate to="/" replace />;

  const save = async (values: Partial<Cv>) => {
    setSaving(true);
    try {
      setUser(await saveMe(values));
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const saveAndTell = async (values: Partial<Cv>) => {
    try {
      await save(values);
      message.success("Saved");
    } catch (err) {
      message.error(messageOf(err));
    }
  };

  const saveBeforeSharing = async () => {
    let values: Cv;
    try {
      values = await form.validateFields();
    } catch {
      throw new Error("Fill in the marked boxes first");
    }
    await save(values);
  };

  return (
    <>
      <Header userName={user?.userName} />
      <main className="page">
        {error && <Alert type="error" message={error} />}
        {!user && !error && <Spin className="page-spinner" size="large" />}
        {user && (
          <>
            <div className="toolbar">
              <Segmented
                aria-label="Design"
                value={templateId}
                options={templates.map(({ id, name }) => ({ value: id, label: name }))}
                onChange={(id) => navigate(`/edit/${id}`, { replace: true })}
              />
              <div className="toolbar-actions">
                <Button onClick={() => form.submit()} loading={saving} type={draft ? "primary" : "default"}>
                  {draft ? "Save changes" : "Save"}
                </Button>
                <ShareButton
                  user={user}
                  templateId={templateId}
                  onUserChange={setUser}
                  beforeShare={saveBeforeSharing}
                />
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
                      children: (
                        <CvForm form={form} cv={user} onChange={setDraft} onSave={saveAndTell} />
                      ),
                    },
                    { key: "match", label: "Match a job", children: <JobMatch cv={cv} /> },
                  ]}
                />
              </div>
              <div className="editor-preview">
                <div className="paper" ref={targetRef}>
                  <template.Component cv={cv} />
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
}

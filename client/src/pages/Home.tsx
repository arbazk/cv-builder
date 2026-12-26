import { useState } from "react";
import { Alert, Spin, message } from "antd";
import { useNavigate } from "react-router-dom";
import { cvSchema, emptyCv, type Cv, type SavedCv } from "shared";
import { createCv, deleteCv, listCvs, messageOf } from "../api/client";
import CopyDialog from "../components/CopyDialog";
import CvCard from "../components/CvCard";
import Header from "../components/Header";
import templates from "../templates";
import CvPage from "../templates/CvPage";
import useLoad from "../utils/useLoad";

export default function Home() {
  const navigate = useNavigate();
  const { data: cvs, setData: setCvs, error } = useLoad(listCvs);
  const [copying, setCopying] = useState<SavedCv | null>(null);

  const create = async (cv: Partial<Cv>) => {
    try {
      const { id } = await createCv(cv);
      navigate(`/edit/${id}`);
    } catch (err) {
      message.error(messageOf(err));
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteCv(id);
      setCvs((current) => current && current.filter((cv) => cv.id !== id));
    } catch (err) {
      message.error(messageOf(err));
    }
  };

  return (
    <>
      <Header />
      <main className="page">
        {error && <Alert type="error" message={error} />}
        {!cvs && !error && <Spin className="page-spinner" size="large" />}
        {cvs && cvs.length > 0 && (
          <>
            <h1>Your CVs</h1>
            <div className="designs">
              {cvs.map((cv) => (
                <CvCard
                  key={cv.id}
                  cv={cv}
                  onCopy={() => setCopying(cv)}
                  onDelete={() => remove(cv.id)}
                />
              ))}
            </div>
          </>
        )}
        {cvs && (
          <>
            <h1>Start a new CV</h1>
            <p>Choose a design. You can change it at any time.</p>
            <div className="designs">
              {templates.map(({ id, name }) => (
                <button
                  type="button"
                  className="design"
                  key={id}
                  onClick={() => create({ template: id })}
                >
                  <div className="design-preview" aria-hidden="true">
                    <CvPage cv={{ ...(cvs[0] || emptyCv), template: id }} />
                  </div>
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <CopyDialog
          cv={copying}
          onClose={() => setCopying(null)}
          // The schema keeps only the CV itself, not its id or share link.
          onCopy={(cv, values) => create({ ...cvSchema.parse(cv), ...values })}
        />
      </main>
    </>
  );
}

import { useRef, useState } from "react";
import { Alert, Button, Spin, message } from "antd";
import { useNavigate } from "react-router-dom";
import { cvSchema, type Cv, type SavedCv } from "shared";
import { useAccount } from "../account/AccountContext";
import { useUpgrade } from "../account/Upgrade";
import { createCv, deleteCv, listCvs, messageOf } from "../api/client";
import ChooseDesign from "../components/ChooseDesign";
import CopyDialog from "../components/CopyDialog";
import CvCard from "../components/CvCard";
import ExampleDialog from "../components/ExampleDialog";
import { startFrom } from "../site/examples";
import showcase from "../site/showcase";
import { readBackup } from "../utils/backup";
import useLoad from "../utils/useLoad";
import useTitle from "../utils/useTitle";

export default function Dashboard() {
  useTitle("Your CVs");
  const navigate = useNavigate();
  const { plan } = useAccount();
  const upgrade = useUpgrade();
  const { data: cvs, setData: setCvs, error } = useLoad(listCvs);
  const [choosing, setChoosing] = useState(false);
  const [copying, setCopying] = useState<SavedCv | null>(null);
  const backupInput = useRef<HTMLInputElement>(null);

  // Asks before someone fills in a dialog for a CV that they cannot save.
  const ifRoom = (action: () => void) => {
    if (cvs && cvs.length >= plan.maxCvs && plan.id === "free") upgrade("More than one CV");
    else action();
  };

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

  const openBackup = async (file?: File) => {
    if (!file) return;
    try {
      await create(readBackup(await file.text()));
    } catch (err) {
      message.error(messageOf(err));
    }
  };

  if (error) return <Alert type="error" message={error} />;
  if (!cvs) return <Spin className="page-spinner" size="large" />;
  return (
    <>
      {cvs.length > 0 && (
        <>
          <h1>Your CVs</h1>
          <div className="designs">
            {cvs.map((cv) => (
              <CvCard
                key={cv.id}
                cv={cv}
                onCopy={() => ifRoom(() => setCopying(cv))}
                onDelete={() => remove(cv.id)}
              />
            ))}
          </div>
        </>
      )}
      <h1>{cvs.length > 0 ? "Start a new CV" : "Make your first CV"}</h1>
      <p>Choose a design, or start from a finished CV for a job like yours. You can change everything later.</p>
      <div className="start-actions">
        <Button onClick={() => ifRoom(() => setChoosing(true))}>Start from an example</Button>
        <Button onClick={() => ifRoom(() => backupInput.current?.click())}>Open a backup</Button>
        <input
          ref={backupInput}
          type="file"
          accept=".json"
          hidden
          aria-label="Backup file"
          onChange={(event) => {
            openBackup(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      <ChooseDesign
        cvIn={(template) => (cvs[0] ? { ...cvs[0], template } : showcase(template))}
        width={250}
        onChoose={(template) => ifRoom(() => create({ template }))}
      />
      <ExampleDialog
        open={choosing}
        onClose={() => setChoosing(false)}
        onChoose={(example) => create(startFrom(example, plan))}
      />
      <CopyDialog
        cv={copying}
        onClose={() => setCopying(null)}
        // The schema keeps only the CV itself, not its id or share link.
        onCopy={(cv, values) => create({ ...cvSchema.parse(cv), ...values })}
      />
    </>
  );
}

import { Tabs } from "antd";
import type { Cv } from "shared";
import { looksLikeEmail } from "../utils/links";
import type { ChangeCv } from "../utils/useCvEditor";
import EntryList from "./EntryList";
import PhotoInput from "./PhotoInput";
import TextField from "./TextField";

type TextKey =
  | "firstName"
  | "lastName"
  | "headline"
  | "email"
  | "phone"
  | "website"
  | "linkedin"
  | "github"
  | "address"
  | "summary";
type Props = { cv: Cv; onChange: ChangeCv };

function Personal({ cv, onChange }: Props) {
  const field = (key: TextKey) => ({
    id: key,
    value: cv[key],
    onChange: (value: string) => onChange({ [key]: value }, key),
  });

  return (
    <div className="personal">
      <TextField label="First name" {...field("firstName")} />
      <TextField label="Last name" {...field("lastName")} />
      <TextField label="Job title" {...field("headline")} />
      <TextField
        label="Email"
        {...field("email")}
        problem={cv.email && !looksLikeEmail(cv.email) ? "Enter a valid email" : undefined}
      />
      <TextField label="Mobile number" {...field("phone")} />
      <TextField label="Portfolio link" {...field("website")} />
      <TextField label="Address" {...field("address")} />
      <TextField label="LinkedIn link" {...field("linkedin")} />
      <TextField label="GitHub link" {...field("github")} />
      <TextField label="Summary" multiline {...field("summary")} />
      <div className="field wide">
        <span>Picture</span>
        <PhotoInput value={cv.image} onChange={(image) => onChange({ image })} />
      </div>
    </div>
  );
}

const Work = ({ cv, onChange }: Props) => (
  <>
    <EntryList
      title="Experience"
      addLabel="Add experience"
      inputs={[
        { key: "role", label: "Role" },
        { key: "company", label: "Company" },
        { key: "place", label: "Place" },
        { key: "years", label: "Years, such as 2021 - 2023" },
        { key: "description", label: "What you did, one point per line", multiline: true },
      ]}
      entries={cv.experience}
      onChange={(experience, field) => onChange({ experience }, field)}
    />
    <EntryList
      title="Projects"
      addLabel="Add project"
      inputs={[
        { key: "title", label: "Title" },
        { key: "years", label: "Years" },
        { key: "description", label: "Description", multiline: true },
      ]}
      entries={cv.projects}
      onChange={(projects, field) => onChange({ projects }, field)}
    />
  </>
);

const Skills = ({ cv, onChange }: Props) => (
  <>
    <EntryList
      title="Skills"
      addLabel="Add skill"
      inputs={[
        { key: "name", label: "Skill" },
        { key: "level", label: "Level, such as Advanced" },
      ]}
      entries={cv.skills}
      onChange={(skills, field) => onChange({ skills }, field)}
    />
    <EntryList
      title="Education"
      addLabel="Add education"
      inputs={[
        { key: "qualification", label: "Qualification" },
        { key: "institution", label: "Institution" },
        { key: "years", label: "Years" },
        { key: "result", label: "Result" },
      ]}
      entries={cv.education}
      onChange={(education, field) => onChange({ education }, field)}
    />
  </>
);

const Own = ({ cv, onChange }: Props) => (
  <>
    <p className="hint">
      For anything else, such as certificates, languages or awards. Put each one on the page where
      you want it in Layout.
    </p>
    <EntryList
      title="Your own sections"
      addLabel="Add a section"
      inputs={[
        { key: "title", label: "Title, such as Languages" },
        { key: "text", label: "One point per line", multiline: true },
      ]}
      entries={cv.extras}
      onChange={(extras, field) => onChange({ extras }, field)}
    />
  </>
);

export default function CvForm(props: Props) {
  return (
    <Tabs
      items={[
        { key: "personal", label: "Personal", children: <Personal {...props} /> },
        { key: "work", label: "Work", children: <Work {...props} /> },
        { key: "skills", label: "Skills and education", children: <Skills {...props} /> },
        { key: "own", label: "Own sections", children: <Own {...props} /> },
      ]}
    />
  );
}

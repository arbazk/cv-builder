import { useRef, useState } from "react";
import { Button, Tabs } from "antd";
import type { Cv } from "shared";
import { looksLikeEmail } from "../utils/links";
import type { ChangeCv } from "../utils/useCvEditor";
import EntryList from "./EntryList";
import MoreSections from "./MoreSections";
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
      <div className="field wide">
        <span>Photo</span>
        <PhotoInput value={cv.image} onChange={(image) => onChange({ image })} />
      </div>
      <TextField label="First name" autoComplete="given-name" {...field("firstName")} />
      <TextField label="Last name" autoComplete="family-name" {...field("lastName")} />
      <TextField label="Job title" autoComplete="organization-title" {...field("headline")} />
      <TextField
        label="Email"
        inputMode="email"
        autoComplete="email"
        {...field("email")}
        problem={cv.email && !looksLikeEmail(cv.email) ? "Enter a valid email" : undefined}
      />
      <TextField label="Mobile number" inputMode="tel" autoComplete="tel" {...field("phone")} />
      <TextField label="Website, if you have one" inputMode="url" {...field("website")} />
      <TextField label="Address, or just your city" {...field("address")} />
      <TextField label="LinkedIn, if you have it" inputMode="url" {...field("linkedin")} />
      <TextField label="GitHub, if you have it" inputMode="url" {...field("github")} />
      <TextField
        label="Summary"
        multiline
        hint="Two or three sentences: what you do, for how long, and what you are good at."
        {...field("summary")}
      />
      <p className="hint wide">
        Asked for a date of birth, nationality or visa? Add “Personal details” under More sections.
      </p>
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

const STEPS = [
  { key: "personal", label: "Personal", Step: Personal },
  { key: "work", label: "Work", Step: Work },
  { key: "skills", label: "Skills and education", Step: Skills },
  { key: "more", label: "More sections", Step: MoreSections },
];

// The tabs are also steps: a button at the end of each leads to the next, and then to the design.
export default function CvForm({ onDone, ...props }: Props & { onDone: () => void }) {
  const [active, setActive] = useState(STEPS[0].key);
  const top = useRef<HTMLDivElement>(null);
  const show = (key?: string) => {
    if (key) setActive(key);
    else onDone();
    top.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div ref={top}>
      <Tabs
        activeKey={active}
        onChange={setActive}
        items={STEPS.map(({ key, label, Step }, index) => ({
          key,
          label,
          children: (
            <>
              <Step {...props} />
              <Button type="primary" size="large" className="next-step" onClick={() => show(STEPS[index + 1]?.key)}>
                Next: {STEPS[index + 1]?.label || "Choose a design"}
              </Button>
            </>
          ),
        }))}
      />
    </div>
  );
}

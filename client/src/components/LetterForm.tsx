import { Button } from "antd";
import type { Cv } from "shared";
import { useAccount } from "../account/AccountContext";
import { useUpgrade } from "../account/Upgrade";
import type { ChangeCv } from "../utils/useCvEditor";
import TextField from "./TextField";

const OUTLINE = `I am writing to apply for the [job title] role.

In my current job I [what you do that matters most for this role, with a result].

I would like to work at [company] because [a specific reason].

I would be glad to talk about how I could help your team.`;

export default function LetterForm({ cv, onChange }: { cv: Cv; onChange: ChangeCv }) {
  const { plan } = useAccount();
  const upgrade = useUpgrade();
  const { letter } = cv;

  if (!plan.letter && !letter.body) {
    return (
      <>
        <p>Write a cover letter in the same design as your CV, so the two arrive as a pair.</p>
        <Button type="primary" onClick={() => upgrade("The cover letter")}>
          Unlock cover letters
        </Button>
      </>
    );
  }

  const field = (key: keyof Cv["letter"]) => ({
    id: `letter-${key}`,
    value: letter[key],
    onChange: (value: string) => onChange({ letter: { ...letter, [key]: value } }, `letter-${key}`),
  });
  return (
    <>
      {!plan.letter && (
        <p className="hint">
          Your letter stays here to read, print and download. To change it, <a href="/pricing">get Pro again</a>.
        </p>
      )}
      <fieldset className="personal" disabled={!plan.letter}>
        <TextField label="Who it is for, if you know" {...field("recipient")} />
        <TextField label="Company" {...field("company")} />
        <TextField label="Job you are applying for" {...field("subject")} />
        <TextField label="Letter" multiline {...field("body")} />
      </fieldset>
      <p className="hint">
        Leave an empty line between paragraphs. The greeting and "Kind regards" are added for you.
      </p>
      {!letter.body && <Button onClick={() => field("body").onChange(OUTLINE)}>Start from an outline</Button>}
    </>
  );
}

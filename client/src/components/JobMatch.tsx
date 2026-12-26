import { useMemo } from "react";
import { Input, Progress, Tag } from "antd";
import { withoutHidden, type Cv } from "shared";
import matchJob from "../utils/matchJob";

type Props = { cv: Cv; onChange: (jobAd: string) => void };

export default function JobMatch({ cv, onChange }: Props) {
  const { jobAd } = cv;
  const { matched, missing, percent } = useMemo(() => matchJob(jobAd, withoutHidden(cv)), [jobAd, cv]);

  return (
    <section className="job-match">
      <p>Paste a job ad to see which of its skills this CV already mentions. The ad is saved with the CV.</p>
      <Input.TextArea
        aria-label="Job ad"
        placeholder="Paste the job ad here"
        autoSize={{ minRows: 5, maxRows: 12 }}
        maxLength={20_000}
        value={jobAd}
        onChange={(event) => onChange(event.target.value)}
      />
      {jobAd.trim() && percent === null && <p>No known skills found in this ad.</p>}
      {percent !== null && (
        <>
          <p className="match-result">
            Your CV mentions {matched.length} of the {matched.length + missing.length} skills in this ad
          </p>
          <Progress percent={percent} showInfo={false} strokeColor="#5b3fd6" />
          <h4>On your CV</h4>
          <div>
            {matched.length
              ? matched.map((name) => <Tag color="green" key={name}>{name}</Tag>)
              : "None yet"}
          </div>
          <h4>Not on your CV</h4>
          <div>
            {missing.length
              ? missing.map((name) => <Tag color="orange" key={name}>{name}</Tag>)
              : "Nothing missing"}
          </div>
          <p className="hint">Add a skill only if you have really used it.</p>
        </>
      )}
    </section>
  );
}

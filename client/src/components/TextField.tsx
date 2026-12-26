import { Input } from "antd";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  id?: string;
  multiline?: boolean;
  problem?: string;
  // Shows the label only as grey text inside the box, for lists with many boxes.
  compact?: boolean;
};

const MAX_LINE = 300;
const MAX_PARAGRAPH = 5000;

export default function TextField({ label, value, onChange, id, multiline, problem, compact }: Props) {
  const shared = {
    id,
    value,
    status: problem ? ("error" as const) : undefined,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
    ...(compact ? { "aria-label": label, placeholder: label } : {}),
  };
  const input = multiline ? (
    <Input.TextArea {...shared} maxLength={MAX_PARAGRAPH} autoSize={{ minRows: compact ? 2 : 3 }} />
  ) : (
    <Input {...shared} maxLength={MAX_LINE} />
  );
  const className = `field${multiline ? " wide" : ""}`;
  if (compact) return <div className={className}>{input}</div>;

  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      {input}
      {problem && <p className="problem">{problem}</p>}
    </div>
  );
}

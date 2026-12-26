import { Button, Checkbox, Select } from "antd";
import { CheckOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { extraKinds, type Cv, type Extra } from "shared";
import {
  addSection,
  asKind,
  blankSection,
  boxesOf,
  kindNames,
  sectionGroups,
  typeOf,
  type SectionType,
} from "../utils/extraSections";
import type { ChangeCv } from "../utils/useCvEditor";
import EntryList from "./EntryList";
import TextField from "./TextField";

type CardProps = { extra: Extra; onChange: (extra: Extra, field?: string) => void; onRemove: () => void };

function SectionCard({ extra, onChange, onRemove }: CardProps) {
  const name = extra.title || "Untitled section";
  return (
    <section className="own-section" aria-label={name}>
      <div className="own-section-head">
        <TextField
          compact
          label="Heading"
          value={extra.title}
          onChange={(title) => onChange({ ...extra, title }, `${extra.id} title`)}
        />
        <Select
          aria-label={`How to show ${name}`}
          value={extra.kind}
          options={extraKinds.map((kind) => ({ value: kind, label: kindNames[kind] }))}
          onChange={(kind) => onChange(asKind(extra, kind))}
        />
        <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Remove ${name}`} onClick={onRemove} />
      </div>
      {extra.kind === "points" ? (
        <TextField
          compact
          multiline
          label="One point per line"
          value={extra.text}
          onChange={(text) => onChange({ ...extra, text }, `${extra.id} text`)}
        />
      ) : (
        <EntryList
          title={name}
          hideTitle
          addLabel="Add another"
          inputs={boxesOf(extra)}
          entries={extra.items}
          onChange={(items, field) => onChange({ ...extra, items }, field)}
        />
      )}
      <Checkbox
        checked={extra.private}
        onChange={(event) => onChange({ ...extra, private: event.target.checked })}
      >
        Leave out of share links
      </Checkbox>
    </section>
  );
}

// Sections beyond the usual five: the ones already added, and everything that can be added.
export default function MoreSections({ cv, onChange }: { cv: Cv; onChange: ChangeCv }) {
  const added = new Set(cv.extras.map((extra) => typeOf(extra)?.id));
  const add = (type: SectionType) => onChange(addSection(cv, type));

  return (
    <>
      {cv.extras.map((extra) => (
        <SectionCard
          key={extra.id}
          extra={extra}
          onChange={(changed, field) =>
            onChange({ extras: cv.extras.map((item) => (item.id === extra.id ? changed : item)) }, field)
          }
          onRemove={() => onChange({ extras: cv.extras.filter(({ id }) => id !== extra.id) })}
        />
      ))}
      <h3>Add a section</h3>
      <p className="hint">Pick only what helps with the job you want. You can change the order under Design.</p>
      {sectionGroups.map(({ name, types }) => (
        <div className="section-group" key={name}>
          <h4>{name}</h4>
          <div>
            {types.map((type) => (
              <Button
                key={type.id}
                size="small"
                icon={added.has(type.id) ? <CheckOutlined /> : <PlusOutlined />}
                disabled={added.has(type.id)}
                aria-label={`Add ${type.title}`}
                onClick={() => add(type)}
              >
                {type.title}
              </Button>
            ))}
          </div>
        </div>
      ))}
      <Button type="dashed" icon={<PlusOutlined />} onClick={() => add(blankSection)}>
        Section with my own heading
      </Button>
    </>
  );
}

import { Button } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { newId } from "shared";
import SortableList from "./SortableList";
import TextField from "./TextField";

type Input<Entry> = { key: Exclude<keyof Entry, "id"> & string; label: string; multiline?: boolean };

type Props<Entry> = {
  title: string;
  // For a list whose title is already on the page.
  hideTitle?: boolean;
  addLabel: string;
  // The boxes in each entry.
  inputs: Input<Entry>[];
  entries: Entry[];
  // "field" names the box when the change is typing.
  onChange: (entries: Entry[], field?: string) => void;
};

// One repeating section of the form, such as Education. Every value in an entry is text.
export default function EntryList<Entry extends { id: string }>({
  title,
  hideTitle,
  addLabel,
  inputs,
  entries,
  onChange,
}: Props<Entry>) {
  const add = () => {
    const blank = Object.fromEntries(inputs.map(({ key }) => [key, ""]));
    onChange([...entries, { ...blank, id: newId() } as Entry]);
  };
  const edit = (id: string, key: string, value: string) =>
    onChange(
      entries.map((entry) => (entry.id === id ? { ...entry, [key]: value } : entry)),
      `${id} ${key}`
    );

  return (
    <section className="list-field">
      {!hideTitle && <h3>{title}</h3>}
      <SortableList
        className="list-entry"
        items={entries}
        nameOf={(_entry, index) => `${title.toLowerCase()} ${index + 1}`}
        onMove={(moved) => onChange(moved)}
      >
        {(entry, index) => (
          <>
            {inputs.map(({ key, label, multiline }) => (
              <TextField
                key={key}
                compact
                label={label}
                multiline={multiline}
                value={entry[key] as string}
                onChange={(value) => edit(entry.id, key, value)}
              />
            ))}
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Remove ${title.toLowerCase()} ${index + 1}`}
              onClick={() => onChange(entries.filter(({ id }) => id !== entry.id))}
            />
          </>
        )}
      </SortableList>
      <Button type="dashed" icon={<PlusOutlined />} onClick={add}>
        {addLabel}
      </Button>
    </section>
  );
}

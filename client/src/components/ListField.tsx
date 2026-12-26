import { Button, Form, Input } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";

type Props = {
  name: string;
  title: string;
  addLabel: string;
  inputs: { key: string; label: string; required?: boolean; multiline?: boolean }[];
};

// One repeating section of the form, such as Education. "inputs" lists the boxes in each entry.
export default function ListField({ name, title, addLabel, inputs }: Props) {
  return (
    <section className="list-field">
      <h3>{title}</h3>
      <Form.List name={name}>
        {(fields, { add, remove }) => (
          <>
            {fields.map((field, index) => (
              <div className="list-entry" key={field.key}>
                {inputs.map(({ key, label, required, multiline }) => (
                  <Form.Item
                    key={key}
                    className={multiline ? "wide" : undefined}
                    name={[field.name, key]}
                    rules={[{ required, message: `Enter ${label.toLowerCase()}` }]}
                  >
                    {multiline ? (
                      <Input.TextArea aria-label={label} placeholder={label} autoSize={{ minRows: 2 }} />
                    ) : (
                      <Input aria-label={label} placeholder={label} />
                    )}
                  </Form.Item>
                ))}
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label={`Remove ${title.toLowerCase()} ${index + 1}`}
                  onClick={() => remove(field.name)}
                />
              </div>
            ))}
            <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()}>
              {addLabel}
            </Button>
          </>
        )}
      </Form.List>
    </section>
  );
}

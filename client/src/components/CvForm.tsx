import { Form, Input, Tabs, type FormInstance } from "antd";
import type { Cv } from "shared";
import ListField from "./ListField";
import PhotoInput from "./PhotoInput";

const Personal = () => (
  <div className="personal">
    <Form.Item name="firstName" label="First name">
      <Input />
    </Form.Item>
    <Form.Item name="lastName" label="Last name">
      <Input />
    </Form.Item>
    <Form.Item
      name="email"
      label="Email"
      rules={[{ type: "email", message: "Enter a valid email" }]}
    >
      <Input />
    </Form.Item>
    <Form.Item name="phone" label="Mobile number">
      <Input />
    </Form.Item>
    <Form.Item name="website" label="Portfolio link">
      <Input />
    </Form.Item>
    <Form.Item name="address" label="Address">
      <Input />
    </Form.Item>
    <Form.Item className="wide" name="summary" label="Summary">
      <Input.TextArea autoSize={{ minRows: 3 }} />
    </Form.Item>
    <Form.Item className="wide" name="image" label="Picture">
      <PhotoInput />
    </Form.Item>
  </div>
);

const Work = () => (
  <>
    <ListField
      name="experience"
      title="Experience"
      addLabel="Add experience"
      inputs={[
        { key: "role", label: "Role" },
        { key: "company", label: "Company", required: true },
        { key: "place", label: "Place" },
        { key: "years", label: "Years, such as 2021 - 2023", required: true },
        { key: "description", label: "What you did, one point per line", multiline: true },
      ]}
    />
    <ListField
      name="projects"
      title="Projects"
      addLabel="Add project"
      inputs={[
        { key: "title", label: "Title", required: true },
        { key: "years", label: "Years" },
        { key: "description", label: "Description", multiline: true },
      ]}
    />
  </>
);

const Skills = () => (
  <>
    <ListField
      name="skills"
      title="Skills"
      addLabel="Add skill"
      inputs={[
        { key: "name", label: "Skill", required: true },
        { key: "level", label: "Level, such as Advanced" },
      ]}
    />
    <ListField
      name="education"
      title="Education"
      addLabel="Add education"
      inputs={[
        { key: "qualification", label: "Qualification", required: true },
        { key: "institution", label: "Institution", required: true },
        { key: "years", label: "Years" },
        { key: "result", label: "Result" },
      ]}
    />
  </>
);

type Props = {
  form: FormInstance<Cv>;
  cv: Cv;
  onChange: (values: Partial<Cv>) => void;
  onSave: (values: Partial<Cv>) => void;
};

export default function CvForm({ form, cv, onChange, onSave }: Props) {
  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={cv}
      onValuesChange={(_, values) => onChange(values)}
      onFinish={onSave}
    >
      <Tabs
        items={[
          // forceRender keeps every tab in the form, so nothing is missing when it is checked and saved.
          { key: "personal", label: "Personal", children: <Personal />, forceRender: true },
          { key: "work", label: "Work", children: <Work />, forceRender: true },
          { key: "skills", label: "Skills and education", children: <Skills />, forceRender: true },
        ]}
      />
    </Form>
  );
}

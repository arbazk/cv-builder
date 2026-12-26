import React from "react";
import { Form, Input, Tabs } from "antd";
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
    <Form.Item name="mobileNo" label="Mobile number">
      <Input />
    </Form.Item>
    <Form.Item name="portfolio" label="Portfolio link">
      <Input />
    </Form.Item>
    <Form.Item name="address" label="Address">
      <Input />
    </Form.Item>
    <Form.Item className="wide" name="careerObjective" label="Summary">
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
        { key: "yearRange", label: "Years, such as 2021 - 2023", required: true },
        { key: "description", label: "What you did, one point per line", multiline: true },
      ]}
    />
    <ListField
      name="projects"
      title="Projects"
      addLabel="Add project"
      inputs={[
        { key: "title", label: "Title", required: true },
        { key: "yearRange", label: "Years" },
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
        { key: "technology", label: "Skill", required: true },
        { key: "rating", label: "Level, such as Advanced" },
      ]}
    />
    <ListField
      name="education"
      title="Education"
      addLabel="Add education"
      inputs={[
        { key: "qualification", label: "Qualification", required: true },
        { key: "institution", label: "Institution", required: true },
        { key: "yearRange", label: "Years" },
        { key: "Percentage", label: "Result" },
      ]}
    />
  </>
);

export default function CvForm({ form, user, onChange, onSave }) {
  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={user}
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

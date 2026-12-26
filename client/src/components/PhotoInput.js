import React, { useRef } from "react";
import { Button, message } from "antd";

const MAX_MB = 2;

// Ant Design's Form.Item passes in value and onChange. The value is a data URL, ready to save.
export default function PhotoInput({ value, onChange }) {
  const input = useRef(null);

  const readFile = (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_MB * 1024 * 1024) {
      message.error(`Choose a picture smaller than ${MAX_MB} MB`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="photo-input">
      {value && <img src={value} alt="Your profile" />}
      <input ref={input} type="file" accept="image/*" style={{ display: "none" }} onChange={readFile} />
      <Button onClick={() => input.current.click()}>
        {value ? "Change picture" : "Add a picture"}
      </Button>
      {value && (
        <Button type="text" danger onClick={() => onChange("")}>
          Remove
        </Button>
      )}
    </div>
  );
}

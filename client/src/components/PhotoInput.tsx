import { useRef, useState, type ChangeEvent } from "react";
import { Button, message } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { messageOf } from "../api/client";
import readPhoto from "../utils/readPhoto";

type Props = { value: string; onChange: (value: string) => void };

// The value is a data URL, ready to save.
export default function PhotoInput({ value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const read = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      onChange(await readPhoto(file));
    } catch (err) {
      message.error(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="photo-input">
      {value ? <img src={value} alt="Your profile" /> : <UserOutlined className="no-photo" aria-hidden />}
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        style={{ display: "none" }}
        onChange={read}
      />
      <div>
        <Button loading={busy} onClick={() => input.current?.click()}>
          {value ? "Change photo" : "Add a photo"}
        </Button>
        {value && (
          <Button type="text" danger onClick={() => onChange("")}>
            Remove
          </Button>
        )}
        <p className="hint">
          Optional, and every design has a place for it. Usual in Germany and the Gulf, and best left out
          in the UK, the US and Canada.
        </p>
      </div>
    </div>
  );
}

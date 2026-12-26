import { useState } from "react";
import { Button, Input, Popover, message } from "antd";
import { LinkOutlined } from "@ant-design/icons";
import { messageOf, shareCv, stopSharing, type User } from "../api/client";

type Props = {
  user: User;
  templateId: string;
  onUserChange: (user: User) => void;
  beforeShare: () => Promise<void>;
};

export default function ShareButton({ user, templateId, onUserChange, beforeShare }: Props) {
  const [busy, setBusy] = useState(false);
  const link = user.shareId ? `${window.location.origin}/cv/${user.shareId}` : undefined;

  const run = async (action: () => Promise<User>) => {
    setBusy(true);
    try {
      onUserChange(await action());
    } catch (error) {
      message.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  // The link shows the saved CV, so save first.
  const share = () =>
    run(async () => {
      await beforeShare();
      return shareCv(templateId);
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link!);
      message.success("Link copied");
    } catch {
      message.info("Select the link and copy it");
    }
  };

  const content = (
    <div className="share-box">
      <p>
        Anyone with the link can see your CV in this design. Your phone number and address
        are left out.
      </p>
      {link ? (
        <>
          <Input readOnly aria-label="Share link" value={link} onFocus={(e) => e.target.select()} />
          <div className="share-actions">
            <Button type="primary" onClick={copy}>
              Copy link
            </Button>
            <Button onClick={share} loading={busy}>
              Update
            </Button>
            <Button danger type="text" onClick={() => run(stopSharing)} disabled={busy}>
              Stop sharing
            </Button>
          </div>
        </>
      ) : (
        <Button type="primary" onClick={share} loading={busy}>
          Create link
        </Button>
      )}
    </div>
  );

  return (
    <Popover trigger="click" placement="bottomRight" content={content}>
      <Button icon={<LinkOutlined />}>{link ? "Shared" : "Share"}</Button>
    </Popover>
  );
}

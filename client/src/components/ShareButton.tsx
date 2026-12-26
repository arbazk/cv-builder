import { useState } from "react";
import { Button, Input, Popover, message } from "antd";
import { LinkOutlined } from "@ant-design/icons";
import { useAccount } from "../account/AccountContext";
import { ProTag, useUpgrade } from "../account/Upgrade";
import { messageOf, shareCv, stopSharing } from "../api/client";

type Props = {
  cvId: string;
  shareId?: string;
  onChange: (shareId?: string) => void;
  beforeShare: () => Promise<void>;
};

export default function ShareButton({ cvId, shareId, onChange, beforeShare }: Props) {
  const { plan } = useAccount();
  const upgrade = useUpgrade();
  const [busy, setBusy] = useState(false);
  const link = shareId ? `${window.location.origin}/cv/${shareId}` : "";

  const run = async (action: () => Promise<{ shareId?: string }>) => {
    setBusy(true);
    try {
      onChange((await action()).shareId);
    } catch (error) {
      message.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  // The link shows the saved CV, so make sure the last changes are in.
  const share = async () => {
    await beforeShare();
    return shareCv(cvId);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      message.success("Link copied");
    } catch {
      message.info("Select the link and copy it");
    }
  };

  const content = (
    <div className="share-box">
      <p>
        Anyone with the link can see this CV, including later changes. Your phone number and
        address are left out.
      </p>
      {link ? (
        <>
          <Input readOnly aria-label="Share link" value={link} onFocus={(e) => e.target.select()} />
          <div className="share-actions">
            <Button type="primary" onClick={copy}>
              Copy link
            </Button>
            <Button danger type="text" onClick={() => run(() => stopSharing(cvId))} loading={busy}>
              Stop sharing
            </Button>
          </div>
        </>
      ) : (
        <Button type="primary" onClick={() => run(share)} loading={busy}>
          Create link
        </Button>
      )}
    </div>
  );

  // A link made with Pro stays, and can still be copied or turned off.
  if (!plan.share && !link) {
    return (
      <Button icon={<LinkOutlined />} onClick={() => upgrade("A share link")}>
        Share <ProTag />
      </Button>
    );
  }
  return (
    <Popover trigger="click" placement="bottomRight" content={content}>
      <Button icon={<LinkOutlined />}>{link ? "Shared" : "Share"}</Button>
    </Popover>
  );
}

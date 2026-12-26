import { Button } from "antd";
import type { SaveStatus as Status } from "../utils/autosave";

const TEXT = { saved: "Saved", unsaved: "Saving...", saving: "Saving...", failed: "Not saved" };

export default function SaveStatus({ status, onRetry }: { status: Status; onRetry: () => void }) {
  return (
    <span className="save-status" role="status">
      {TEXT[status]}
      {status === "failed" && (
        <Button size="small" type="link" onClick={onRetry}>
          Try again
        </Button>
      )}
    </span>
  );
}

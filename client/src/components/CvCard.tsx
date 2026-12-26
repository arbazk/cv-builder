import { Button, Popconfirm, Tag } from "antd";
import { CopyOutlined, DeleteOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import type { SavedCv } from "shared";
import CvPicture from "../templates/CvPicture";

type Props = { cv: SavedCv; onCopy: () => void; onDelete: () => void };

export default function CvCard({ cv, onCopy, onDelete }: Props) {
  return (
    <article className="cv-card">
      <Link to={`/edit/${cv.id}`} className="design">
        <CvPicture cv={cv} width={270} />
        <span>{cv.name}</span>
      </Link>
      <p className="hint">
        Changed {new Date(cv.updatedAt).toLocaleDateString()} {cv.shareId && <Tag color="green">Shared</Tag>}
      </p>
      <div className="card-actions">
        <Button size="small" icon={<CopyOutlined />} onClick={onCopy}>
          Copy for a job
        </Button>
        <Popconfirm
          title={`Delete "${cv.name}"?`}
          description="This cannot be undone."
          okText="Delete"
          okButtonProps={{ danger: true }}
          onConfirm={onDelete}
        >
          <Button size="small" type="text" danger icon={<DeleteOutlined />} aria-label={`Delete ${cv.name}`} />
        </Popconfirm>
      </div>
    </article>
  );
}

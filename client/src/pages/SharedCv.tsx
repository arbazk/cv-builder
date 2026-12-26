import { Button, Result, Spin } from "antd";
import { PrinterOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import { getSharedCv } from "../api/client";
import CvPage from "../templates/CvPage";
import useLoad from "../utils/useLoad";

export default function SharedCv() {
  const { shareId = "" } = useParams();
  const { data: cv, error } = useLoad(() => getSharedCv(shareId), shareId);

  if (error) {
    return <Result status="404" title={error} subTitle="Ask the owner for a new link." />;
  }
  if (!cv) return <Spin className="page-spinner" size="large" />;

  return (
    <main className="shared">
      <Button className="no-print" icon={<PrinterOutlined />} onClick={() => window.print()}>
        Print or save as PDF
      </Button>
      <div className="paper">
        <CvPage cv={cv} />
      </div>
    </main>
  );
}

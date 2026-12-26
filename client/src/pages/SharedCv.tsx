import { useEffect, useState } from "react";
import { Button, Result, Spin } from "antd";
import { PrinterOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import { emptyCv } from "shared";
import { getSharedCv, messageOf } from "../api/client";
import templates, { findTemplate } from "../templates";

export default function SharedCv() {
  const { shareId = "" } = useParams();
  const [shared, setShared] = useState<Awaited<ReturnType<typeof getSharedCv>> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSharedCv(shareId)
      .then(setShared)
      .catch((err) => setError(messageOf(err)));
  }, [shareId]);

  if (error) {
    return <Result status="404" title={error} subTitle="Ask the owner for a new link." />;
  }
  if (!shared) return <Spin className="page-spinner" size="large" />;

  const { Component } = findTemplate(shared.template) || templates[0];
  return (
    <main className="shared">
      <Button className="no-print" icon={<PrinterOutlined />} onClick={() => window.print()}>
        Print or save as PDF
      </Button>
      <div className="paper">
        <Component cv={{ ...emptyCv, ...shared.cv }} />
      </div>
    </main>
  );
}

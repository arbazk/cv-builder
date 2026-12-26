import React, { useEffect, useState } from "react";
import { Button, Result, Spin } from "antd";
import { PrinterOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import { getSharedCv } from "../api/client";
import templates, { findTemplate } from "../templates";

export default function SharedCv() {
  const { shareId } = useParams();
  const [shared, setShared] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getSharedCv(shareId)
      .then(setShared)
      .catch((err) => setError(err.message));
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
        <Component cv={shared.cv} />
      </div>
    </main>
  );
}

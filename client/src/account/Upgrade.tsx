import { createContext, useContext, useState, type ReactNode } from "react";
import { Modal, Tag } from "antd";
import { useNavigate } from "react-router-dom";
import { needsPro, plans } from "shared";

const UpgradeContext = createContext<(feature: string) => void>(() => {});

// One "this is part of Pro" window for the whole app. useUpgrade() gives the function that opens it.
export function UpgradeProvider({ children }: { children: ReactNode }) {
  const [feature, setFeature] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const show = (name: string) => {
    setFeature(name);
    setOpen(true);
  };

  return (
    <UpgradeContext.Provider value={show}>
      {children}
      <Modal
        open={open}
        title={needsPro(feature)}
        okText="See the passes"
        cancelText="Not now"
        onOk={() => navigate("/pricing")}
        onCancel={() => setOpen(false)}
      >
        <p>
          Pro gives you all {plans.pro.templates.length} designs, every colour, cover letters, Word files,
          share links and up to {plans.pro.maxCvs} CVs.
        </p>
        <p>You pay once for a fixed time. Nothing renews, and what you make stays yours afterwards.</p>
      </Modal>
    </UpgradeContext.Provider>
  );
}

export const useUpgrade = () => useContext(UpgradeContext);

export const ProTag = () => <Tag color="gold">Pro</Tag>;

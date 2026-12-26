import { useEffect, useState } from "react";
import { Alert, Button, Form, Input, Modal, message } from "antd";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAccount } from "../account/AccountContext";
import { changePassword, deleteAccount, endSession, messageOf } from "../api/client";
import useTitle from "../utils/useTitle";

const PasswordItem = ({ name, label, isNew }: { name: string; label: string; isNew?: boolean }) => (
  <Form.Item
    name={name}
    label={label}
    rules={[
      { required: true, message: "Enter a password" },
      ...(isNew ? [{ min: 8, message: "Use at least 8 characters" }] : []),
    ]}
  >
    <Input.Password autoComplete={isNew ? "new-password" : "current-password"} />
  </Form.Item>
);

export default function Settings() {
  useTitle("Account");
  const { account, refresh } = useAccount();
  const justPaid = useSearchParams()[0].has("paid");
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const isPro = account.plan === "pro";

  // The payment provider tells the server, which can take a few seconds. Ask for half a minute.
  useEffect(() => {
    if (!justPaid) return;
    refresh();
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      if ((await refresh())?.plan === "pro" || tries >= 15) clearInterval(timer);
    }, 2000);
    return () => clearInterval(timer);
  }, [justPaid, refresh]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      message.error(messageOf(err));
    } finally {
      setBusy(false);
    }
  };
  const savePassword = ({ password, newPassword }: { password: string; newPassword: string }) =>
    run(async () => {
      await changePassword(password, newPassword);
      form.resetFields();
      message.success("Password changed");
    });
  const leave = ({ password }: { password: string }) =>
    run(async () => {
      await deleteAccount(password);
      endSession();
      navigate("/", { replace: true });
    });

  return (
    <div className="narrow">
      <h1>Account</h1>
      {justPaid && (
        <Alert
          showIcon
          type={isPro ? "success" : "info"}
          message={isPro ? "Payment received. Pro is on." : "Waiting for the payment to be confirmed."}
        />
      )}
      <section className="panel">
        <h2>Your plan: {isPro ? "Pro" : "Free"}</h2>
        <p>
          {account.proUntil
            ? `Pro lasts until ${new Date(account.proUntil).toLocaleDateString(undefined, { dateStyle: "long" })}. It does not renew.`
            : "One CV, three designs, PDF download, job match and the CV check."}
        </p>
        <Link to="/pricing">{isPro ? "Add more time" : "See what Pro adds"}</Link>
      </section>
      <section className="panel">
        <h2>Details</h2>
        <p>
          Username: {account.userName}
          <br />
          Email: {account.email}
        </p>
      </section>
      <section className="panel">
        <h2>Change password</h2>
        <Form form={form} layout="vertical" requiredMark={false} onFinish={savePassword}>
          <PasswordItem name="password" label="Current password" />
          <PasswordItem name="newPassword" label="New password" isNew />
          <Button htmlType="submit" loading={busy}>
            Change password
          </Button>
        </Form>
      </section>
      <section className="panel">
        <h2>Delete account</h2>
        <p>Deletes your account, all your CVs and their share links. Any time left on Pro is lost.</p>
        <Button danger onClick={() => setLeaving(true)}>
          Delete account
        </Button>
      </section>
      <Modal open={leaving} title="Delete your account?" footer={null} onCancel={() => setLeaving(false)} destroyOnHidden>
        <p>This cannot be undone. To keep a copy, download a backup of each CV first.</p>
        <Form name="leave" layout="vertical" requiredMark={false} onFinish={leave}>
          <PasswordItem name="password" label="Your password" />
          <Button danger type="primary" htmlType="submit" loading={busy}>
            Delete everything
          </Button>
        </Form>
      </Modal>
    </div>
  );
}

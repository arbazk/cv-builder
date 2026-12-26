import { Form, Input, Modal } from "antd";
import type { SavedCv } from "shared";

type Values = { name: string; jobAd: string };
type Props = {
  // The CV being copied. The dialog is open while there is one.
  cv: SavedCv | null;
  onClose: () => void;
  onCopy: (cv: SavedCv, values: Values) => Promise<void>;
};

export default function CopyDialog({ cv, onClose, onCopy }: Props) {
  const [form] = Form.useForm<Values>();
  const copy = async () => {
    const values = await form.validateFields();
    if (cv) await onCopy(cv, values);
  };

  return (
    <Modal
      title={`Copy "${cv?.name}" for a job`}
      open={Boolean(cv)}
      onCancel={onClose}
      onOk={() => copy().catch(() => {})}
      okText="Make the copy"
      destroyOnHidden
    >
      <p>Change the copy to fit the job. The original stays as it is.</p>
      <Form form={form} layout="vertical" preserve={false} initialValues={{ jobAd: "" }}>
        <Form.Item
          name="name"
          label="Company or job"
          rules={[{ required: true, whitespace: true, message: "Enter a name for the copy" }]}
        >
          <Input maxLength={100} />
        </Form.Item>
        <Form.Item name="jobAd" label="Job ad, if you have it">
          <Input.TextArea autoSize={{ minRows: 4, maxRows: 10 }} maxLength={20_000} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

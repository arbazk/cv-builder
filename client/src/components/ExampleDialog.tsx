import { Modal } from "antd";
import examples, { type Example } from "../site/examples";

type Props = { open: boolean; onClose: () => void; onChoose: (example: Example) => void };

export default function ExampleDialog({ open, onClose, onChoose }: Props) {
  return (
    <Modal title="Which job is closest to yours?" open={open} onCancel={onClose} footer={null} width={640}>
      <p>
        You get a complete CV with the sections that fit the job. The people are invented, so replace every
        line with your own.
      </p>
      <div className="example-list">
        {examples.map((example) => (
          <button type="button" key={example.id} onClick={() => onChoose(example)}>
            <strong>{example.job}</strong>
            <span>{example.also}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

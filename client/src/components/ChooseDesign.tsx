import type { Cv, TemplateId } from "shared";
import { useAccount } from "../account/AccountContext";
import { ProTag, useUpgrade } from "../account/Upgrade";
import templates from "../templates";
import CvPicture from "../templates/CvPicture";

type Props = {
  // The CV to show in a design.
  cvIn: (template: TemplateId) => Cv;
  width: number;
  selected?: TemplateId;
  onChoose: (id: TemplateId) => void;
};

export default function ChooseDesign({ cvIn, width, selected, onChoose }: Props) {
  const { plan } = useAccount();
  const upgrade = useUpgrade();

  return (
    <div className="designs" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${width}px, 1fr))` }}>
      {templates.map(({ id, name }) => {
        // A design that the CV already has stays available, also after Pro has ended.
        const locked = !plan.templates.includes(id) && id !== selected;
        return (
          <button
            type="button"
            className="design"
            key={id}
            aria-pressed={selected && selected === id}
            onClick={() => (locked ? upgrade(`The ${name} design`) : onChoose(id))}
          >
            <CvPicture cv={cvIn(id)} width={width} />
            <span>
              {name} {locked && <ProTag />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

import { Switch } from "antd";
import { sectionsOf, type Cv } from "shared";
import { sectionTitles } from "../templates/parts";
import type { ChangeCv } from "../utils/useCvEditor";
import SortableList from "./SortableList";

// How the CV looks, apart from what it says.
export default function LayoutForm({ cv, onChange }: { cv: Cv; onChange: ChangeCv }) {
  const sections = sectionsOf(cv);
  const show = (id: string, shown: boolean) =>
    onChange({
      sections: sections.map((section) =>
        section.id === id ? { ...section, hidden: !shown } : section
      ),
    });

  return (
    <section>
      <h3>Sections</h3>
      <p className="hint">Drag to change the order. Switch one off to leave it out without deleting it.</p>
      <SortableList
        className="section-row"
        items={sections}
        nameOf={({ id }) => sectionTitles[id]}
        onMove={(moved) => onChange({ sections: moved })}
      >
        {({ id, hidden }) => (
          <>
            <span>{sectionTitles[id]}</span>
            <Switch
              size="small"
              aria-label={`Show ${sectionTitles[id]}`}
              checked={!hidden}
              onChange={(shown) => show(id, shown)}
            />
          </>
        )}
      </SortableList>
    </section>
  );
}

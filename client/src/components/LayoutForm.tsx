import { Radio, Segmented, Switch } from "antd";
import { accents, fonts, sectionsOf, textSizes, type Cv } from "shared";
import { sectionTitle } from "../templates/parts";
import type { ChangeCv } from "../utils/useCvEditor";
import SortableList from "./SortableList";

const ACCENT_NAMES = ["Navy", "Blue", "Teal", "Green", "Burgundy", "Purple", "Black"];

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
    <section className="layout-form">
      <h3>Colour</h3>
      <Radio.Group value={cv.accent} onChange={(event) => onChange({ accent: event.target.value })}>
        {accents.map((accent, index) => (
          <Radio key={accent} value={accent} aria-label={ACCENT_NAMES[index]}>
            <span className="swatch" style={{ background: accent }} title={ACCENT_NAMES[index]} />
          </Radio>
        ))}
      </Radio.Group>

      <h3>Font</h3>
      <Segmented
        aria-label="Font"
        value={cv.font}
        options={fonts.map((font) => ({
          value: font,
          label: <span style={{ fontFamily: `"${font}"` }}>{font}</span>,
        }))}
        onChange={(font) => onChange({ font })}
      />

      <h3>Text size</h3>
      <Segmented
        aria-label="Text size"
        value={cv.textSize}
        options={textSizes.map((size) => ({ value: size, label: size[0].toUpperCase() + size.slice(1) }))}
        onChange={(textSize) => onChange({ textSize })}
      />

      <h3>Sections</h3>
      <p className="hint">Drag to change the order. Switch one off to leave it out without deleting it.</p>
      <SortableList
        className="section-row"
        items={sections}
        nameOf={({ id }) => sectionTitle(cv, id)}
        onMove={(moved) => onChange({ sections: moved })}
      >
        {({ id, hidden }) => (
          <>
            <span>{sectionTitle(cv, id)}</span>
            <Switch
              size="small"
              aria-label={`Show ${sectionTitle(cv, id)}`}
              checked={!hidden}
              onChange={(shown) => show(id, shown)}
            />
          </>
        )}
      </SortableList>
    </section>
  );
}

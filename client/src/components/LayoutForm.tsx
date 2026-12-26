import { Input, Radio, Segmented, Switch } from "antd";
import { accents, fonts, sectionsOf, textSizes, type Cv } from "shared";
import { useAccount } from "../account/AccountContext";
import { ProTag, useUpgrade } from "../account/Upgrade";
import { sectionTitle, usualTitle } from "../utils/outline";
import type { ChangeCv } from "../utils/useCvEditor";
import ChooseDesign from "./ChooseDesign";
import SortableList from "./SortableList";

const ACCENT_NAMES = ["Navy", "Blue", "Teal", "Green", "Burgundy", "Purple", "Black"];

// How the CV looks, apart from what it says.
export default function LayoutForm({ cv, onChange }: { cv: Cv; onChange: ChangeCv }) {
  const { plan } = useAccount();
  const upgrade = useUpgrade();
  const sections = sectionsOf(cv);
  const setAccent = (accent: Cv["accent"]) =>
    plan.colours || accent === accents[0] ? onChange({ accent }) : upgrade("This colour");
  const show = (id: string, shown: boolean) =>
    onChange({
      sections: sections.map((section) =>
        section.id === id ? { ...section, hidden: !shown } : section
      ),
    });
  const rename = (id: string, title: string) =>
    onChange(
      usualTitle(id)
        ? { sections: sections.map((section) => (section.id === id ? { ...section, title } : section)) }
        : { extras: cv.extras.map((extra) => (extra.id === id ? { ...extra, title } : extra)) },
      `${id} title`
    );

  return (
    <section className="layout-form">
      <h3>Design</h3>
      <ChooseDesign
        cvIn={(template) => ({ ...cv, template })}
        width={128}
        selected={cv.template}
        onChoose={(template) => onChange({ template })}
      />

      <h3>Colour {!plan.colours && <ProTag />}</h3>
      <Radio.Group value={cv.accent} onChange={(event) => setAccent(event.target.value)}>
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
      <p className="hint">Drag to change the order, and click a heading to rename it. Switch one off to leave it out without deleting it.</p>
      <SortableList
        className="section-row"
        items={sections}
        nameOf={({ id }) => sectionTitle(cv, id)}
        onMove={(moved) => onChange({ sections: moved })}
      >
        {({ id, hidden, title }) => (
          <>
            <Input
              variant="borderless"
              aria-label={`Heading of ${usualTitle(id) || sectionTitle(cv, id)}`}
              maxLength={300}
              placeholder={usualTitle(id) || "Heading"}
              value={usualTitle(id) ? title || usualTitle(id) : cv.extras.find((extra) => extra.id === id)?.title}
              onChange={(event) => rename(id, event.target.value)}
            />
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

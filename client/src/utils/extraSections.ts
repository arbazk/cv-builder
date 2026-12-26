import { extraSchema, newId, sectionsOf, type Cv, type Extra, type ExtraItem, type ExtraKind } from "shared";
import { linesOf } from "./outline";

// The ready-made sections someone can add, for every kind of work. To add one, list it here.

type Labels = Partial<Record<Exclude<keyof ExtraItem, "id">, string>>;

export type SectionType = {
  id: string;
  title: string;
  kind: ExtraKind;
  // What the boxes are called, where the usual names do not fit.
  labels?: Labels;
  // Labels to fill in. One without a value is not shown on the CV.
  facts?: string[];
  // Employers look for these first, so they start right below the summary.
  top?: boolean;
  // Left out of share links.
  private?: boolean;
};

export const sectionGroups: { name: string; types: SectionType[] }[] = [
  {
    name: "For any job",
    types: [
      { id: "languages", title: "Languages", kind: "tags", labels: { title: "Language", detail: "Level, such as Fluent" } },
      {
        id: "certificates",
        title: "Certificates",
        kind: "entries",
        labels: { title: "Certificate", detail: "Issued by", years: "Year, or valid until" },
      },
      { id: "courses", title: "Courses and training", kind: "entries", labels: { title: "Course", detail: "Given by" } },
      { id: "awards", title: "Awards", kind: "entries", labels: { title: "Award", detail: "Given by" } },
      {
        id: "volunteering",
        title: "Volunteering",
        kind: "entries",
        labels: { title: "What you do or did", detail: "Organisation" },
      },
      { id: "interests", title: "Interests", kind: "tags", labels: { title: "Interest", detail: "More about it" } },
      {
        id: "personal",
        title: "Personal details",
        kind: "facts",
        private: true,
        facts: ["Date of birth", "Nationality", "Visa or work permit", "Marital status"],
      },
      {
        id: "references",
        title: "References",
        kind: "entries",
        private: true,
        labels: { title: "Name", detail: "Job and company", years: "How they know you", description: "Phone or email" },
      },
      { id: "declaration", title: "Declaration", kind: "points" },
    ],
  },
  {
    name: "Trades, driving and site work",
    types: [
      {
        id: "licences",
        title: "Licences and tickets",
        kind: "entries",
        top: true,
        labels: { title: "Licence or ticket", detail: "Class, number or issued by", years: "Valid until" },
      },
      {
        id: "safety",
        title: "Safety training",
        kind: "entries",
        top: true,
        labels: { title: "Training, such as Working at height", detail: "Given by", years: "Year, or valid until" },
      },
      {
        id: "machines",
        title: "Machines and tools",
        kind: "tags",
        labels: { title: "Machine or tool", detail: "Experience, such as 5 years" },
      },
      {
        id: "sites",
        title: "Sites and projects",
        kind: "entries",
        labels: { title: "Site or project", detail: "Your work and the contractor" },
      },
      {
        id: "availability",
        title: "Availability",
        kind: "facts",
        facts: ["Can start", "Shifts", "Overtime and weekends", "Own transport", "Willing to travel"],
      },
      { id: "apprenticeship", title: "Apprenticeship", kind: "entries", labels: { title: "Trade", detail: "Employer and college" } },
    ],
  },
  {
    name: "Leading people and companies",
    types: [
      { id: "achievements", title: "Key achievements", kind: "points", top: true },
      { id: "competencies", title: "Core competencies", kind: "tags", top: true, labels: { title: "Competency", detail: "More about it" } },
      {
        id: "scope",
        title: "Scope of responsibility",
        kind: "facts",
        top: true,
        facts: ["Team", "Budget", "Reports to", "Regions"],
      },
      {
        id: "board",
        title: "Board and advisory roles",
        kind: "entries",
        labels: { title: "Role, such as Advisor", detail: "Organisation" },
      },
      { id: "technology", title: "Technology", kind: "facts", facts: ["Cloud", "Data", "Languages", "Security"] },
      { id: "patents", title: "Patents", kind: "entries", labels: { title: "Patent", detail: "Number and office" } },
      { id: "talks", title: "Talks", kind: "entries", labels: { title: "Talk", detail: "Event and place" } },
      { id: "press", title: "In the press", kind: "entries", labels: { title: "Article or interview", detail: "Published in" } },
      { id: "ventures", title: "Companies founded", kind: "entries", labels: { title: "Company", detail: "Your role and what became of it" } },
    ],
  },
  {
    name: "Study, health, research and creative work",
    types: [
      { id: "internships", title: "Internships", kind: "entries", labels: { title: "Role", detail: "Company" } },
      { id: "coursework", title: "Relevant modules", kind: "tags", labels: { title: "Module", detail: "Grade" } },
      { id: "activities", title: "Clubs and activities", kind: "entries", labels: { title: "Role", detail: "Club or team" } },
      {
        id: "registrations",
        title: "Professional registration",
        kind: "entries",
        top: true,
        labels: { title: "Registration", detail: "Body and number", years: "Valid until" },
      },
      { id: "placements", title: "Clinical placements", kind: "entries", labels: { title: "Ward or area", detail: "Hospital" } },
      { id: "memberships", title: "Memberships", kind: "entries", labels: { title: "Organisation", detail: "Kind of member" } },
      { id: "publications", title: "Publications", kind: "entries", labels: { title: "Title", detail: "Authors and journal" } },
      { id: "research", title: "Research", kind: "entries", labels: { title: "Subject", detail: "Institution" } },
      { id: "teaching", title: "Teaching", kind: "entries", labels: { title: "Subject", detail: "School and age group" } },
      { id: "exhibitions", title: "Exhibitions and shows", kind: "entries", labels: { title: "Work or show", detail: "Place" } },
      { id: "service", title: "Military service", kind: "entries", labels: { title: "Rank and role", detail: "Unit" } },
    ],
  },
];

export const blankSection: SectionType = { id: "own", title: "", kind: "points" };

const types = [...sectionGroups.flatMap((group) => group.types), blankSection];
export const findSection = (id: string) => types.find((type) => type.id === id);

// The id of an added section starts with the id of its type, such as "licences-x3k9".
export const typeOf = (extra: Pick<Extra, "id">) => findSection(extra.id.split("-")[0]);

export const kindNames: Record<ExtraKind, string> = {
  points: "Lines of text",
  entries: "Entries with dates",
  tags: "Short tags",
  facts: "Label and value",
};

const usualLabels: Record<Exclude<ExtraKind, "points">, Labels> = {
  entries: {
    title: "Title",
    detail: "Where, or from whom",
    years: "Year or dates",
    description: "Details, one point per line",
  },
  tags: { title: "Name", detail: "Level or note" },
  facts: { title: "Label", detail: "Value" },
};

// The boxes of one entry in a section.
export function boxesOf(extra: Extra) {
  if (extra.kind === "points") return [];
  const labels = usualLabels[extra.kind];
  const type = typeOf(extra);
  const own = type?.kind === extra.kind ? type.labels : undefined;
  return (Object.keys(labels) as (keyof Labels)[]).map((key) => ({
    key,
    label: own?.[key] || labels[key]!,
    multiline: key === "description",
  }));
}

const blankItem = (title = ""): ExtraItem => ({ id: newId(), title, detail: "", years: "", description: "" });

// What changes in the CV when a section is added.
export function addSection(cv: Pick<Cv, "sections" | "extras">, type: SectionType): Pick<Cv, "sections" | "extras"> {
  const extra: Extra = extraSchema.parse({
    id: `${type.id}-${newId()}`,
    title: type.title,
    kind: type.kind,
    private: type.private,
    items: type.facts?.map(blankItem) || (type.kind === "points" ? [] : [blankItem()]),
  });
  const extras = [...cv.extras, extra];
  const sections = sectionsOf({ sections: cv.sections, extras });
  if (type.top) {
    const added = sections.splice(
      sections.findIndex(({ id }) => id === extra.id),
      1
    );
    sections.splice(sections.findIndex(({ id }) => id === "summary") + 1, 0, ...added);
  }
  return { extras, sections };
}

// The same section shown in another way. What was typed moves along.
export function asKind(extra: Extra, kind: ExtraKind): Extra {
  if (kind === extra.kind) return extra;
  if (kind === "points") {
    const lines = extra.items.flatMap(({ title, detail, years, description }) => [
      [title, detail, years].filter(Boolean).join(", "),
      ...linesOf(description),
    ]);
    return { ...extra, kind, text: lines.filter(Boolean).join("\n"), items: [] };
  }
  if (extra.kind !== "points") return { ...extra, kind };
  const items = linesOf(extra.text).map((line) => {
    const [, label, value] = (kind === "facts" && line.match(/^([^:]+):\s*(.+)$/)) || [];
    return label ? { ...blankItem(label), detail: value } : blankItem(line);
  });
  return { ...extra, kind, text: "", items: items.length ? items : [blankItem()] };
}

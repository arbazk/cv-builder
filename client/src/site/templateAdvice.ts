import type { TemplateId } from "shared";

type Advice = { intro: string; goodFor: string; thinkAgain: string };

// What each design is good for. Shown on its own page.
const templateAdvice: Record<TemplateId, Advice> = {
  classic: {
    intro: "One column, a centred name and thin lines. It looks the way most employers expect a CV to look.",
    goodFor: "Law, finance, teaching, public service, and any job where you are not sure what the employer likes.",
    thinkAgain: "You apply for design work, where the CV itself is seen as a sample of your taste.",
  },
  banner: {
    intro: "Shaded headings split the page into clear blocks, so a reader finds each part of your CV at once.",
    goodFor: "CVs with many short sections, such as certificates, awards and volunteering.",
    thinkAgain: "You only have two or three sections. The headings would take over.",
  },
  sidebar: {
    intro: "A dark column on the left holds your contact details and skills. Your work history gets the wide side.",
    goodFor: "Developers, analysts and technicians with a long list of skills that a reader will want to scan.",
    thinkAgain: "You upload the CV to an old hiring system. Two columns can confuse those, so use Compact there.",
  },
  modern: {
    intro: "A band of colour carries your name and contact details. Below it, everything is calm and in one column.",
    goodFor: "Marketing, sales, product and start-ups, or when you want a CV that is easy to find again in a pile.",
    thinkAgain: "The CV will be printed on a printer that is low on ink. Use Classic for that copy.",
  },
  split: {
    intro: "Your experience comes first on the left, with a light column for skills and contact details on the right.",
    goodFor: "People whose work history is the strongest part of the CV, but who still want two columns.",
    thinkAgain: "You have very few skills to list. The right column would look empty.",
  },
  executive: {
    intro: "A large, light name, wide margins and one strong line. With the Noto Serif font it reads like a letter.",
    goodFor: "Managers, consultants, academics and others with ten or more years of experience.",
    thinkAgain: "Your CV is already long. The wide margins take room, and another design may save you a page.",
  },
  ledger: {
    intro: "Headings stand in the margin and the text runs beside them, so the eye can jump down the left side.",
    goodFor: "Careers in research, engineering or administration, with clearly separate parts to look up.",
    thinkAgain: "Your own sections have long names. The margin is narrow, and long headings wrap there.",
  },
  compact: {
    intro: "One column, small headings and little space between lines. More of your career fits on each page.",
    goodFor: "Online application forms and hiring software, and long careers that have to fit on two pages.",
    thinkAgain: "Your CV fills less than half a page. A design with more space will look more complete.",
  },
};

export default templateAdvice;

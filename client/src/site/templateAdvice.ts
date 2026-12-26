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
  portrait: {
    intro: "A large photo fills the top of a dark column, with your contact details and skills below it.",
    goodFor: "Hospitality, sales, aviation and client-facing jobs, in countries where a photo is expected.",
    thinkAgain: "You have no good portrait at hand. A blurred or cropped holiday photo does more harm at this size.",
  },
  boardroom: {
    intro: "A dark header with your name in large letters, and your photo set right up to the edge of the page.",
    goodFor: "Directors, consultants and senior managers who want a confident first page.",
    thinkAgain: "The employer asks for a plain CV. The header is the point of this design.",
  },
  profile: {
    intro: "Your photo in a white frame on a band of colour. Skills and education get a narrow column of their own.",
    goodFor: "Project managers, analysts and engineers with experience and skills to show side by side.",
    thinkAgain: "You upload the CV to an old hiring system. Two columns can confuse those, so use Compact there.",
  },
  timeline: {
    intro: "Your years run down the left side of a line, so a reader sees at a glance how your career grew.",
    goodFor: "Careers that grew step by step, or a change of direction you want to show openly.",
    thinkAgain: "You have gaps you would rather explain in person. A timeline makes them easy to spot.",
  },
  studio: {
    intro: "A soft grey header with a rounded photo, headings on small blocks of colour, and skills as tags.",
    goodFor: "Designers, marketers and product people who want something friendly that still reads quickly.",
    thinkAgain: "You apply in law or banking. Heritage is closer to what they expect.",
  },
  heritage: {
    intro: "Everything is centred under a framed portrait and a double line. With Noto Serif it looks like print.",
    goodFor: "Law, academia, diplomacy, banking and other fields where a formal CV is the norm.",
    thinkAgain: "You apply to a young company. Studio or Modern will feel closer to them.",
  },
};

export default templateAdvice;

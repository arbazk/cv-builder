import type { ReactNode } from "react";
import templates from "../templates";
import { ExampleDetail, Examples } from "./JobExamples";
import { GuidePage, Guides } from "./Guides";
import Home from "./Home";
import Pricing from "./Pricing";
import { TemplateDetail, Templates } from "./Templates";
import examples from "./examples";
import guides from "./guideTexts";
import { homeQuestions, pricingQuestions, type Question } from "./questions";
import templateAdvice from "./templateAdvice";

export type Page = {
  path: string;
  title: string;
  description: string;
  content: ReactNode;
  // Facts for search engines, in the words of schema.org. The server fills in __SITE_URL__.
  data?: object[];
};

const questionData = (list: Question[]) => ({
  "@type": "FAQPage",
  mainEntity: list.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

// Every public page. App.tsx makes a route for each, the build makes an HTML file for each
// (scripts/prerender.js), and the server lists them in the sitemap.
const pages: Page[] = [
  {
    path: "/",
    title: "Free CV Builder with Live Preview | CV Builder",
    description:
      `Write your CV and see the finished page as you type. ${templates.length} designs with or without a photo, a CV check, and a PDF that hiring software can read.`,
    content: <Home />,
    data: [
      {
        "@type": "WebApplication",
        name: "CV Builder",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        url: "__SITE_URL__/",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      questionData(homeQuestions),
    ],
  },
  {
    path: "/templates",
    title: `${templates.length} CV Templates With or Without Photo | CV Builder`,
    description:
      `Compare ${templates.length} professional CV templates, all with a place for a photo, and switch between them without writing anything again.`,
    content: <Templates />,
  },
  ...templates.map((template) => ({
    path: `/templates/${template.id}`,
    title: `${template.name} CV Template to Fill In Online | CV Builder`,
    description: templateAdvice[template.id].intro,
    content: <TemplateDetail template={template} />,
  })),
  {
    path: "/examples",
    title: "CV Examples by Job, from Labourer to CTO | CV Builder",
    description: `${examples.length} complete CV examples, each with the sections that matter for the job. Open one, replace the text with yours and download a PDF.`,
    content: <Examples />,
  },
  ...examples.map((example) => ({
    path: `/examples/${example.id}`,
    title: `${example.job} CV Example You Can Edit | CV Builder`,
    description: example.intro,
    content: <ExampleDetail example={example} />,
  })),
  {
    path: "/pricing",
    title: "Pricing: Free, or Pay Once for Pro | CV Builder",
    description:
      "Make one CV for free. A Pro pass adds every design, cover letters, Word files and share links for a fixed time. It never renews by itself.",
    content: <Pricing />,
    data: [questionData(pricingQuestions)],
  },
  {
    path: "/guides",
    title: "CV Guides: Practical Writing Advice | CV Builder",
    description:
      "Short guides on how to write a CV, get it through hiring software, and open it with a good summary.",
    content: <Guides />,
  },
  ...guides.map((guide) => ({
    path: `/guides/${guide.slug}`,
    title: `${guide.title} | CV Builder`,
    description: guide.description,
    content: <GuidePage guide={guide} />,
    data: [
      {
        "@type": "Article",
        headline: guide.heading,
        description: guide.description,
        mainEntityOfPage: `__SITE_URL__/guides/${guide.slug}`,
        publisher: { "@type": "Organization", name: "CV Builder" },
      },
    ],
  })),
];

export default pages;

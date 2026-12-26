import type { ReactNode } from "react";
import templates from "../templates";
import { GuidePage, Guides } from "./Guides";
import Home from "./Home";
import Pricing from "./Pricing";
import { TemplateDetail, Templates } from "./Templates";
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
      "Write your CV and see the finished page as you type. Eight designs, a CV check, job match, and a PDF that hiring software can read. Free for one CV.",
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
    title: "CV Templates: 8 Designs to Fill In Online | CV Builder",
    description:
      "Compare eight CV templates, from classic to modern, and switch between them without writing anything again. All give a PDF with real text.",
    content: <Templates />,
  },
  ...templates.map((template) => ({
    path: `/templates/${template.id}`,
    title: `${template.name} CV Template to Fill In Online | CV Builder`,
    description: templateAdvice[template.id].intro,
    content: <TemplateDetail template={template} />,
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

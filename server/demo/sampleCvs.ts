import { sampleCv, type Cv } from "shared";

// The same CV, shortened for one job.
export const jobCv: Cv = {
  ...sampleCv,
  name: "Travel company, front end",
  template: "classic",
  jobAd:
    "Front-end developer. You know React, TypeScript and Redux, test with Jest or Playwright, and have worked with GraphQL, Docker and AWS.",
  summary: "Front-end developer with four years in online travel, mostly on booking pages in React and TypeScript.",
  projects: [],
};

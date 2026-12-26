import { cvSchema, type Cv } from "shared";

// An invented person, so the demo never shows anyone's real details.
export const mainCv: Cv = cvSchema.parse({
  name: "Main CV",
  template: "sidebar",
  email: "maya.demo@example.com",
  firstName: "Maya",
  lastName: "Fernandes",
  phone: "+00 0000 000000",
  website: "https://example.com/maya",
  summary:
    "Front-end developer who enjoys turning rough ideas into clear, fast interfaces. Looking for a product team that ships often and tests what it ships.",
  address: "Sample Street 1, Demo City",
  education: [
    {
      qualification: "B.Sc. Computer Science",
      institution: "Demo University",
      years: "2016 - 2019",
      result: "82%",
    },
  ],
  skills: ["JavaScript", "TypeScript", "React", "Redux", "HTML", "CSS", "Node.js", "Jest", "Git"].map(
    (name) => ({ name })
  ),
  experience: [
    {
      role: "Front-end developer",
      company: "Sample Travel",
      place: "Demo City",
      years: "2021 - now",
      description:
        "Build the booking pages in React and TypeScript.\nMoved form state to Redux and covered it with Jest tests.",
    },
    {
      role: "Junior web developer",
      company: "Example Studio",
      place: "Remote",
      years: "2019 - 2021",
      description: "Built marketing sites and a small Node.js API for contact forms.",
    },
  ],
  extras: [{ id: "languages", title: "Languages", text: "English, fluent\nPortuguese, native" }],
  projects: [
    {
      title: "Recipe planner",
      years: "2022",
      description: "Plans a week of meals and turns it into one shopping list.",
    },
  ],
});

// The same CV, shortened for one job.
export const jobCv: Cv = {
  ...mainCv,
  name: "Travel company, front end",
  template: "classic",
  jobAd:
    "Front-end developer. You know React, TypeScript and Redux, test with Jest or Playwright, and have worked with GraphQL, Docker and AWS.",
  summary: "Front-end developer with four years in online travel, mostly on booking pages in React and TypeScript.",
  projects: [],
};

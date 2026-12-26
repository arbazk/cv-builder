// The guides. Each one becomes a page at /guides/<slug> and an entry in the sitemap.
export type Guide = {
  slug: string;
  title: string;
  heading: string;
  description: string;
  intro: string;
  parts: { title: string; text?: string[]; list?: string[]; example?: string }[];
};

const guides: Guide[] = [
  {
    slug: "how-to-write-a-cv",
    title: "How to Write a CV: A Step-by-Step Guide",
    heading: "How to write a CV",
    description: "What to put on a CV, in which order, and how to write about your work so that it says something.",
    intro:
      "A CV has one job: to make someone want to talk to you. That person will probably read it quickly, so put what matters for this job where they look first.",
    parts: [
      {
        title: "Start with the job, not with your past",
        text: [
          "Read the job ad and mark the three or four things it asks for most. Those decide what goes at the top, what gets more detail, and what you can leave out.",
          "Keep one long version with everything in it. For each application, copy it and cut.",
        ],
      },
      {
        title: "Use an order people know",
        list: [
          "Name, the job title you are aiming for, email, phone and city",
          "A summary of two or three sentences",
          "Work experience, newest first",
          "Education, newest first",
          "Skills and languages",
          "Anything else that helps: projects, certifications, volunteering",
        ],
        text: ["If you have little work experience, move education and projects above it."],
      },
      {
        title: "Write results, not duties",
        text: [
          "A list of duties describes the job. A result describes you. Start with a verb, say what you did, and add what changed because of it.",
        ],
        example:
          "Instead of: Responsible for the customer support inbox. Write: Answered about 60 customer emails a day and cut the average reply time from two days to five hours.",
      },
      {
        title: "Keep the length honest",
        text: [
          "One page is enough for the first years of a career. Two pages are normal after that. If you are over, shorten the oldest jobs to one line each.",
        ],
      },
      {
        title: "Check it before you send it",
        list: [
          "Read it aloud once. You will hear what you skipped over.",
          "Open the PDF on your phone and tap the email address and links.",
          "Ask someone to look for ten seconds and tell you what job you do.",
          "Name the file after yourself, not cv-final-2.",
        ],
      },
    ],
  },
  {
    slug: "ats-friendly-cv",
    title: "ATS-Friendly CV: What Hiring Software Can Read",
    heading: "How to make an ATS-friendly CV",
    description: "What applicant tracking systems do with your CV, which layouts cause trouble, and which advice you can ignore.",
    intro:
      "Many companies collect applications in an applicant tracking system, or ATS. It stores your CV and pulls out the text so that recruiters can search it. Your part is to make that text easy to get out.",
    parts: [
      {
        title: "What to do",
        list: [
          "Send a PDF with real text, or a Word file if the form asks for one.",
          "Use headings people expect, such as Experience, Education and Skills.",
          "Write dates the same way everywhere, such as 2021 - 2023.",
          "Use the words from the job ad when they are true for you. If it says project management, do not only write PM.",
          "Put your contact details in the page itself.",
        ],
      },
      {
        title: "What causes trouble",
        list: [
          "A PDF that is a picture. If you cannot select the words with your mouse, software cannot read them either.",
          "Skills shown only as bars, stars or icons.",
          "Text inside images or logos.",
          "Several columns. Many systems cope with them, some older ones mix up the order.",
        ],
      },
      {
        title: "How to test your own CV",
        text: [
          "Open the PDF, select everything, copy it and paste it into a plain text editor. If it comes out in the right order with nothing missing, most software will manage too.",
        ],
      },
      {
        title: "What you can ignore",
        text: [
          "There is no single ATS score. Employers use different systems and set them up differently, so a score from any website is only a guide to common advice.",
          "Do not hide keywords in white text. Recruiters see the plain text, and it looks like cheating.",
        ],
      },
    ],
  },
  {
    slug: "cv-summary-examples",
    title: "CV Summary Examples and How to Write Your Own",
    heading: "CV summary examples",
    description: "A simple pattern for the few lines at the top of a CV, with examples for different careers.",
    intro:
      "The summary is the part most likely to be read in full. Two or three sentences are enough: who you are, the best proof of it, and what you want next.",
    parts: [
      {
        title: "A pattern that works",
        list: [
          "What you do, and for how long",
          "One result or strength that matters for this job, with a number if you have one",
          "What you are looking for, in terms of what you would do for them",
        ],
      },
      {
        title: "Software developer",
        example:
          "Front-end developer with five years of experience in React and TypeScript. Cut page load time by a third on a booking site used every day by travel agents. Looking for a product team that ships often and tests what it ships.",
      },
      {
        title: "Nurse",
        example:
          "Registered nurse with eight years in emergency care, the last three as shift lead for a team of six. Trained twelve new nurses in triage. Looking for a role that combines patient care with teaching.",
      },
      {
        title: "Accountant",
        example:
          "Accountant with six years in retail and wholesale. Moved month-end closing from nine working days to five. Looking to take on the reporting of a growing company.",
      },
      {
        title: "First job",
        example:
          "Business graduate who ran the finances of a student club with 200 members and raised its sponsorship by 40%. Looking for a first role in sales, where talking to people is most of the work.",
      },
      {
        title: "Changing careers",
        example:
          "Teacher moving into user research after ten years of explaining hard things simply. Completed a research course and ran interviews with 15 people for a local charity. Looking for a junior research role.",
      },
      {
        title: "Lines to leave out",
        text: [
          "Hard-working team player with excellent communication skills. Anyone can write it, so it says nothing. Show it instead: name the team, or what you communicated and to whom.",
        ],
      },
    ],
  },
];

export default guides;

// Shown on the pages, and given to search engines as structured data.
export type Question = { question: string; answer: string };

export const homeQuestions: Question[] = [
  {
    question: "Is CV Builder free?",
    answer:
      "Yes, for one CV with three designs, PDF download, the CV check and job match. Pro adds every design and colour, cover letters, Word files, share links and more CVs.",
  },
  {
    question: "Can hiring software read the CV?",
    answer:
      "The PDF contains real text, with your name first, and you can also download a plain text version. The Check tab shows you the text that software gets. No tool can promise how every hiring system will read a file.",
  },
  {
    question: "Should I put a photo on my CV?",
    answer:
      "It depends on the country. A photo is usual in Germany and in the Gulf states, and employers in the UK, the US and Canada mostly prefer a CV without one. Every design works both ways, and adding a photo is free. If the job ad says something about it, follow the ad.",
  },
  {
    question: "Who can see my CV?",
    answer:
      "Only you, unless you create a share link. A shared CV leaves out your phone number, your address, your cover letter, and any section you have hidden or marked to be left out, and you can turn the link off at any time.",
  },
  {
    question: "Can I delete everything?",
    answer: "Yes. Deleting your account removes your account, your CVs and their share links.",
  },
];

export const pricingQuestions: Question[] = [
  {
    question: "Does Pro renew by itself?",
    answer: "No. You pay once for a fixed time. When it ends you are back on the free plan.",
  },
  {
    question: "What happens to my CVs when Pro ends?",
    answer:
      "You keep all of them, with their designs and links. You can still edit and download them. Making new ones, or using more Pro designs, needs Pro again.",
  },
  {
    question: "What if I buy a second pass early?",
    answer: "The new time is added after the time you still have.",
  },
];

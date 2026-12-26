import { accents, cvSchema, emptyCv, sampleCv, type Cv, type Plan } from "shared";
import { findSection } from "../utils/extraSections";

// Complete CVs for very different jobs. Everyone in them is invented. The dashboard offers them as a
// start, and each has a public page.

export type Example = {
  id: string;
  job: string;
  // Other jobs it suits.
  also: string;
  intro: string;
  tips: string[];
  cv: Cv;
};

type Item = [title: string, detail?: string, years?: string, description?: string];

// A section from the list of ready-made ones, with content.
function section(id: string, content: Item[] | string) {
  const { title, kind, private: isPrivate } = findSection(id)!;
  if (typeof content === "string") return { id, title, kind, private: isPrivate, text: content };
  const items = content.map(([title, detail, years, description]) => ({ title, detail, years, description }));
  return { id, title, kind, private: isPrivate, items };
}
const names = (...list: string[]) => list.map((name) => ({ name }));
const order = (...ids: string[]) => ids.map((id) => ({ id }));

const examples: Example[] = [
  {
    id: "labourer",
    job: "Labourer",
    also: "Construction, groundworks, factory and farm work",
    intro:
      "A site manager wants to know three things: which tickets you hold, what you can operate, and when you can start. This CV answers them in its top half.",
    tips: [
      "Tickets come right after the summary, each with the date it runs out.",
      "The points say what was moved, poured or built, and how much of it.",
      "Availability saves a phone call: start date, shifts and transport.",
    ],
    cv: cvSchema.parse({
      name: "Labourer CV",
      template: "sidebar",
      firstName: "Daniel",
      lastName: "Okoro",
      headline: "Construction labourer",
      email: "daniel.demo@example.com",
      phone: "+00 0000 000001",
      address: "Demo City",
      summary:
        "Labourer with seven years on housing and road sites. Used to early starts, heavy work and tight schedules. No lost-time accidents.",
      experience: [
        {
          role: "Construction labourer",
          company: "Sample Homes",
          place: "Demo City",
          years: "2021 - now",
          description:
            "Prepare ground and pour foundations for up to 40 houses a year.\nUnload and move materials for four trades with a telehandler.\nShow new starters the site rules and how to lift safely.",
        },
        {
          role: "General labourer",
          company: "Example Roads",
          place: "Demo County",
          years: "2018 - 2021",
          description:
            "Laid kerbs and drainage on 12 km of new road.\nSet up signs and barriers for night work.\nKept tools and machines clean, fuelled and ready.",
        },
      ],
      skills: names("Concreting", "Groundworks", "Manual handling", "Reading site plans", "Traffic control"),
      education: [{ qualification: "Construction skills, level 2", institution: "Demo College", years: "2018" }],
      extras: [
        section("licences", [
          ["Site safety card", "General labourer", "Valid until 2028"],
          ["Forklift and telehandler licence", "Up to 9 m", "Valid until 2027"],
          ["Driving licence", "Car and van", "Since 2016"],
        ]),
        section("machines", [["Telehandler", "4 years"], ["Mini excavator", "2 years"], ["Plate compactor"], ["Concrete saw"]]),
        section("availability", [
          ["Can start", "In one week"],
          ["Shifts", "Day and night"],
          ["Own transport", "Yes"],
          ["Willing to travel", "Up to 60 km"],
        ]),
      ],
      sections: order("summary", "licences", "experience", "machines", "skills", "availability", "education"),
    }),
  },
  {
    id: "driver",
    job: "Driver",
    also: "Delivery, truck, warehouse and forklift work",
    intro:
      "Licence classes, a clean record and the kind of vehicle decide who gets the call. They are the first thing on this page.",
    tips: [
      "The licence names every class, not just “driving licence”.",
      "Numbers a dispatcher understands: stops a day, kilometres, on-time rate.",
      "Warehouse skills are listed too, because many jobs mix both.",
    ],
    cv: cvSchema.parse({
      name: "Driver CV",
      textSize: "small",
      template: "classic",
      firstName: "Imran",
      lastName: "Shaikh",
      headline: "Delivery and truck driver",
      email: "imran.demo@example.com",
      phone: "+00 0000 000002",
      address: "Demo Town",
      summary:
        "Driver with nine years on city and long-distance routes and no accidents at fault. Careful with goods, paperwork and customers.",
      experience: [
        {
          role: "Truck driver",
          company: "Sample Logistics",
          place: "Demo Town",
          years: "2019 - now",
          description:
            "Drive an 18-tonne truck on routes of up to 450 km.\nDeliver to 25 shops a day, 98% of them on time.\nCheck the vehicle every morning and report faults before they stop it.",
        },
        {
          role: "Delivery driver",
          company: "Example Parcels",
          place: "Demo Town",
          years: "2016 - 2019",
          description: "Delivered up to 140 parcels a day by van.\nTook payments and signatures, and solved problems at the door.",
        },
      ],
      skills: names("Route planning", "Loading and securing goods", "Tachograph", "Stock control", "Customer service"),
      education: [{ qualification: "Secondary school", institution: "Demo School", years: "2014" }],
      extras: [
        section("licences", [
          ["Driving licence", "Car, van and truck over 12 tonnes", "Valid until 2029"],
          ["Professional driver certificate", "Goods transport", "Valid until 2028"],
          ["Forklift licence", "Counterbalance and reach truck", "Valid until 2027"],
        ]),
        section("languages", [["English", "good"], ["Hindi", "native"], ["Arabic", "basic"]]),
        section("availability", [
          ["Can start", "At once"],
          ["Shifts", "Any, nights too"],
          ["Willing to travel", "Yes, several days"],
        ]),
      ],
      sections: order("summary", "licences", "experience", "skills", "languages", "availability", "education"),
    }),
  },
  {
    id: "cleaner",
    job: "Cleaner or housekeeper",
    also: "Hotels, offices, private homes and laundries",
    intro:
      "People let a cleaner into their building when nobody else is there. This short CV shows experience, trust and the hours that suit you.",
    tips: [
      "Rooms or square metres per shift show how fast you work.",
      "Hours come early on the page, because most jobs are early, late or part-time.",
      "One page with few words is enough. Short sentences are fine.",
    ],
    cv: cvSchema.parse({
      name: "Cleaner CV",
      template: "classic",
      firstName: "Maria",
      lastName: "Santos",
      headline: "Hotel and office cleaner",
      email: "maria.demo@example.com",
      phone: "+00 0000 000010",
      address: "Demo City",
      summary: "Careful and punctual cleaner with six years in hotels and offices. Trusted with keys and alarm codes.",
      experience: [
        {
          role: "Room attendant",
          company: "Sample Hotel",
          place: "Demo City",
          years: "2021 - now",
          description: "Clean 16 rooms a day to the hotel's checklist.\nTrain new colleagues in their first week.\nReport damage and lost property.",
        },
        {
          role: "Office cleaner",
          company: "Example Cleaning",
          place: "Demo City",
          years: "2019 - 2021",
          description: "Cleaned three offices every evening, alone and with my own keys.",
        },
      ],
      skills: names("Room cleaning", "Floor machines", "Laundry and ironing", "Safe use of chemicals", "Working alone"),
      extras: [
        section("availability", [
          ["Can start", "At once"],
          ["Shifts", "Mornings and evenings"],
          ["Overtime and weekends", "Saturdays"],
          ["Own transport", "Bicycle"],
        ]),
        section("languages", [["Portuguese", "native"], ["English", "good"]]),
      ],
      sections: order("summary", "availability", "experience", "skills", "languages"),
    }),
  },
  {
    id: "security-guard",
    job: "Security guard",
    also: "Doors, events, reception and night work",
    intro: "The licence and a clean, steady work history matter most. Both can be seen here within a few seconds.",
    tips: [
      "The security licence is above the work history, with its end date.",
      "Each job says what was guarded and how large it was.",
      "First aid is worth a line. Many sites need someone who has it.",
    ],
    cv: cvSchema.parse({
      name: "Security guard CV",
      template: "banner",
      firstName: "Samuel",
      lastName: "Mensah",
      headline: "Licensed security guard",
      email: "samuel.demo@example.com",
      phone: "+00 0000 000011",
      address: "Demo City",
      summary: "Security guard with eight years in shopping centres and offices. Calm with people, exact in reports.",
      experience: [
        {
          role: "Security guard",
          company: "Sample Security",
          place: "Demo City",
          years: "2020 - now",
          description: "Watch a shopping centre with 90 shops and 40 cameras.\nHandle about five incidents a week and write the reports.\nLead the night team of three.",
        },
        {
          role: "Door supervisor",
          company: "Example Events",
          place: "Demo City",
          years: "2017 - 2020",
          description: "Checked bags and tickets at events with up to 5,000 guests.",
        },
      ],
      skills: names("Access control", "Camera systems", "Incident reports", "Calming conflicts", "Fire safety"),
      extras: [
        section("licences", [
          ["Security guard licence", "Demo Licensing Office", "Valid until 2028"],
          ["Driving licence", "Car", "Since 2015"],
        ]),
        section("safety", [["First aid at work", "Demo Red Cross", "Valid until 2027"]]),
        section("languages", [["English", "fluent"], ["French", "good"]]),
      ],
      sections: order("summary", "licences", "experience", "skills", "safety", "languages"),
    }),
  },
  {
    id: "shop-assistant",
    job: "Shop assistant",
    also: "Cashier, waiter, barista, hairdresser and call centre work",
    intro: "Shops look for people who are friendly, reliable and good with money. Every line on this CV shows one of the three.",
    tips: [
      "Say how busy the shop was: customers a day, size of the team.",
      "Name the till or booking system if you know it.",
      "Languages help you to serve more customers, so they are on the page.",
    ],
    cv: cvSchema.parse({
      name: "Shop assistant CV",
      template: "sidebar",
      firstName: "Elif",
      lastName: "Demir",
      headline: "Shop assistant and cashier",
      email: "elif.demo@example.com",
      phone: "+00 0000 000012",
      address: "Demo Town",
      summary: "Shop assistant with five years in clothing and food. Likes busy days, and customers come back and ask for me.",
      experience: [
        {
          role: "Shop assistant",
          company: "Sample Fashion",
          place: "Demo Town",
          years: "2022 - now",
          description: "Advise around 80 customers a day.\nOpen and close the shop, and count the till.\nArrange the window every two weeks.",
        },
        {
          role: "Cashier",
          company: "Example Market",
          place: "Demo Town",
          years: "2020 - 2022",
          description: "Worked one of eight tills with no differences at closing.\nFilled shelves and checked dates.",
        },
      ],
      skills: names("Customer service", "Cash handling", "Card payments", "Stock control", "Window display"),
      education: [{ qualification: "Secondary school", institution: "Demo School", years: "2020" }],
      extras: [
        section("languages", [["Turkish", "native"], ["English", "good"], ["German", "good"]]),
        section("availability", [["Can start", "In two weeks"], ["Overtime and weekends", "Yes"]]),
      ],
    }),
  },
  {
    id: "electrician",
    job: "Electrician",
    also: "Plumbing, welding, carpentry and other skilled trades",
    intro:
      "A skilled trade is proven by papers and by finished work. This CV shows both: qualifications near the top, and a list of projects with their size.",
    tips: [
      "Qualifications use their full names, as the job ad does.",
      "Each project says what was installed and for whom.",
      "The apprenticeship stays on the CV. In a trade it counts for life.",
    ],
    cv: cvSchema.parse({
      name: "Electrician CV",
      template: "ledger",
      firstName: "Tomasz",
      lastName: "Nowak",
      headline: "Qualified electrician",
      email: "tomasz.demo@example.com",
      phone: "+00 0000 000003",
      address: "Demo City",
      summary:
        "Electrician with eleven years in homes, shops and factories. Works from drawings to final test without supervision, and explains things to customers in plain words.",
      experience: [
        {
          role: "Electrician",
          company: "Sample Electric",
          place: "Demo City",
          years: "2018 - now",
          description:
            "Install and test wiring in about 60 homes and shops a year.\nFind and repair faults, usually on the first visit.\nLead two apprentices.",
        },
        {
          role: "Maintenance electrician",
          company: "Example Foods",
          place: "Demo City",
          years: "2014 - 2018",
          description: "Kept three packing lines running.\nCut unplanned stops by a third with a monthly inspection plan.",
        },
      ],
      skills: names("Wiring and installation", "Fault finding", "Inspection and testing", "Three-phase systems", "Solar panels", "EV chargers"),
      extras: [
        section("licences", [
          ["Electrical installation certificate", "Demo Trade Board", "2014"],
          ["Inspection and testing certificate", "Demo Trade Board", "Valid until 2028"],
        ]),
        section("safety", [
          ["Working at height", "Sample Safety", "2024"],
          ["First aid at work", "Demo Red Cross", "Valid until 2027"],
        ]),
        section("sites", [
          ["Office building, 6 floors", "Distribution boards and lighting for Sample Build", "2023"],
          ["Solar roof, 180 panels", "Installation and grid connection", "2022"],
        ]),
        section("apprenticeship", [["Electrician", "Example Electric and Demo College", "2010 - 2014"]]),
      ],
      sections: order("summary", "licences", "experience", "sites", "skills", "safety", "apprenticeship"),
    }),
  },
  {
    id: "chef",
    job: "Chef",
    also: "Kitchen, hotel, restaurant and catering work",
    intro:
      "Kitchens hire fast. This CV shows the size of the kitchen, the station and the food safety papers without making anyone search.",
    tips: [
      "Covers per night tell a head chef more than any adjective.",
      "Food safety training has its own place, with dates.",
      "Cuisines and techniques are tags, so they can be read in seconds.",
    ],
    cv: cvSchema.parse({
      name: "Chef CV",
      textSize: "small",
      template: "studio",
      accent: accents[4],
      firstName: "Lucia",
      lastName: "Romano",
      headline: "Sous chef",
      email: "lucia.demo@example.com",
      phone: "+00 0000 000004",
      address: "Demo Bay",
      summary:
        "Sous chef with ten years in hotel and restaurant kitchens. Runs a calm service, trains young cooks and keeps food cost under control.",
      experience: [
        {
          role: "Sous chef",
          company: "Sample Grand Hotel",
          place: "Demo Bay",
          years: "2020 - now",
          description:
            "Run the pass for 180 covers a night with a team of nine.\nBrought food cost down from 34% to 29% by planning menus around the season.\nTrained four cooks who now lead their own stations.",
        },
        {
          role: "Chef de partie, fish",
          company: "Example Bistro",
          place: "Demo Bay",
          years: "2015 - 2020",
          description: "Ran the fish station for 90 covers.\nWrote the weekly specials and ordered from local boats.",
        },
      ],
      skills: names("Italian cuisine", "Seafood", "Menu planning", "Food cost", "Stock control", "Pastry", "Team training"),
      education: [{ qualification: "Diploma in professional cookery", institution: "Demo Culinary School", years: "2015" }],
      extras: [
        section("certificates", [
          ["Food hygiene, level 3", "Demo Food Board", "Valid until 2028"],
          ["Allergen awareness", "Demo Food Board", "2024"],
        ]),
        section("awards", [["Young chef of the year, finalist", "Demo Bay Food Festival", "2019"]]),
        section("languages", [["Italian", "native"], ["English", "fluent"], ["Spanish", "good"]]),
      ],
      sections: order("summary", "experience", "skills", "certificates", "education", "awards", "languages"),
    }),
  },
  {
    id: "nurse",
    job: "Nurse",
    also: "Care, midwifery, pharmacy and other health work",
    intro:
      "Registration comes first, because without it nothing else matters. After that come the wards, the number of patients and the skills used every day.",
    tips: [
      "The registration has the body, the number and the end date.",
      "Each post names the ward and how many patients.",
      "Training that expires, such as life support, shows its date.",
    ],
    cv: cvSchema.parse({
      name: "Nurse CV",
      template: "profile",
      accent: accents[2],
      firstName: "Grace",
      lastName: "Mendoza",
      headline: "Registered nurse, intensive care",
      email: "grace.demo@example.com",
      phone: "+00 0000 000005",
      address: "Demo City",
      summary:
        "Registered nurse with eight years in intensive and emergency care. Clear under pressure, and patient with families.",
      experience: [
        {
          role: "Intensive care nurse",
          company: "Sample General Hospital",
          place: "Demo City",
          years: "2020 - now",
          description:
            "Care for one or two ventilated patients per shift on a unit with 16 beds.\nLead the shift as nurse in charge twice a week.\nHelped to cut line infections by 40% with a new checklist.",
        },
        {
          role: "Emergency nurse",
          company: "Example City Hospital",
          place: "Demo City",
          years: "2017 - 2020",
          description: "Assessed up to 45 patients per shift.\nMentored six nursing students.",
        },
      ],
      skills: names("Triage", "Ventilator care", "Medication administration", "Patient records", "Wound care", "Mentoring"),
      education: [{ qualification: "B.Sc. Nursing", institution: "Demo University", years: "2013 - 2017" }],
      extras: [
        section("registrations", [["Registered nurse", "Demo Nursing Council, no. 000000", "Valid until 2028"]]),
        section("courses", [
          ["Advanced life support", "Demo Resuscitation Council", "Valid until 2027"],
          ["Intensive care course", "Demo University", "2021"],
        ]),
        section("languages", [["English", "fluent"], ["Filipino", "native"]]),
      ],
      sections: order("summary", "registrations", "experience", "courses", "skills", "languages", "education"),
    }),
  },
  {
    id: "teacher",
    job: "Teacher",
    also: "Nursery, school, tutoring and training",
    intro: "Subjects, age groups and results come first. After that, what you give to the school beyond your lessons.",
    tips: [
      "Each post names the age group and the number of pupils.",
      "The teaching qualification is easy to find, with the subjects.",
      "Clubs and trips show that you are part of the school.",
    ],
    cv: cvSchema.parse({
      name: "Teacher CV",
      textSize: "small",
      template: "heritage",
      firstName: "Peter",
      lastName: "Kamau",
      headline: "Mathematics and physics teacher",
      email: "peter.demo@example.com",
      phone: "+00 0000 000013",
      address: "Demo City",
      summary: "Teacher with nine years in secondary schools. Explains hard things in small steps and expects a lot, kindly.",
      experience: [
        {
          role: "Teacher of mathematics and physics",
          company: "Sample Secondary School",
          place: "Demo City",
          years: "2019 - now",
          description: "Teach six classes of up to 30 pupils aged 12 to 18.\nRaised the pass rate in final exams from 71% to 88% in three years.\nGuide two new teachers through their first year.",
        },
        {
          role: "Mathematics teacher",
          company: "Example College",
          place: "Demo City",
          years: "2016 - 2019",
          description: "Taught pupils aged 11 to 15.\nWrote a set of practice sheets that the whole department uses.",
        },
      ],
      skills: names("Lesson planning", "Classroom management", "Online teaching", "Exam preparation", "Work with parents"),
      education: [
        { qualification: "Postgraduate teaching certificate", institution: "Demo University", years: "2015 - 2016" },
        { qualification: "B.Sc. Mathematics", institution: "Demo University", years: "2011 - 2015" },
      ],
      extras: [
        section("registrations", [["Registered teacher", "Demo Teaching Council, no. 000000", "Valid until 2028"]]),
        section("activities", [["Leader", "School robotics club", "2020 - now"]]),
        section("languages", [["English", "fluent"], ["Swahili", "native"]]),
      ],
      sections: order("summary", "registrations", "experience", "education", "skills", "activities", "languages"),
    }),
  },
  {
    id: "office-assistant",
    job: "Office assistant",
    also: "Administration, reception, data entry and accounting",
    intro: "Offices look for someone who keeps things in order. A clean page with programs, tasks and results is the first proof.",
    tips: [
      "Programs are named one by one, because ads ask for them by name.",
      "Tasks have an amount: calls, invoices, appointments.",
      "Courses show that you keep learning, also after a break from work.",
    ],
    cv: cvSchema.parse({
      name: "Office assistant CV",
      template: "split",
      accent: accents[1],
      firstName: "Nadia",
      lastName: "Petrova",
      headline: "Office assistant",
      email: "nadia.demo@example.com",
      phone: "+00 0000 000014",
      address: "Demo City",
      summary: "Office assistant with seven years in small companies. Keeps calendars, invoices and people on time.",
      experience: [
        {
          role: "Office assistant",
          company: "Sample Insurance",
          place: "Demo City",
          years: "2021 - now",
          description: "Plan the calendars of four managers.\nCheck and enter about 200 invoices a month.\nMoved the paper files of ten years to a shared drive.",
        },
        {
          role: "Receptionist",
          company: "Example Clinic",
          place: "Demo City",
          years: "2017 - 2020",
          description: "Answered up to 70 calls a day and booked appointments for five doctors.",
        },
      ],
      skills: names("Excel", "Microsoft Office", "Bookkeeping", "Data entry", "Appointments", "Customer service"),
      education: [{ qualification: "Diploma in office administration", institution: "Demo College", years: "2017" }],
      extras: [
        section("courses", [["Bookkeeping for small companies", "Demo Evening School", "2021"]]),
        section("languages", [["Bulgarian", "native"], ["English", "fluent"]]),
      ],
      sections: order("summary", "experience", "skills", "courses", "education", "languages"),
    }),
  },
  {
    id: "student",
    job: "Student or first job",
    also: "School leavers, graduates, internships and part-time work",
    intro:
      "Little paid work is no problem if the page shows what you have done instead: projects, clubs, a summer job, and what you study.",
    tips: [
      "Education comes before experience, as long as it is the stronger part.",
      "A summer job counts. It shows that someone could rely on you.",
      "Clubs and volunteering have results too, so they get points like a job.",
    ],
    cv: cvSchema.parse({
      name: "First CV",
      template: "sidebar",
      firstName: "Aisha",
      lastName: "Khan",
      headline: "Business student",
      email: "aisha.demo@example.com",
      phone: "+00 0000 000006",
      address: "Demo City",
      summary:
        "Second-year business student who likes numbers and people. Looking for a summer internship in marketing or sales.",
      education: [
        { qualification: "B.A. Business, second year", institution: "Demo University", years: "2024 - now", result: "Average 78%" },
        { qualification: "Secondary school", institution: "Demo High School", years: "2017 - 2024", result: "85%" },
      ],
      experience: [
        {
          role: "Shop assistant, summer job",
          company: "Sample Sports",
          place: "Demo City",
          years: "2025",
          description: "Advised customers and worked the till on the busiest days.\nSold the most running shoes of the team in August.",
        },
      ],
      projects: [
        {
          title: "Survey of student spending",
          years: "2025",
          description: "Asked 210 students, analysed the answers in Excel and presented the result to the faculty.",
        },
      ],
      skills: names("Excel", "Presentations", "Canva", "Social media", "Customer service"),
      extras: [
        section("activities", [["Treasurer", "University debating club", "2025 - now", "Look after a budget of 3,000 a year for 60 members."]]),
        section("volunteering", [["Reading mentor", "Demo City Library", "2023 - now"]]),
        section("languages", [["English", "fluent"], ["Urdu", "native"], ["French", "basic"]]),
        section("interests", [["Debating"], ["Running"], ["Photography"]]),
      ],
      sections: order("summary", "education", "experience", "projects", "activities", "volunteering", "skills", "languages", "interests"),
    }),
  },
  {
    id: "developer",
    job: "Software developer",
    also: "Web, mobile, data and IT work",
    intro:
      "Technologies are easy to find for people and for software, and every job says what was built, not only what it was built with.",
    tips: [
      "Skills use the usual names, such as TypeScript, because software searches for them.",
      "One project of your own says more than a long list of tools.",
      "The link to your work is in the header.",
    ],
    cv: cvSchema.parse({ ...sampleCv, name: "Developer CV", template: "modern", accent: accents[1] }),
  },
  {
    id: "accountant",
    job: "Accountant",
    also: "Finance, audit, banking, tax and legal work",
    intro: "Exact figures, known systems and the right certificate. The design stays quiet, as this field expects.",
    tips: [
      "The size of the books says more than a job title.",
      "Accounting systems and rules, such as SAP and IFRS, are named.",
      "The professional certificate has its own section.",
    ],
    cv: cvSchema.parse({
      name: "Accountant CV",
      template: "compact",
      firstName: "Wei",
      lastName: "Chen",
      headline: "Senior accountant",
      email: "wei.demo@example.com",
      phone: "+00 0000 000015",
      linkedin: "https://example.com/wei",
      address: "Demo City",
      summary: "Accountant with nine years in trade and manufacturing. Closes on time, and explains the figures to people who are not accountants.",
      experience: [
        {
          role: "Senior accountant",
          company: "Sample Manufacturing",
          place: "Demo City",
          years: "2020 - now",
          description: "Close the books of three companies with a turnover of 45 million.\nCut the monthly close from nine days to four.\nPrepare the yearly audit, two years in a row without corrections.",
        },
        {
          role: "Accountant",
          company: "Example Trading",
          place: "Demo City",
          years: "2016 - 2020",
          description: "Handled payables, receivables and payroll for 120 employees.\nMoved the ledger to SAP together with the IT team.",
        },
      ],
      skills: names("Month-end close", "IFRS", "SAP", "Excel", "Payroll", "Budgeting", "Audit preparation"),
      education: [{ qualification: "B.A. Accounting and Finance", institution: "Demo University", years: "2012 - 2016" }],
      extras: [
        section("certificates", [["Certified accountant", "Demo Institute of Accountants", "2019"]]),
        section("languages", [["Mandarin", "native"], ["English", "fluent"]]),
      ],
      sections: order("summary", "experience", "certificates", "skills", "education", "languages"),
    }),
  },
  {
    id: "sales-manager",
    job: "Sales manager",
    also: "Marketing, retail, account and customer management",
    intro:
      "Sales is measured, so this CV is too. The best results come before the career, and every job has a number in it.",
    tips: [
      "Three or four achievements at the top, each with a figure.",
      "Team size and region show the level of the job.",
      "The header is confident. In sales that is part of the message.",
    ],
    cv: cvSchema.parse({
      name: "Sales manager CV",
      template: "boardroom",
      firstName: "Omar",
      lastName: "Haddad",
      headline: "Regional sales manager",
      email: "omar.demo@example.com",
      phone: "+00 0000 000007",
      linkedin: "https://example.com/omar",
      address: "Demo City",
      summary:
        "Sales manager with twelve years in consumer goods across four countries. Builds teams that keep their customers and beat their targets.",
      experience: [
        {
          role: "Regional sales manager",
          company: "Sample Foods",
          place: "Demo City",
          years: "2019 - now",
          description:
            "Lead 14 people in four countries.\nMoved planning and forecasts into Salesforce, which cut reporting time by half.\nNegotiate the yearly contracts with the ten largest retailers.",
        },
        {
          role: "Key account manager",
          company: "Example Drinks",
          place: "Demo City",
          years: "2014 - 2019",
          description: "Managed five national retail chains.\nLaunched two brands that are still on the shelves.",
        },
      ],
      skills: names("Negotiation", "Key accounts", "Salesforce", "Forecasting", "Budgeting", "Trade marketing", "Coaching"),
      education: [{ qualification: "B.A. Marketing", institution: "Demo University", years: "2010 - 2014" }],
      extras: [
        section(
          "achievements",
          "Grew regional sales from 11 to 19 million in four years.\nBeat the yearly target five years in a row.\nWon back two lost retail chains worth 2.4 million a year."
        ),
        section("languages", [["Arabic", "native"], ["English", "fluent"], ["French", "good"]]),
      ],
      sections: order("summary", "achievements", "experience", "skills", "education", "languages"),
    }),
  },
  {
    id: "project-manager",
    job: "Project manager",
    also: "Operations, office, engineering and administration",
    intro:
      "Scope, deadline and budget are the language of project managers, so each project on this CV has all three.",
    tips: [
      "Certificates such as PMP or PRINCE2 are easy to spot, because ads often require them.",
      "The largest projects have their own section, with budget and result.",
      "The years run down the side, which suits a career that grew step by step.",
    ],
    cv: cvSchema.parse({
      name: "Project manager CV",
      textSize: "small",
      template: "timeline",
      accent: accents[3],
      firstName: "Priya",
      lastName: "Raman",
      headline: "Senior project manager",
      email: "priya.demo@example.com",
      phone: "+00 0000 000008",
      linkedin: "https://example.com/priya",
      address: "Demo City",
      summary:
        "Project manager with ten years in building and software projects of up to 8 million. Known for plans that people can follow and for bad news that comes early.",
      experience: [
        {
          role: "Senior project manager",
          company: "Sample Engineering",
          place: "Demo City",
          years: "2020 - now",
          description:
            "Run three to five projects at a time with teams of up to 35 people.\nDelivered 11 of 12 projects on time and within budget.\nIntroduced a monthly risk review that all departments now use.",
        },
        {
          role: "Project manager",
          company: "Example Systems",
          place: "Demo City",
          years: "2016 - 2020",
          description: "Moved 1,200 users to a new ordering system in one weekend.\nManaged suppliers in three countries.",
        },
      ],
      projects: [
        {
          title: "Distribution centre, 8 million",
          years: "2022 - 2024",
          description: "Planned and handed over a building of 14,000 square metres three weeks early.",
        },
      ],
      skills: names("Project management", "Risk management", "Budgeting", "Stakeholder management", "Microsoft Project", "Agile"),
      education: [{ qualification: "B.Eng. Civil Engineering", institution: "Demo University", years: "2012 - 2016" }],
      extras: [
        section("certificates", [
          ["Project Management Professional (PMP)", "PMI", "Valid until 2028"],
          ["PRINCE2 Practitioner", "PeopleCert", "2019"],
        ]),
        section("languages", [["English", "fluent"], ["Tamil", "native"], ["German", "good"]]),
      ],
      sections: order("summary", "experience", "projects", "certificates", "skills", "education", "languages"),
    }),
  },
  {
    id: "cto",
    job: "CTO",
    also: "Directors, vice presidents, founders and other executives",
    intro:
      "A board reads for scope and results. This CV opens with the size of the team and the budget, then shows what changed for the company, and keeps the technology short.",
    tips: [
      "Scope comes first: people, budget, and who you report to.",
      "Each point is a business result, such as revenue, cost, risk or speed.",
      "Board roles, patents and talks have their own short sections. Two pages are fine at this level.",
    ],
    cv: cvSchema.parse({
      name: "CTO CV",
      template: "executive",
      firstName: "Helena",
      lastName: "Lindqvist",
      headline: "Chief Technology Officer",
      email: "helena.demo@example.com",
      phone: "+00 0000 000009",
      linkedin: "https://example.com/helena",
      address: "Demo City",
      summary:
        "Technology executive with 18 years in payments and logistics. Took two companies from one product to a platform, and one of them through its sale. Builds teams that ship without needing her in the room.",
      experience: [
        {
          role: "Chief Technology Officer",
          company: "Sample Payments",
          place: "Demo City",
          years: "2019 - now",
          description:
            "Rebuilt the core as a platform that now carries 60% of revenue through partners.\nCut the cost per transaction by 45% while volume grew five times.\nTook the company through ISO 27001 and SOC 2 with no major findings.\nGrew engineering from 35 to 160 people and kept yearly attrition under 8%.",
        },
        {
          role: "Vice President of Engineering",
          company: "Example Logistics",
          place: "Demo City",
          years: "2013 - 2019",
          description:
            "Led the technical side of the sale of the company, from due diligence to integration.\nMoved 40 services to the cloud without a planned outage.\nCut the time from idea to release from six weeks to two days.",
        },
        {
          role: "Lead engineer",
          company: "Demo Software",
          place: "Demo City",
          years: "2008 - 2013",
          description: "Designed the routing engine that became the company's main product.",
        },
      ],
      education: [{ qualification: "M.Sc. Computer Science", institution: "Demo Institute of Technology", years: "2003 - 2008" }],
      extras: [
        section("scope", [
          ["Team", "160 people in 4 countries"],
          ["Budget", "28 million a year"],
          ["Reports to", "CEO and board"],
          ["Volume", "90 million payments a month"],
        ]),
        section("competencies", [
          ["Technology strategy"],
          ["Platform architecture"],
          ["Mergers and due diligence"],
          ["Security and compliance"],
          ["Building leadership teams"],
          ["Vendor management"],
        ]),
        section("board", [
          ["Non-executive director", "Example Health", "2022 - now"],
          ["Technical advisor", "Demo Startup Fund", "2020 - now"],
        ]),
        section("patents", [["Routing of payments under changing limits", "Demo Patent Office, no. 0000000", "2021"]]),
        section("talks", [["Platforms without the big rewrite", "Sample Tech Summit", "2024"]]),
        section("languages", [["Swedish", "native"], ["English", "fluent"], ["German", "good"]]),
      ],
      sections: order("summary", "scope", "competencies", "experience", "board", "patents", "talks", "education", "languages"),
    }),
  },
];

// An example as a new CV for someone on this plan. Only the content of it is a must, so whatever
// their plan does not have goes back to the usual look.
export const startFrom = ({ cv }: Example, plan: Plan): Cv => ({
  ...cv,
  template: plan.templates.includes(cv.template) ? cv.template : "classic",
  accent: plan.colours ? cv.accent : accents[0],
  letter: plan.letter ? cv.letter : emptyCv.letter,
});

export default examples;

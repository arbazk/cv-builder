# CV Builder

Write your CV once, see it live in fourteen designs, with or without a photo, then download it, print it or share it with a link. It has a free plan and a paid one, public pages for search engines, and is ready to host. Built with TypeScript, React, Node.js, Express and MongoDB.

![The editor: choosing a design on the left, and the CV on the right](docs/editor.png)

## Try it in one command

You need [Node.js](https://nodejs.org) 20.19 or newer. The demo needs no database and no settings.

```bash
git clone https://github.com/arbazk/cv-builder.git
cd cv-builder
npm start
```

The first start installs the packages and builds the app, which can take a minute or two. Then open http://localhost:3000 and choose **Open the demo account** (username `demo`, password `demo1234`, with Pro). Create an account of your own to see the free plan and the test checkout, which takes no money. The demo keeps its data in memory, so it starts fresh every time.

On Windows, if PowerShell says that running scripts is disabled, use `npm.cmd start`. If port 3000 is taken, use `$env:PORT=3001; npm.cmd start`.

## What it does

- **A CV for each job:** keep several, and copy one to change it for a job. The original stays as it is.
- **Live editor:** the CV changes as you type, in one of fourteen designs. On a phone, switch between the form and the page.
- **Your order:** drag jobs, projects, skills and whole sections, with the mouse or the keyboard. Hide a section without deleting it, or add your own, such as certificates.
- **Sections for every job:** 35 ready-made ones, from licences and tickets to board roles, each with fitting boxes, or a heading of your own. Every heading can be renamed. Sixteen finished examples, from labourer to CTO, to start from.
- **Any language:** type in any script. Latin letters download as a PDF at once. For others, such as Hindi, Arabic, Chinese or Cyrillic, the app opens the browser's own "Save as PDF". The app itself is in English.
- **Made for phones too:** buttons lead from step to step, and boxes open the right keyboard.
- **Photo:** every design has a place for one and looks complete without it. A picture straight from a phone works: it is made smaller in the browser, and hidden data such as its location is dropped.
- **Your look:** seven colours, three fonts and three text sizes.
- **Autosave and undo:** changes save by themselves, and Ctrl + Z goes back up to 100 steps.
- **Job match:** paste a job ad to see which of its skills your CV mentions and which it doesn't. The ad is saved with that CV.
- **Check:** what is missing or hard to read, and the plain text that hiring software gets from the PDF.
- **Cover letter:** in the same design as the CV, so the two arrive as a pair.
- **Share link:** a read-only page anyone can open, without your phone number, address, cover letter or hidden sections. Each CV has its own link, and you can turn it off at any time.
- **PDF with real text:** it looks exactly like the preview, and the text can be selected, searched and read by hiring software. Pages break between entries and lines, never through them.
- **Other formats:** a Word file, plain text for application forms, and a backup you can open again.
- **Accounts:** passwords are hashed with bcrypt, and sessions use a JSON Web Token (JWT) that lasts 12 hours. After ten wrong passwords, logging in is blocked for 15 minutes. You can change your password and delete your account with everything in it.

![A copy of the CV for one job, with the skills from the job ad that it does and doesn't mention](docs/job-match.png)

## Free and Pro

| | Free | Pro |
| --- | --- | --- |
| CVs | 1 | 30 |
| Designs, all with or without a photo | 3 | 14 |
| PDF, plain text, job match and check | yes | yes |
| All colours, cover letter, Word file, share link | no | yes |

Pro is a single payment for 30 days or a year and never renews. When it ends, everything made with it stays and can still be edited. The rules are in [shared/plans.ts](shared/plans.ts), and the server enforces them. The only checkout so far is a test one: [docs/hosting.md](docs/hosting.md) says how to add a payment provider and put the site online.

## How it is built

A React app and an Express API in TypeScript, with the CV and the plans described once in `shared/`. [docs/architecture.md](docs/architecture.md) has the folders and the reasons behind the main decisions.

| Method | Path | Token | What it does |
| --- | --- | --- | --- |
| POST | `/api/user/register` | no | Create an account |
| POST | `/api/user/login` | no | Get a token |
| GET, DELETE | `/api/user/me` | yes | Your account and plan, or delete it all |
| PUT | `/api/user/password` | yes | Change your password |
| GET, POST | `/api/cvs` | yes | List your CVs, or create one |
| GET, PUT, DELETE | `/api/cvs/:id` | yes | Read, save or delete one CV |
| POST, DELETE | `/api/cvs/:id/share` | yes | Turn its share link on or off |
| POST | `/api/billing/checkout` | yes | Start buying a pass |
| GET | `/api/billing/orders/:id` | yes | Read one of your orders |
| POST | `/api/billing/webhook` | signature | The payment provider reports a payment |
| GET | `/api/config`, `/api/health` | no | Prices, and whether the server is well |
| GET | `/api/public/cv/:shareId` | no | Read a shared CV |

## Run it with MongoDB

1. In `server`, copy `.env.example` to `.env`, then fill in `MONGODB_URL` and `JWT_SECRET_KEY`.
2. Run `npm install` in the main folder.
3. Run `npm run dev -w server` in one terminal and `npm run dev -w client` in another.
4. Open http://localhost:3000.

## Tests

`npm test` runs the API tests and the tests of the parts, such as undo, autosave and page breaks, and `npm run typecheck` checks the types. `npm run build` and then `npm run e2e` use the built app in a real browser (Edge on Windows, Chrome elsewhere). To test the MongoDB store as well, set `TEST_MONGODB_URL` to a test server. The tests use a database of their own, called `cv-builder-test`.

## License

[MIT](LICENSE)

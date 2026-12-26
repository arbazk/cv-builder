# CV Builder

Write your CV once, see it live in three designs, then download it, print it or share it with a link. Built with TypeScript, React, Node.js, Express and MongoDB.

![The editor: the form on the left and the CV in the Sidebar design on the right](docs/editor.png)

## Try it in one command

You need [Node.js](https://nodejs.org) 20.19 or newer. The demo needs no database and no settings.

```bash
git clone https://github.com/arbazk/cv-builder.git
cd cv-builder
npm start
```

The first start installs the packages and builds the app, which can take a minute or two. Then open http://localhost:3000 and choose **Open the demo account** (username `demo`, password `demo1234`). The demo keeps its data in memory, so it starts fresh every time.

On Windows, if PowerShell says that running scripts is disabled, use `npm.cmd start`. If port 3000 is taken, use `$env:PORT=3001; npm.cmd start`.

## What it does

- **A CV for each job:** keep several, and copy one to change it for a job. The original stays as it is.
- **Live editor:** the CV changes as you type, in the Classic, Banner or Sidebar design.
- **Your order:** drag jobs, projects, skills and whole sections, with the mouse or the keyboard. Hide a section without deleting it, or add your own, such as certificates.
- **Your look:** seven colours, three fonts and three text sizes.
- **Autosave and undo:** changes save by themselves, and Ctrl + Z goes back up to 100 steps.
- **Job match:** paste a job ad to see which of its skills your CV mentions and which it doesn't. The ad is saved with that CV.
- **Check:** what is missing or hard to read, and the plain text that hiring software gets from the PDF.
- **Share link:** a read-only page anyone can open, without your phone number, address or hidden sections. Each CV has its own link, and you can turn it off at any time.
- **PDF with real text:** it looks exactly like the preview, and the text can be selected, searched and read by hiring software. Pages break between entries and lines, never through them.
- **Accounts:** passwords are hashed with bcrypt, and sessions use a JSON Web Token (JWT) that lasts 12 hours. After ten wrong passwords, logging in is blocked for 15 minutes.

![A copy of the CV for one job, with the skills from the job ad that it does and doesn't mention](docs/job-match.png)

## How it is built

```
client/            React app
  src/pages/       one file per screen
  src/templates/   the three designs
  src/utils/       undo, autosave, page breaks, the PDF, job match and the check
shared/cv.ts       what a CV is, for both sides (Zod schema and types)
server/            Express API
  routes/          accounts, CVs (needs a token) and shared CVs
  stores/          the same functions for MongoDB and for memory
  demo/            starts the app with sample data
scripts/demo.js    what "npm start" runs
```

Some decisions behind it:

- **Two stores, one set of tests.** Routes talk to a store, not to Mongoose. That lets the demo run without a database, and the same tests check both stores.
- **The token decides whose CV it is.** The API never takes a user id from the browser, and every store function that touches a CV asks for its owner, so nobody can read or change someone else's CV.
- **One description of a CV.** `shared/cv.ts` is a Zod schema. The server checks every save against it, and both sides take their TypeScript types from it.
- **The PDF copies the page.** `client/src/utils/makePdf.ts` asks the browser where it put each line and draws the same line in the PDF, with the same font files. So a design is written once, in React and CSS.
- **Designs are plain components.** Each takes the CV and returns markup. Adding one means writing a component and listing it in `client/src/templates/index.ts`.

| Method | Path | Token | What it does |
| --- | --- | --- | --- |
| POST | `/api/user/register` | no | Create an account |
| POST | `/api/user/login` | no | Get a token |
| GET, POST | `/api/cvs` | yes | List your CVs, or create one |
| GET, PUT, DELETE | `/api/cvs/:id` | yes | Read, save or delete one CV |
| POST, DELETE | `/api/cvs/:id/share` | yes | Turn its share link on or off |
| GET | `/api/public/cv/:shareId` | no | Read a shared CV |

## Run it with MongoDB

1. In `server`, copy `.env.example` to `.env`, then fill in `MONGODB_URL` and `JWT_SECRET_KEY`.
2. Run `npm install` in the main folder.
3. Run `npm run dev -w server` in one terminal and `npm run dev -w client` in another.
4. Open http://localhost:3000.

## Tests

`npm test` runs the API tests and the tests of the parts, such as undo, autosave and page breaks, and `npm run typecheck` checks the types. To test the MongoDB store as well, set `TEST_MONGODB_URL` to a test server. The tests use a database of their own, called `cv-builder-test`.

## License

[MIT](LICENSE)

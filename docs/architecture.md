# How it is built

```
client/              React app (Vite)
  src/site/          public pages: home, pricing, templates, guides
  src/pages/         the app itself: dashboard, editor, settings
  src/account/       the plan of the user, and the "part of Pro" window
  src/templates/     the designs
  src/utils/         undo, autosave, page breaks, PDF, Word, text, job match, check
  scripts/           writes the public pages as HTML after the build
  e2e/               journeys through the built app in a real browser
shared/              what both sides agree on: the CV (Zod), the plans, the sample CV
server/              Express API, and it serves the built app
  routes/            accounts, CVs, billing, shared CVs
  billing/           selling Pro, and what a payment provider has to do
  stores/            the same functions on MongoDB and in memory
  serveSite.ts       public pages, sitemap, robots.txt and 404s
```

## Decisions

**One description of a CV.** `shared/cv.ts` is a Zod schema. The server checks every save against it,
and the types come from it. A new field starts there.

**One reading of a CV.** `client/src/utils/outline.ts` turns a CV into ordered sections. The designs,
the Word file and the plain text are made from it, so they cannot say different things. A cover
letter is a CV with one section, which is why every design can show it.

**The PDF is a copy of the preview.** `makePdf.ts` reads where the browser put each line and writes
real text there. A design is written once, in CSS, using only what the PDF can copy: text, background
colours with round corners, bottom borders, bullets, and photos of any shape with a border.

**Plan rules live in one file and are enforced on the server.** `shared/plans.ts` says what is free.
The API answers 402 when a change needs Pro, and the app reads the same rules to show locks. A save is
compared with the CV as it was, so nothing made with Pro is lost or frozen when Pro ends. The Word
file is made in the browser from the user's own CV, so that lock is only in the app.

**An order is the only proof of Pro.** An order is stored before payment. A signed message from the
provider changes it from pending to paid in one atomic step, so a repeated message does nothing.
Someone has Pro while one of their paid orders lasts. No second flag can disagree with that.

**Swappable parts have one interface.** `stores/types.ts` has a MongoDB and an in-memory version, and
both run the same tests. `billing/payments.ts` does the same for payment providers.

**Public pages are HTML first.** The build renders them with the same `App` as the browser, and React
takes over when it loads. The private app, with its component library, loads only when it is opened.

## Tests

| Command | What it covers |
| --- | --- |
| `npm run typecheck` | All TypeScript |
| `npm test` | Rules, API, payments, undo, autosave, page breaks, exports and public pages |
| `npm run build` then `npm run e2e` | Real use in a browser, every design as PDF and in print, phone size |

GitHub runs all of them, plus the API tests against a real MongoDB and a build of the container.

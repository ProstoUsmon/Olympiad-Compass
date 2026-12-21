# Olympiad Compass

Find the olympiads a student can really enter in 13 subjects, see why each one fits, and turn the choice into a study plan for a normal school week. The whole app works in English, Russian and Uzbek.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run dev            # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Checks the data, then writes a static site to `out/` |
| `npm test` | Runs the tests (Vitest) |
| `npm run validate:data` | Checks every olympiad record |
| `npm run typecheck` | Checks the TypeScript types |

## Put it online

- **Vercel:** import the GitHub repository. No settings are needed.
- **GitHub Pages:** open Settings, then Pages, and set Source to "GitHub Actions". Every push to `main` is tested and published by `.github/workflows/deploy.yml`.

## Pages

| Page | What it does |
| --- | --- |
| `/` | Compass of 13 subjects, problem of the week, next finals, and your next step |
| first visit | An animated compass opens the app once per visit. Then a sign-up page: five steps about the student and an account step with a photo or colour and a username. The app opens only after it. |
| `/onboarding` | Edit the five-step profile: age, school, country, subjects, time |
| `/explore` | All 74 olympiads with filters, or press "Find olympiads for me" for your matches in five groups |
| `/olympiad/[slug]` | Logo, official website, entry rules, route, calendar, exam, preparation and sources |
| `/profile` | Photo, colour, about me, links, languages, achievements, backup |
| `/community` | Discussions, problem of the week, members list and guidelines |
| `/compare` | Up to three olympiads side by side |
| `/plan` | Study plan, progress, error log and exports |
| `/audit` | What has been checked, what has not, and the changelog |

## Languages

The language switch is in the sidebar. The first visit follows the browser language, and the choice is saved.

- Interface text lives in `src/i18n/sections/`, one file per area. Russian and Uzbek are typed against English, so a missing key fails `npm run typecheck`.
- Olympiad records store every sentence as `{ en, ru, uz }`. Calendar windows and round names are short keys translated in `src/lib/describe.ts`.
- Uzbek uses the Latin alphabet with ‘ (U+2018) in o‘ and g‘.
- Source notes, checked claims and the changelog stay in English, because they quote the official pages. The app says so in Russian and Uzbek.
- `src/tests/i18n.test.ts` fails on an empty translation, Cyrillic in Uzbek, or English left in Russian.

## Logos

51 olympiads show their real logo: a 256 px WebP file in `public/logos/`, copied from the organiser's own website on 21 December 2026 (see `public/logos/SOURCES.md`). The list is in `src/data/logos.ts`. Logos are trademarks of their owners and are shown only to identify each olympiad. The others, and any logo that fails to load, show a drawn emblem in the subject's colour. No logo is loaded from another site while the app runs.

Set `NEXT_PUBLIC_LOGO_BASE` if the logo files are served from somewhere other than `/logos/` under the site's base path.

## Community

The community has four parts: discussions (question, study group, resource, olympiad story), the problem of the week, a members list people join by choice, and guidelines.

- On a static site there is no server, so posts are kept in the browser that wrote them (`src/community/local.ts`). Nobody else sees them, and the page says so.
- In the Claude artifact version the same screens use a shared database (`src/community/artifact.ts`). Each person writes only their own document, `people/{userId}`, and everyone with access reads all of them.
- To share posts on your own deployment, write a third backend with the same `Backend` interface (`src/community/types.ts`), for example on Supabase or Firebase, and add moderation before you open it to students.
- Posts that contain phone numbers, emails, social media handles or messenger links are refused. Profile photos are never shown in the community.

## How a match is scored

| Part | Points | Looks at |
| --- | --- | --- |
| Age and grade | 25 | Age on the organiser's own cutoff date |
| Level fit | 30 | Your level against the entry and ideal level |
| School entry path | 25 | Who registers you, and what your school can do |
| Region access | 20 | Country, guest places and passport rules |

Hard rules cap the total. Too young, too old, the wrong country or a level far below entry cannot be hidden by a good score elsewhere. The cap and its reason are always shown. The engine is a pure function in `src/lib/matchingEngine.ts`, so the same input always gives the same answer.

## How the data is checked

All facts live in `src/data/olympiads/`, one file per subject. Each record has a status:

- **Verified:** who may enter (an age limit, or a school or grade rule when the organiser publishes no age) and how to enter were read in an official source on a recorded date. Anything the source did not say stays listed as an open question.
- **Needs review:** some facts are still open. They are listed in the record.
- **Unverified outline:** written from general knowledge.

Dates follow the same idea. `official` means the organiser's page gives the date. `reported` means another site does, and the app says "Not yet official". With no source, only the usual season is shown.

The build stops if a "verified" record has no official source or date.

### Verify a record

1. Open the official site and read the rules.
2. Add what you read to `checkedClaims`, with the link and today's date.
3. Remove the questions you answered from `openQuestions`.
4. Set `status: "verified"` and `lastVerifiedDate`.
5. Add a line to `src/data/changelog.ts` that says what changed and why.
6. Run `npm run validate:data`.

### Use of AI

The first draft of the data and code was written with an AI assistant, which also read the pages cited in the records. Anything it wrote from general knowledge is marked as needing review.

## Motion

The opening animation, the sign-up course, confetti on good moments, cards that lean towards the mouse, light sweeping over buttons and logos, a reading bar on olympiad pages and sections that rise in as you scroll. All of it is CSS or a few lines of script in `src/lib/celebrate.ts` and `src/lib/useTilt.ts`. When the system asks for reduced motion, the opening is skipped and everything else stands still.

## Privacy

There is no server, so the account has no password and no email: it is the profile saved in this browser. The profile, photo, study log and error log stay in the browser's `localStorage`. A photo is cut to a 256 px square before it is saved. The app asks for age and birth month, never a full birth date. Backups are a JSON file you download and import again. Data from version 2 is moved to version 3 on first load.

## Stack

Next.js (App Router, static export), TypeScript, Tailwind CSS, Zod, Lucide, Vitest. Fonts: STIX Two Text and Golos Text, both with Cyrillic. Animations use CSS and the View Transitions API, and stop when the system asks for reduced motion.

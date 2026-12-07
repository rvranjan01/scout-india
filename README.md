# ScoutIndia

ScoutIndia is a browser-based founder-matching and outreach prototype for candidates interested in Indian startups. It turns a candidate profile into explainable matches, editable cold-email drafts, safe test sends, and a lightweight outreach tracker.

The app runs without paid API keys. Candidate and startup matching, resume fact extraction, and default email drafting are deterministic; optional email phrasing with Ollama runs through a locally configured model.

## Live demo

Try ScoutIndia at [scout-india-beta.vercel.app](https://scout-india-beta.vercel.app/).

## Features

The main workflow has five steps:

1. **Add your background** — Start with the sample candidate, edit your profile, paste resume text, or upload a PDF/TXT/Markdown file. The parser extracts known skills, institutions, companies, interests, and project lines; review and edit the resulting profile.
2. **Find people** — Rank 29 curated founder profiles across 28 startups. Search and filter by sector, city, and company stage; each match includes its score and the reasons behind it.
3. **Review a profile** — See the founder and company background, commonality signals, and a predicted email pattern. Optionally check the company's DNS MX records.
4. **Draft and test an email** — Choose one of three tones, review the facts used, edit the draft, copy it or export it as `.eml`, save it as a draft, or send a sandbox test.
5. **Track outreach** — Update statuses and notes, reopen saved email text or sandbox previews, filter the pipeline, and export records as CSV.

The **MX & Email Lab** is an additional screen for trying email-pattern permutations and live MX lookups, including a batch check of sample startup domains.

## Getting started

### Requirements

- Node.js and npm
- Network access for installing dependencies; live DNS checks and Ethereal test sends also require network access

### Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No `.env` file or API key is required for the default workflow.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run the configured Next.js lint command |
| `npx tsc --noEmit` | Check TypeScript types |
| `node scripts/verify-mx.mjs` | Check MX records for the script's sample domains |

There is no test script configured in `package.json`.

## Optional configuration

Copy `.env.example` to `.env.local` to configure optional integrations. Keep credentials out of source control; `.env.local` is ignored by Git.

### Local Ollama email phrasing

Install and run [Ollama](https://ollama.com), then pull a model, for example:

```bash
ollama pull llama3.2
```

Enable **Try Local Ollama** in the email composer. The app defaults to `http://localhost:11434` and the `llama3.2` model. Override these with `OLLAMA_URL` and `OLLAMA_MODEL` in `.env.local` if needed. The generation request, which includes candidate and founder profile details, is sent to that configured Ollama endpoint. If Ollama is unavailable or returns an unusable response, the app uses its deterministic draft generator instead.

When deployed, the Ollama URL must be reachable from the server running the Next.js API—not merely from a visitor's browser.

### Optional custom SMTP

`.env.example` also lists `TEST_SMTP_HOST`, `TEST_SMTP_PORT`, `TEST_SMTP_USER`, `TEST_SMTP_PASS`, and `TEST_SMTP_FROM` for custom SMTP testing. The UI's **Send Safe Test Email** action uses the Ethereal sandbox; it does not select custom SMTP. The API has a `custom_smtp` mode for explicitly configured testing. That mode can deliver real mail to recipients outside the curated startup-domain blocklist, so configure it only with a test-only SMTP account and an address you control. The blocklist is a safeguard for this dataset, not a general-purpose email safety system.

## How it works

- **Resume parsing:** `pdf-parse` extracts text from PDFs; text files and pasted content are parsed directly. A deterministic dictionary and section-based extractor fills profile fields. It is not OCR, and unusual layouts or unsupported terms may need manual edits.
- **Matching:** A weighted, explainable scorer compares education, past companies, skills and tech stack, domain interests, location, and role/stage fit. Scores and their reasons are calculated from the editable profile and curated dataset.
- **Email drafts:** The default generator composes drafts from profile fields, match reasons, and curated founder details. Optional Ollama can rephrase a draft using a prompt restricted to those details; generated text should still be reviewed before use.
- **Persistence:** The profile and outreach records are stored in the browser's `localStorage`. There is no account, server-side database, or cross-device synchronization.
- **MX lookups:** The app generates candidate address patterns and calls Node's DNS MX resolver. An MX record indicates that a domain has mail-routing records; it does **not** confirm that a particular address or mailbox exists, that the predicted pattern is correct, or that mail will be delivered.

### Safe test sending

The email composer sends requests in Ethereal sandbox mode. Ethereal captures the message and may provide a preview URL; it does not deliver the message to the intended founder. If external SMTP is unreachable, the API can return a local-simulation result instead. Neither result is evidence of delivery to a founder.

## API routes

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/parse-cv` | `POST` | Extract profile fields from uploaded files or pasted text |
| `/api/match` | `POST` | Rank the curated founders for a supplied profile |
| `/api/generate-email` | `POST` | Generate a deterministic draft or optionally use local Ollama |
| `/api/verify-email` | `POST` | Generate address-pattern candidates and look up domain MX records |
| `/api/send-test-email` | `POST` | Send through the Ethereal sandbox or configured custom SMTP test mode |

## Project layout

```text
src/
  app/
    api/                 Next.js route handlers
    page.tsx             Main workflow and browser persistence
    layout.tsx           App metadata and shared layout
  components/            Workflow screens and profile tag input
  data/startups.ts       Curated founder and startup profiles
  lib/
    cv-parser.ts         Resume text extraction and sample profile
    matcher.ts           Explainable founder matching
    email-generator.ts   Grounded draft generation and Ollama option
  types/                 Shared TypeScript types
scripts/
  verify-mx.mjs          Sample-domain DNS MX checker
METHODOLOGY_DOC.md       Product and methodology write-up
```

## Technology

- Next.js 15 App Router, React 19, and TypeScript
- Tailwind CSS and Lucide icons
- `pdf-parse` for PDF text extraction
- Node.js DNS APIs for MX lookups
- Nodemailer and Ethereal Email for sandbox testing
- Browser `localStorage` for profile and outreach data

## Dataset and limitations

Founder and startup details are maintained in [`src/data/startups.ts`](./src/data/startups.ts). The profiles are curated application data, not a live hiring feed. Email addresses and patterns shown in the app are predictions for demonstration and must not be treated as verified personal inboxes. Update the dataset manually to add or change profiles.

The app has no authentication or server-side database. Browser data is local to the current browser and device, and may be cleared with browser storage. Resume extraction is rule-based and does not read scanned image PDFs without OCR. Live DNS and sandbox operations depend on network access and deployment-host capabilities.

For the detailed product rationale, data sourcing, and methodology, see [`METHODOLOGY_DOC.md`](./METHODOLOGY_DOC.md).

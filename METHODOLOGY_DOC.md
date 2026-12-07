# Methodology Document: ScoutIndia

*Cold-emailing and founder matching for Indian startups*

## Approach

Mapped (`mpped.com`) solves a focused problem for candidates breaking into investment banking: cold outreach is often generic, untargeted, and time-consuming. Instead of making users write emails from scratch, Mapped starts with a user's background, surfaces relevant people, explains the common ground, drafts a concise personalised email, and tracks outreach.

I adapted that workflow for **Indian startups I would genuinely want to work at**, especially teams in AI, DevTools, B2B SaaS, Fintech, DeepTech, and Consumer Tech. Rather than building a large CRM or relying on expensive LLM APIs, I focused on a working, zero-paid-API-key product with five core steps:

1. **Add your background** — Upload a PDF/TXT CV, paste text, or load a sample candidate. Extracted profile fields can be edited.
2. **Find the right people** — Rank 29 curated Indian startup founder profiles and show match scores with transparent “Why relevant” explanations.
3. **View a profile** — Review the founder's background, startup, stack overlaps, and live DNS MX results for the company domain.
4. **Review and test an email** — Draft grounded emails in three tones (`Concise Founder Note`, `Builder / Project-Led`, and `Alumni / Warm Angle`), edit them, and send a sandbox test through Ethereal Email.
5. **Track outreach** — Manage statuses (`Drafted`, `Test Sent`, `Replied`, and `Follow-up`), notes, sandbox preview links, and CSV exports.

## Data sourcing

The curated dataset contains **29 founder profiles across 28 Indian startups** in [`src/data/startups.ts`](src/data/startups.ts). The goal was to select high-signal companies without scraping login-walled platforms or collecting private founder email addresses.

**Sources and selection criteria**

- **Public sources:** Company websites (including `sarvam.ai`, `composio.dev`, `hasura.io`, `postman.com`, and `zerodha.com`), public Y Combinator directory profiles (including Bolna AI, Floworks, Clueso, and Rowboat Labs), and public founder or leadership biographies.
- **Engineering and product craft:** Companies known for strong builder cultures, such as Postman, BrowserStack, Hasura, Juspay, Appsmith, and Zerodha.
- **AI and agentic products:** Early- and growth-stage teams building AI infrastructure or vertical agents, such as Sarvam AI, Composio, Bolna AI, Neysa, Nurix AI, Floworks, Rowboat Labs, and HyperVerge.
- **Category leaders and DeepTech:** Startups working on India-first or global-first problems, such as Razorpay, Groww, CRED, Smallcase, Khatabook, Zepto, Topmate, Ultrahuman, Pixxel, Agnikul Cosmos, and Ather Energy.

Each profile includes the founder's name and role, company and domain, city, stage, sector, founding year, company description, reasons to work there, tech stack, education, past companies, focus areas, biography, and a source note.

## Email-finding method

The app avoids harvesting or emailing real private founder addresses. Its **MX & Email Lab** and [`scripts/verify-mx.mjs`](scripts/verify-mx.mjs) demonstrate a pattern-generation and domain-MX lookup workflow:

1. **Resolve the domain and identity:** Use a company domain (for example, `sarvam.ai`) and a founder's public name.
2. **Generate pattern candidates:** Create common formats such as `first@domain`, `first.last@domain`, `flast@domain`, `firstl@domain`, `f.last@domain`, and `first_last@domain`.
3. **Look up DNS MX records:** Use Node.js `dns.promises.resolveMx(domain)` to check whether the domain publishes mail exchangers and to identify the likely provider (for example, Google Workspace, Microsoft 365, or Zoho Mail).
4. **Additional production verification (not implemented in the app):**
   - A production worker could connect to an MX host and issue `EHLO`, `MAIL FROM`, and `RCPT TO` commands without sending message data.
   - A random-address probe could help identify catch-all domains, where recipient checks are inconclusive.
   - Public signals, such as published company contacts or public GitHub commit addresses, could help assess the likely naming convention.

An MX record only indicates that a domain has mail-routing records. It does not verify that a particular mailbox exists or that a predicted address belongs to a founder.

### Cost estimates per 1,000 founders

These are illustrative estimates for possible approaches, not measured costs from the app:

- **Tier 1 — DIY pipeline (`$0–$2`):** Public-source research, pattern generation, DNS MX lookups, and (where appropriate) rate-limited SMTP recipient checks. A proxy or micro-VPS may add fixed monthly cost if outbound port 25 is unavailable.
- **Tier 2 — Hybrid verification (`~$4–$10`):** DIY pattern generation plus a bulk verification service, such as MillionVerifier or BounceBan, for additional checks.
- **Tier 3 — Commercial enrichment (`~$35–$80`):** Paid enrichment and verification services, such as Apollo, Hunter, or Prospeo.

## Matching and personalisation

### 1. Explainable multi-signal ranking

The deterministic matcher in [`src/lib/matcher.ts`](src/lib/matcher.ts) scores profiles on a 0–100 scale using weighted signals:

- **Education and alumni network (up to 26 points):** Exact institution matches or shared IIT/BITS network affinity.
- **Past company overlap (up to 20 points):** Shared employers or internships.
- **Skills and startup tech stack (up to 30 points):** Exact matches and configured synonym relationships (for example, React and Next.js, or Voice AI and WebRTC).
- **Domain, interests, and project text (up to 22 points):** Interest matches and token overlap between candidate and startup profile text.
- **Location and stage fit (up to 12 points):** City match and an early-stage role-fit signal.

Ranked cards display the reasons contributing to a match so users can understand why a founder appears in the results.

### 2. Grounded email personalisation

The email generator in [`src/lib/email-generator.ts`](src/lib/email-generator.ts) composes drafts from the candidate's editable profile and the curated founder record. It provides a **Verified Facts Used** list and supports three email tones.

When enabled, local Ollama (`llama3.2` by default at `localhost:11434`) can rephrase a draft using a JSON-mode prompt based on the provided profile details. If Ollama is unavailable or its response cannot be used, the generator falls back to deterministic text. Drafts should still be reviewed before use.

## Tools and AI used

- **Development and research:** Antigravity was used for coding assistance, architecture planning, and research into public startup and founder information.
- **Runtime tools:**
  - `pdf-parse` for PDF text extraction.
  - A TypeScript dictionary and section extractor for structuring resume text.
  - `node:dns/promises` for DNS MX lookups.
  - `nodemailer` and Ethereal Email for sandbox email capture and preview links.
  - Optional local Ollama for open-source model phrasing without a hosted model API key.

## Tech stack and architecture

- **Application:** Next.js 15 App Router, TypeScript, Tailwind CSS, and Lucide icons.
- **API routes:** CV parsing (`/api/parse-cv`), matching (`/api/match`), email generation (`/api/generate-email`), MX verification (`/api/verify-email`), and test sending (`/api/send-test-email`).
- **Data flow:**
  1. A user uploads a PDF/TXT file or pastes resume text; `/api/parse-cv` returns extracted profile fields.
  2. The client runs `rankFounders()` against the curated founder dataset as the profile changes.
  3. Selecting a founder opens their profile and allows a live DNS MX lookup.
  4. `/api/generate-email` creates a draft, optionally using local Ollama.
  5. `/api/send-test-email` sends through the Ethereal sandbox; outreach records are stored in browser `localStorage`.

## Costs

### Current prototype

The default local workflow requires no paid API credentials. Hosting and optional integrations may still have costs depending on the environment.

- **Hosting:** Local `localhost:3000` or a hosting provider's free tier.
- **Matching and resume extraction:** Deterministic, with no paid AI API.
- **Email drafting:** Deterministic by default; local Ollama is optional.
- **MX lookups:** Uses DNS resolution.
- **Test email:** Uses Ethereal's test SMTP service when reachable.
- **Persistence:** Curated TypeScript data and browser `localStorage`; no database service.

### Illustrative costs at scale

The following are rough planning estimates, not quotes:

- **Hosting and database:** Approximately `$20–$45/month` for a paid hosting tier and managed database.
- **LLM inference:** Approximately `$0.05–$0.15 per 1,000 drafts` with a low-cost or self-hosted open model; actual cost depends on model, provider, and usage.
- **Data enrichment and verification:** Approximately `$4–$10 per 1,000 new profiles` when using a hybrid verification service.
- **Email sending:** A future integration could let users send through their own Gmail or Outlook accounts, subject to provider limits and policies.

## Limitations and trade-offs

1. **Curated data, not a live index:** The app includes 29 founder profiles. Add or update profiles in [`src/data/startups.ts`](src/data/startups.ts).
2. **MX lookup, not mailbox verification:** The app checks DNS MX records and reports mail-provider hints. It does not verify that an individual mailbox exists. SMTP recipient checks are not part of the app.
3. **Rule-based resume extraction:** The parser recognizes known institutions, companies, skills, and project-section text. Non-standard layouts and scanned PDFs may require manual edits or OCR.
4. **Browser-only persistence:** Profiles and outreach records are stored in `localStorage`; there is no login, server-side database, or cross-device sync.
5. **Sandbox email testing:** The email composer uses Ethereal sandbox mode so its test messages are not delivered to founders. Custom SMTP configuration should be restricted to addresses the operator controls.

## Beyond the product

If I were taking this assignment prototype toward a larger career-tech product, especially for Proofr's community, I would explore:

1. **Proof-of-work attachments:** Let candidates include a short build brief or product audit tailored to a startup, with optional suggestions based on their public projects.
2. **Hiring-intent signals:** Prioritise timely public signals, such as a new funding round, product launch, open role, or public hiring announcement.
3. **Inbox integrations and follow-ups:** Add Gmail or Outlook integrations with appropriate permissions, sending limits, reply tracking, and user-reviewed follow-up drafts.
4. **Community data contributions:** Let users contribute appropriately anonymised feedback about profile accuracy and outreach outcomes.
5. **Founder opt-in:** Let founders share what they are hiring for and receive candidate introductions based on relevant experience and demonstrated work.

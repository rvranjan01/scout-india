# Methodology Document — ScoutIndia (Cold-Emailing Tool for Indian Startups)

*(Copy the sections below directly into a Google Doc open to anyone with the link, keeping these exact 9 headings in order.)*

---

## Approach

Mapped (`mpped.com`) solves a focused problem for candidates breaking into investment banking: cold outreach usually fails because it is generic, untargeted, and takes hours of manual research per person. Instead of making users write emails from scratch, Mapped flips the workflow: start from the user's background, surface the right people ranked by real commonality, explain why each person is relevant, draft a concise personalised email, and track outreach.

I adapted that end-to-end loop for **startups in India I would genuinely want to work at** (specifically AI, DevTools, B2B SaaS, Fintech, DeepTech, and Consumer Tech teams). Rather than building a bloated CRM or relying on expensive LLM wrappers, I focused on shipping a **working, zero-API-key, end-to-end product** across all 5 core screens:

1. **Add your background**: Upload a PDF/TXT CV or paste text to extract education, past companies, skills, interests, and projects (with manual chip editing and a 1-click sample candidate).
2. **Find the right people**: Rank 29 curated Indian startup founders/leaders with an explicit percentage score and transparent "Why relevant" explanations.
3. **Profile view**: Inspect the founder's background, startup thesis, stack overlaps, and live DNS MX verification on their company domain.
4. **Review and send emails**: Draft concise, fact-grounded emails across 3 tones (`Concise Founder Note`, `Builder / Project-Led`, `Alumni / Warm Angle`), edit freely, and test-send safely via Ethereal Email sandbox (with a server-side guardrail blocking real founder domains).
5. **Track outreach**: Manage statuses (`Drafted`, `Test Sent`, `Replied`, `Follow-up`), notes, sandbox preview links, and CSV exports.

---

## Data sourcing

Instead of blindly scraping hundreds of low-signal listings or violating site Terms of Service, I curated a high-signal dataset of **29 founders across 28 Indian startups** I would actually want to join (`src/data/startups.ts`).

**How I sourced and selected them:**
- **Public official sources only**: Company websites (`sarvam.ai`, `composio.dev`, `hasura.io`, `postman.com`, `zerodha.com`), public **Y Combinator** directory profiles (`Bolna AI`, `Floworks`, `Clueso`, `Rowboat Labs`), and public founder/leadership bios. No automated scraping of login-walled platforms was performed.
- **Selection criteria**:
  1. **Engineering & Product Craft**: Companies known for strong builder cultures (e.g., Postman, BrowserStack, Hasura, Juspay, Appsmith, Zerodha).
  2. **AI & Agentic Frontier in India**: High-velocity early/growth-stage AI teams building real infrastructure or vertical agents (e.g., Sarvam AI, Composio, Bolna AI, Neysa, Nurix AI, Floworks, Rowboat Labs, HyperVerge).
  3. **High-Ambition Category Leaders & DeepTech**: Startups solving hard India-first or global-first problems (e.g., Razorpay, Groww, CRED, Smallcase, Khatabook, Zepto, Topmate, Ultrahuman, Pixxel, Agnikul Cosmos, Ather Energy).
- Each entry captures: founder name, role, company, domain, city, stage, sector, founded year, one-liner, *why work here*, tech stack, education, past companies, focus areas, bio, and source note.

---

## Email-finding method

During the assignment, I deliberately avoided harvesting or emailing real private founder addresses. Instead, the tool demonstrates a reproducible, **ToS-safe email discovery and verification pipeline** (interactive in the **MX & Email Lab** tab and via `scripts/verify-mx.mjs`):

1. **Domain & Identity Resolution**: Start with the verified company domain (`sarvam.ai`) and founder's full name (`Pratyush Kumar`).
2. **Pattern Permutation**: Generate ranked corporate email candidates typical of Indian startups (`first@domain` — by far the most common at Seed/Series A startups — followed by `first.last@domain`, `flast@domain`, `firstl@domain`, `f.last@domain`, `first_last@domain`).
3. **DNS MX Verification (`$0` cost)**: Use Node.js `dns.promises.resolveMx(domain)` to confirm the domain accepts mail and identify the mail provider (Google Workspace, Microsoft 365, Zoho Mail, etc.).
4. **SMTP Handshake & Catch-All Handling (Production Pipeline)**:
   - Connect to the primary MX server on port 25 and issue `EHLO` -> `MAIL FROM` -> `RCPT TO <candidate>` without sending `DATA`.
   - First probe a random bogus address (`nonexistent-probe-8392@domain`) to detect **catch-all** domains (common on custom setups and some Google Workspace configs) so false positives are flagged as `risky / catch-all` rather than marked `valid`.
   - Cross-check public signals (GitHub commit emails from public OSS repos, company press/careers contacts, or founder's public website) to confirm the domain's naming convention (`first@` vs `first.last@`).

### Cost per 1,000 founders
- **Tier 1 — Frugal DIY Pipeline (`$0 – $2 / 1,000 founders`)**:
  - Public directory/website sourcing + pattern permutation + `dns.resolveMx()` + rate-limited SMTP `RCPT TO` probing from a clean cloud IP / free-tier VPS. The only optional cost is a cheap residential/ISP proxy or micro-VPS (~$5/month fixed) if port 25 outbound is blocked on residential/serverless hosts.
- **Tier 2 — Hybrid Verification (`~$4 – $10 / 1,000 founders`)**:
  - DIY pattern generation (`$0`) paired with a low-cost bulk verifier (e.g., MillionVerifier / BounceBan) purely for catch-all resolution and bounce protection.
- **Tier 3 — Commercial Enrichment Waterfall (`~$35 – $80 / 1,000 founders`)**:
  - Paid API credits via Apollo, Hunter, or Prospeo + verification. Overkill at early stage when 80%+ of Indian Seed/Series A founders use `first@companydomain`.

---

## Matching and personalisation

### 1. Explainable Multi-Signal Ranking (`src/lib/matcher.ts`)
Rather than hiding behind an opaque LLM prompt that guesses scores unpredictably, matching uses a **deterministic + token-similarity scoring engine (0–100)** across 5 weighted dimensions:
- **Education & Alumni Network (up to 26 pts)**: Exact college/university match (e.g., `IIT Bombay` ↔ `IIT Bombay`) or shared alumni ecosystem affinity (`IIT` / `BITS` networks).
- **Past Company Overlap (up to 20 pts)**: Shared prior employers or internships (e.g., `Flipkart`, `Adobe Research`, `Goldman Sachs`).
- **Skills ↔ Startup Tech Stack (up to 30 pts)**: Exact matches plus normalized synonym mapping (e.g., `React` ↔ `Next.js`, `LLMs` ↔ `AI Agents` / `Function Calling`, `Voice AI` ↔ `WebRTC`).
- **Domain, Interests & Project Text Overlap (up to 22 pts)**: Matches user interests, headline, and shipped projects against each startup's sector, focus areas, and mission statement.
- **Location & Stage Fit (up to 12 pts)**: City hub match (e.g., Bengaluru / Mumbai / Delhi NCR) and early-stage high-ownership fit (`Seed` / `Series A`).

Every ranked card surfaces **explicit "Why relevant" reasons** so the user knows *exactly* why a founder is #1 vs #12.

### 2. Grounded, Anti-Hallucination Personalisation (`src/lib/email-generator.ts`)
Generic AI cold emails fail because LLMs invent fake compliments ("Loved your recent Series D...") or bloated filler.
- **Strict Fact Grounding**: The generator selects the strongest verified connection (shared company > shared alumni > overlapping stack > domain alignment), injects only facts confirmed in the user's editable profile (skills, shipped projects, target role) and the founder's curated record, and outputs a **"Verified Facts Used"** audit list alongside the draft.
- **Word-Count Discipline**: Keeps drafts crisp (~90–130 words) with 3 selectable angles (`Concise Founder Note`, `Builder / Project-Led`, `Alumni / Warm Angle`).
- **Optional Local Open-Source LLM**: If the user toggles **Local Ollama** (`llama3.2` on `localhost:11434`), the model is constrained via JSON-mode prompt to cite *only* the verified facts; if Ollama isn't running, it falls back seamlessly in <3.5s to the deterministic grounded NLG engine.

---

## Tools and AI used

- **Agentic Coding & Research**: Built with Antigravity (AI coding assistant) for rapid architecture planning, TypeScript implementation, and verifying public Indian startup/founder facts via web search.
- **Open-Source / Zero-Key Runtime Tools**:
  - `pdf-parse` for local PDF resume text extraction.
  - Custom TypeScript NLP dictionary & section extractor for structured CV fact parsing.
  - `node:dns/promises` for zero-cost DNS MX lookups.
  - `nodemailer` + **Ethereal Email** for zero-config test SMTP capture and live email preview URLs.
  - Optional local **Ollama** (`llama3.2` / `qwen2.5`) support for local open-source LLM phrasing without API keys.

---

## Tech stack and architecture

- **Frontend + Backend**: **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Lucide Icons** — chosen so the UI, CV parsing API (`/api/parse-cv`), ranking (`/api/match`), email drafting (`/api/generate-email`), DNS MX verification (`/api/verify-email`), and safe test sending (`/api/send-test-email`) live in one cohesive repository that deploys free to Vercel or runs locally with `npm run dev`.
- **Data Flow**:
  1. User uploads PDF/TXT or loads sample CV -> `/api/parse-cv` extracts structured `UserProfile` chips.
  2. Client + `rankFounders()` scores all 29 Indian startup founders in real time as the user tweaks skills, education, or interests.
  3. Selecting a founder opens their Profile View + live DNS MX verification.
  4. `/api/generate-email` composes a fact-grounded cold email (optionally via local Ollama).
  5. `/api/send-test-email` enforces a domain blocklist against all startup domains and routes test mail to Ethereal Email sandbox, logging the entry in `localStorage` for the Outreach Tracker.

---

## Costs

- **Current Assignment Run Cost**: **$0 / month**
  - Hosting: Free tier (Vercel Hobby) or local `localhost:3000`.
  - AI / NLP / Matching: `$0` (deterministic + local NLP; optional local Ollama is `$0`).
  - Email Verification: `$0` (`node:dns/promises` MX checks).
  - Test Email Sending: `$0` (Ethereal Email test SMTP).
  - Database: `$0` (curated TypeScript dataset + browser `localStorage`).

- **Projected Cost at Scale (e.g., 10,000 active users / 100,000 emails/month)**:
  - **Hosting & Database**: ~$20–$45/mo (Vercel Pro + managed Postgres/Supabase or Turso).
  - **Open-Source LLM Inference**: ~$0.05–$0.15 per 1,000 personalised emails using self-hosted or low-cost open-weight inference (`Llama-3.2-3B` / `Qwen-2.5-7B` on vLLM/Groq/Together) — roughly **$5–$15/month** for 100k drafts, keeping deterministic matching (`$0`) as the retrieval layer so LLM tokens stay tiny.
  - **Data Enrichment & Verification**: ~$4–$10 per 1,000 net-new founders added to the shared database (amortized across *all* users, so per-user cost approaches zero!).
  - **Email Sending**: Users connect their own **Gmail / Outlook OAuth** (`$0` sending cost, best deliverability because mail comes from the candidate's real inbox).

---

## Limitations and trade-offs

1. **Curated Sample vs. Live Web Index**: I prioritized a verified, high-signal pool of 29 founders over a noisy, unverified 1,000-row scrape. Adding a new startup currently requires appending to `src/data/startups.ts` (or connecting a Postgres table in production).
2. **DNS MX vs. Full SMTP Mailbox Check in Serverless**: Standard serverless hosts (Vercel/AWS Lambda) block outbound port 25 to prevent spam. Therefore, live verification in the web app checks **DNS MX + mail provider** (`Google Workspace`, `Microsoft 365`, `Zoho`), while full `RCPT TO` SMTP verification is documented for a clean port-25 worker.
3. **Rule-Based CV Extractor**: Our zero-key CV parser accurately extracts known Indian colleges, major companies, skills, and project bullets, and lets users edit chips directly—but a non-standard resume layout or scanned image PDF still requires quick manual chip edits or OCR.
4. **Client-Side Persistence (`localStorage`)**: Chosen so evaluators can test the hosted Vercel app immediately with zero auth/database friction; switching to Postgres + NextAuth for multi-device sync is straightforward.

---

## Beyond the product

If I were the founder/product owner taking this from an assignment prototype to a breakout career-tech product (especially aligned with **Proofr's distribution-first community**):

1. **"Proof-of-Work" Micro-Attachments Instead of Static Resumes**:
   - Founders ignore generic resumes. I would let candidates attach a 1-click **"Build Brief"** or tailored 2-bullet audit of the startup's product (e.g., *"I noticed your onboarding flow on mobile drops X — here is a 40-line fix/prototype"*), using the candidate's GitHub repos to auto-suggest relevant code snippets.
2. **Real-Time Hiring Intent Signals (Timing > Volume)**:
   - Rank founders higher when their startup just raised a round, launched on Product Hunt / Hacker News, shipped a new GitHub repo, or posted a founder tweet saying *"looking for cracked builders"* — turning cold emails into warm, timely outreach.
3. **Gmail / Outlook OAuth + Smart Follow-up Sequences**:
   - Send directly from the user's real inbox (with daily rate limits to protect sender reputation), track real thread replies via Gmail API webhooks, and auto-draft polite 4-day follow-ups referencing a fresh shipped update.
4. **Shared Community Enrichment Loop (Proofr Flywheel)**:
   - Every time a candidate verifies a founder's email pattern or logs a reply rate / interview conversion, anonymized deliverability signals update the shared startup graph—making the database sharper for the entire Proofr community without scraping.
5. **Two-Sided Opt-In ("Founder Fast-Track")**:
   - Allow Indian founders in the network to set a 1-line *"What I'm hiring for right now"* prompt and receive batched, high-signal candidate digests ranked strictly by verified proof-of-work rather than keyword-stuffed CVs.

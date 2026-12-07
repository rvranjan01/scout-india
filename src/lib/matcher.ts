import { FounderProfile, MatchReason, RankedMatch, UserProfile } from "@/types";

const SYNONYM_MAP: Record<string, string[]> = {
  react: ["next.js", "nextjs", "frontend", "react native"],
  "next.js": ["react", "typescript", "frontend"],
  typescript: ["javascript", "node.js", "next.js", "react"],
  javascript: ["typescript", "node.js", "react"],
  python: ["fastapi", "pytorch", "llms", "ml"],
  llms: ["ai agents", "genai", "transformers", "function calling", "rag", "local llms"],
  "ai agents": ["agentic workflows", "llms", "mcp", "ai sdr", "function calling"],
  "voice ai": ["webrtc", "websockets", "audio", "tts"],
  "developer tools": ["devtools", "sdk", "api infrastructure", "open source", "mcp"],
  "open source": ["open source ai", "foss", "devtools"],
  "b2b saas": ["enterprise ai", "saas", "workflow automation"],
  fintech: ["payments infrastructure", "wealthtech", "upi", "msme tech"],
  "ui/ux": ["product design", "tailwind css", "frontend architecture"],
  "iit bombay": ["iit"],
  "iit madras": ["iit"],
  "iit kharagpur": ["iit"],
  "iit roorkee": ["iit"],
  "bits pilani": ["bits"]
};

function normalize(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9.+/\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(text: string): Set<string> {
  const stopWords = new Set([
    "and",
    "the",
    "for",
    "with",
    "from",
    "that",
    "this",
    "into",
    "built",
    "building",
    "india",
    "indian",
    "team",
    "work",
    "working",
    "using",
    "software",
    "platform"
  ]);
  const tokens = normalize(text)
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stopWords.has(t));
  return new Set(tokens);
}

function findOverlaps(userItems: string[], targetItems: string[]): { exact: string[]; related: string[] } {
  const exact: string[] = [];
  const related: string[] = [];

  for (const u of userItems) {
    const nu = normalize(u);
    if (!nu) continue;

    let matchedExact = false;
    for (const t of targetItems) {
      const nt = normalize(t);
      if (!nt) continue;

      if (nt === nu || nt.includes(nu) || nu.includes(nt)) {
        exact.push(`${u}`);
        matchedExact = true;
        break;
      }
    }

    if (!matchedExact) {
      const synonyms = SYNONYM_MAP[nu] || [];
      for (const t of targetItems) {
        const nt = normalize(t);
        if (synonyms.some((s) => nt.includes(s) || s.includes(nt))) {
          related.push(`${u} -> ${t}`);
          break;
        }
      }
    }
  }

  return {
    exact: Array.from(new Set(exact)),
    related: Array.from(new Set(related))
  };
}

export function scoreFounderMatch(user: UserProfile, founder: FounderProfile): RankedMatch {
  const reasons: MatchReason[] = [];
  const overlapHighlights: string[] = [];

  // 1. Education / Alumni overlap (up to 26 pts)
  const eduOverlap = findOverlaps(user.education, founder.education);
  if (eduOverlap.exact.length > 0) {
    const pts = Math.min(26, 20 + eduOverlap.exact.length * 3);
    reasons.push({
      category: "education",
      label: "Shared educational background",
      detail: `Both connected to ${eduOverlap.exact.join(", ")}.`,
      points: pts
    });
    overlapHighlights.push(`Alumni: ${eduOverlap.exact[0]}`);
  } else {
    // Check shared IIT/NIT/BITS network affinity
    const userHasIIT = user.education.some((e) => /\biit\b/i.test(e));
    const founderHasIIT = founder.education.some((e) => /\biit\b/i.test(e));
    const userHasBITS = user.education.some((e) => /\bbits\b/i.test(e));
    const founderHasBITS = founder.education.some((e) => /\bbits\b/i.test(e));
    if ((userHasIIT && founderHasIIT) || (userHasBITS && founderHasBITS)) {
      const net = userHasIIT && founderHasIIT ? "IIT network" : "BITS alumni network";
      reasons.push({
        category: "education",
        label: "Same alumni ecosystem",
        detail: `Shared ${net} background helps establish warm credibility.`,
        points: 10
      });
      overlapHighlights.push(net);
    }
  }

  // 2. Past Company / Ecosystem overlap (up to 20 pts)
  const companyOverlap = findOverlaps(user.pastCompanies, founder.pastCompanies);
  if (companyOverlap.exact.length > 0) {
    const pts = Math.min(20, 16 + companyOverlap.exact.length * 4);
    reasons.push({
      category: "past_company",
      label: "Shared past company",
      detail: `Overlap via ${companyOverlap.exact.join(", ")}.`,
      points: pts
    });
    overlapHighlights.push(`Ex-${companyOverlap.exact[0]}`);
  }

  // 3. Technical & Product Skills <-> Startup Stack (up to 30 pts)
  const skillOverlap = findOverlaps(user.skills, founder.techStack);
  const totalSkillSignals = skillOverlap.exact.length * 6 + skillOverlap.related.length * 3;
  if (totalSkillSignals > 0) {
    const pts = Math.min(30, 8 + totalSkillSignals);
    const topExact = skillOverlap.exact.slice(0, 4);
    const detailParts: string[] = [];
    if (topExact.length > 0) {
      detailParts.push(`Direct stack match: ${topExact.join(", ")}`);
    }
    if (skillOverlap.related.length > 0 && topExact.length < 3) {
      detailParts.push(`Adjacent fit: ${skillOverlap.related.slice(0, 2).join("; ")}`);
    }
    reasons.push({
      category: "skills",
      label: "Tech stack alignment",
      detail: `${detailParts.join(". ")}.`,
      points: pts
    });
    if (topExact.length > 0) {
      overlapHighlights.push(topExact.slice(0, 2).join(" + "));
    }
  }

  // 4. Domain / Interest / Project Text Similarity (up to 22 pts)
  const interestOverlap = findOverlaps(user.interests, [
    ...founder.focusAreas,
    founder.sector
  ]);

  const userCorpus = tokenize(
    [
      user.headline,
      user.whyStartups,
      ...user.interests,
      ...user.projects,
      ...user.skills
    ].join(" ")
  );
  const founderCorpus = tokenize(
    [
      founder.companyOneLiner,
      founder.whyWorkHere,
      founder.bio,
      founder.sector,
      ...founder.focusAreas
    ].join(" ")
  );

  let sharedTokens = 0;
  for (const tok of userCorpus) {
    if (founderCorpus.has(tok)) sharedTokens++;
  }
  const jaccardBonus = Math.min(8, sharedTokens * 2);
  const interestPts = Math.min(
    22,
    interestOverlap.exact.length * 6 + interestOverlap.related.length * 3 + jaccardBonus
  );

  if (interestPts >= 6) {
    const matchedTopics =
      interestOverlap.exact.length > 0
        ? interestOverlap.exact.slice(0, 3).join(", ")
        : `${founder.sector}`;
    reasons.push({
      category: "interests",
      label: "Domain & mission overlap",
      detail: `Your focus on ${matchedTopics} aligns closely with ${founder.company}'s work on ${founder.focusAreas.slice(0, 2).join(" & ")}.`,
      points: interestPts
    });
    if (interestOverlap.exact.length > 0) {
      overlapHighlights.push(interestOverlap.exact[0]);
    }
  }

  // 5. Location & Stage/Role Fit (up to 10 pts)
  let locationPts = 0;
  if (
    user.location &&
    (normalize(user.location) === normalize(founder.city) ||
      normalize(user.location) === "remote")
  ) {
    locationPts = 6;
    reasons.push({
      category: "location",
      label: "City / hub match",
      detail: `Both based in or targeting ${founder.city}.`,
      points: 6
    });
    overlapHighlights.push(founder.city);
  }

  // Early/growth stage builder fit baseline
  let rolePts = 0;
  if (user.targetRoles.length > 0 && (founder.stage === "Seed" || founder.stage === "Series A")) {
    rolePts = 6;
    reasons.push({
      category: "role_fit",
      label: "High-ownership stage fit",
      detail: `${founder.company} (${founder.stage}) matches your target role (${user.targetRoles[0]}).`,
      points: 6
    });
  } else {
    rolePts = 3;
  }

  // Baseline relevance so scores distribute smoothly across 35-98
  const rawScore =
    26 +
    reasons.reduce((acc, r) => acc + r.points, 0) +
    (rolePts === 3 ? 3 : 0) -
    (locationPts === 0 ? 0 : 0);

  const clampedScore = Math.max(32, Math.min(98, rawScore));

  // Sort reasons strongest-first
  reasons.sort((a, b) => b.points - a.points);

  if (reasons.length === 0) {
    reasons.push({
      category: "role_fit",
      label: "Target Indian startup",
      detail: `${founder.company} is building in ${founder.sector} out of ${founder.city}.`,
      points: 10
    });
  }

  return {
    founder,
    score: clampedScore,
    reasons,
    overlapHighlights: Array.from(new Set(overlapHighlights)).slice(0, 4)
  };
}

export function rankFounders(user: UserProfile, founders: FounderProfile[]): RankedMatch[] {
  return founders
    .map((founder) => scoreFounderMatch(user, founder))
    .sort((a, b) => b.score - a.score);
}

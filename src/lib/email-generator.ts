import { DraftEmail, EmailTone, RankedMatch, UserProfile } from "@/types";

function pickSharedConnection(user: UserProfile, match: RankedMatch): {
  type: "education" | "past_company" | "skills" | "domain";
  line: string;
  fact: string;
} {
  const { founder, reasons } = match;
  const eduReason = reasons.find((r) => r.category === "education");
  const companyReason = reasons.find((r) => r.category === "past_company");
  const skillReason = reasons.find((r) => r.category === "skills");

  if (companyReason) {
    return {
      type: "past_company",
      line: `As someone who also spent time at ${user.pastCompanies.find((c) => founder.pastCompanies.some((fc) => fc.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(fc.toLowerCase()))) || founder.pastCompanies[0]}, I have been closely following what you are building at ${founder.company}.`,
      fact: companyReason.detail
    };
  }

  if (eduReason) {
    const sharedSchool =
      user.education.find((e) =>
        founder.education.some(
          (fe) => fe.toLowerCase().includes(e.toLowerCase()) || e.toLowerCase().includes(fe.toLowerCase())
        )
      ) || (eduReason.detail.includes("IIT") ? "the IIT ecosystem" : "the alumni network");
    return {
      type: "education",
      line: `Fellow builder from ${sharedSchool} here — I have been following ${founder.company}'s work on ${founder.companyOneLiner.replace(/\.$/, "").toLowerCase()}.`,
      fact: eduReason.detail
    };
  }

  if (skillReason) {
    const overlapSkills = user.skills.filter((s) =>
      founder.techStack.some((ts) => ts.toLowerCase() === s.toLowerCase())
    );
    const skillText =
      overlapSkills.length > 0
        ? overlapSkills.slice(0, 3).join(", ")
        : user.skills.slice(0, 2).join(" & ");
    return {
      type: "skills",
      line: `I work hands-on with ${skillText} and have been following ${founder.company}'s progress in ${founder.sector}.`,
      fact: skillReason.detail
    };
  }

  return {
    type: "domain",
    line: `I am deeply interested in ${founder.sector} and have been following how ${founder.company} is tackling ${founder.focusAreas[0] || founder.sector}.`,
    fact: `${founder.company} focus: ${founder.focusAreas.slice(0, 2).join(", ")}`
  };
}

export function generateGroundedDraft(
  user: UserProfile,
  match: RankedMatch,
  tone: EmailTone = "concise_founder"
): DraftEmail {
  const { founder } = match;
  const senderName = user.name?.trim() || "Aarav";
  const targetRole = user.targetRoles[0] || "Founding Full-Stack Engineer";
  const connection = pickSharedConnection(user, match);

  const overlapSkills = user.skills.filter((s) =>
    founder.techStack.some((ts) => ts.toLowerCase() === s.toLowerCase())
  );
  const highlightedSkills =
    overlapSkills.length > 0
      ? overlapSkills.slice(0, 3).join(", ")
      : user.skills.slice(0, 3).join(", ") || "TypeScript, React, and Python";

  const topProject =
    user.projects.find((p) => p.trim().length > 0) ||
    `built full-stack ${user.interests[0] || founder.sector} prototypes end-to-end`;

  const pastExpLine =
    user.pastCompanies.length > 0
      ? `Previously, I worked at ${user.pastCompanies[0]} and`
      : "Recently, I";

  const usedFacts: string[] = [
    connection.fact,
    `Target role: ${targetRole}`,
    `Skills cited: ${highlightedSkills}`,
    `Company context: ${founder.company} (${founder.stage}, ${founder.city})`
  ];

  if (user.projects.length > 0) {
    usedFacts.push(`Project cited: ${topProject}`);
  }

  let subject = "";
  let body = "";

  if (tone === "builder_led") {
    subject = `${highlightedSkills.split(",")[0].trim()} builder -> ${founder.company} (${targetRole})`;
    body = [
      `Hi ${founder.firstName},`,
      ``,
      `${connection.line}`,
      ``,
      `${pastExpLine} ${topProject.charAt(0).toLowerCase() + topProject.slice(1).replace(/\.$/, "")}. Seeing ${founder.company} build around ${founder.techStack.slice(0, 3).join(", ")}, I felt there is strong overlap with how I like to ship.`,
      ``,
      `I am looking for a high-ownership ${targetRole} role where I can ship product end-to-end from day one. Would love to share a quick 2-minute demo or collaborate on a small problem for ${founder.company} if you are open to a chat this week.`,
      ``,
      `Best,`,
      `${senderName}`,
      user.headline ? `${user.headline}` : ""
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
  } else if (tone === "alumni_angle") {
    subject = `${user.education[0] || "Builder"} note on ${founder.company}`;
    body = [
      `Hi ${founder.firstName},`,
      ``,
      `${connection.line}`,
      ``,
      `What stands out to me about ${founder.company} is ${founder.whyWorkHere.charAt(0).toLowerCase() + founder.whyWorkHere.slice(1).replace(/\.$/, "")}. With hands-on experience in ${highlightedSkills}${user.pastCompanies[0] ? ` and prior work at ${user.pastCompanies[0]}` : ""}, I would love to contribute directly to your engineering & product roadmap.`,
      ``,
      `Open to a brief 10-minute call if you are adding builders to the ${founder.city} team?`,
      ``,
      `Warm regards,`,
      `${senderName}`
    ].join("\n");
  } else {
    // concise_founder
    subject = `Building in ${founder.focusAreas[0] || founder.sector} — ${senderName} x ${founder.company}`;
    body = [
      `Hi ${founder.firstName},`,
      ``,
      `${connection.line}`,
      ``,
      `I am a ${targetRole} working primarily with ${highlightedSkills}. ${pastExpLine} ${topProject.charAt(0).toLowerCase() + topProject.slice(1).replace(/\.$/, "")}.`,
      ``,
      `I would love to explore contributing to ${founder.company}'s ${founder.stage === "Seed" || founder.stage === "Series A" ? "early engineering team" : "product engineering efforts"} in ${founder.city}. Happy to send over shipped links or take on a quick trial task — would you have 10 minutes this week?`,
      ``,
      `Best,`,
      `${senderName}`
    ].join("\n");
  }

  return {
    founderId: founder.id,
    subject,
    body,
    tone,
    usedFacts,
    generatorMode: "grounded_nlg"
  };
}

export async function generateEmailWithOptionalOllama(
  user: UserProfile,
  match: RankedMatch,
  tone: EmailTone,
  useLocalOllama: boolean
): Promise<DraftEmail> {
  const deterministic = generateGroundedDraft(user, match, tone);
  if (!useLocalOllama) {
    return deterministic;
  }

  const ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL || "llama3.2";

  const prompt = [
    "Write a concise, genuine cold email (under 130 words) from a candidate to an Indian startup founder.",
    "STRICT RULE: Only use facts listed below. Never invent metrics, companies, degrees, or achievements.",
    `Tone: ${tone}`,
    `Candidate: ${user.name}, Headline: ${user.headline}, Location: ${user.location}`,
    `Candidate Education: ${user.education.join(", ") || "Not specified"}`,
    `Candidate Past Companies: ${user.pastCompanies.join(", ") || "Not specified"}`,
    `Candidate Skills: ${user.skills.join(", ")}`,
    `Candidate Projects: ${user.projects.join("; ") || "None provided"}`,
    `Founder: ${match.founder.name} (${match.founder.role} at ${match.founder.company}, ${match.founder.city})`,
    `Startup: ${match.founder.companyOneLiner}`,
    `Verified Overlap Reasons: ${match.reasons.map((r) => r.detail).join(" | ")}`,
    'Return valid JSON with exactly two keys: {"subject": "...", "body": "..."}'
  ].join("\n");

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`${ollamaUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        format: "json"
      }),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) {
      return deterministic;
    }

    const data = (await res.json()) as { response?: string };
    if (!data.response) return deterministic;

    const parsed = JSON.parse(data.response) as { subject?: string; body?: string };
    if (parsed.subject && parsed.body) {
      return {
        ...deterministic,
        subject: parsed.subject.trim(),
        body: parsed.body.trim(),
        generatorMode: "ollama_local"
      };
    }
    return deterministic;
  } catch {
    // Graceful zero-friction fallback when local Ollama isn't running
    return deterministic;
  }
}

import { NextRequest, NextResponse } from "next/server";
import dns from "node:dns/promises";
import { MxVerificationResult } from "@/types";

function generateEmailPermutations(
  firstName: string,
  lastName: string,
  domain: string
): string[] {
  const f = firstName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = lastName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const d = domain.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];

  if (!f || !d) return [];

  const candidates = [`${f}@${d}`];
  if (l) {
    candidates.push(`${f}.${l}@${d}`);
    candidates.push(`${f[0]}${l}@${d}`);
    candidates.push(`${f}${l[0]}@${d}`);
    candidates.push(`${f[0]}.${l}@${d}`);
    candidates.push(`${f}_${l}@${d}`);
  }
  return Array.from(new Set(candidates));
}

function inferMailProvider(mxHosts: string[]): string {
  const joined = mxHosts.join(" ").toLowerCase();
  if (joined.includes("google") || joined.includes("aspmx")) return "Google Workspace";
  if (joined.includes("outlook") || joined.includes("protection.outlook")) return "Microsoft 365";
  if (joined.includes("zoho")) return "Zoho Mail";
  if (joined.includes("proton")) return "Proton Mail";
  if (joined.includes("mimecast") || joined.includes("barracuda")) return "Enterprise Security Gateway";
  return mxHosts.length > 0 ? "Custom / Other MX" : "No MX found";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const firstName = String(body?.firstName || "founder").trim();
    const lastName = String(body?.lastName || "").trim();
    const rawDomain = String(body?.domain || "").trim();

    const domain = rawDomain
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0]
      .trim();

    if (!domain || !domain.includes(".")) {
      return NextResponse.json(
        { error: "Please provide a valid startup domain (e.g., sarvam.ai)." },
        { status: 400 }
      );
    }

    const patternCandidates = generateEmailPermutations(firstName, lastName, domain);
    const emailCandidate = patternCandidates[0] || `${firstName.toLowerCase()}@${domain}`;

    try {
      const records = await dns.resolveMx(domain);
      const sorted = records
        .sort((a, b) => a.priority - b.priority)
        .map((r) => r.exchange);

      const result: MxVerificationResult = {
        domain,
        emailCandidate,
        hasMx: sorted.length > 0,
        mxHosts: sorted,
        providerHint: inferMailProvider(sorted),
        patternCandidates,
        checkedAt: new Date().toISOString()
      };

      return NextResponse.json(result);
    } catch (dnsErr) {
      const result: MxVerificationResult = {
        domain,
        emailCandidate,
        hasMx: false,
        mxHosts: [],
        providerHint: "DNS MX lookup failed or domain has no MX",
        patternCandidates,
        checkedAt: new Date().toISOString(),
        error: dnsErr instanceof Error ? dnsErr.message : "MX lookup error"
      };
      return NextResponse.json(result);
    }
  } catch {
    return NextResponse.json({ error: "Invalid verification request." }, { status: 400 });
  }
}

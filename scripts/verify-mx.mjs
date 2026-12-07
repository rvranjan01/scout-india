import dns from "node:dns/promises";

const SAMPLE_DOMAINS = [
  "sarvam.ai",
  "composio.dev",
  "bolna.ai",
  "neysa.ai",
  "nurix.ai",
  "floworks.ai",
  "clueso.io",
  "postman.com",
  "browserstack.com",
  "hasura.io",
  "appsmith.com",
  "atlan.com",
  "sprinto.com",
  "razorpay.com",
  "zerodha.com"
];

function inferProvider(hosts) {
  const joined = hosts.join(" ").toLowerCase();
  if (joined.includes("google") || joined.includes("aspmx")) return "Google Workspace";
  if (joined.includes("outlook") || joined.includes("protection.outlook")) return "Microsoft 365";
  if (joined.includes("zoho")) return "Zoho Mail";
  return hosts.length ? "Custom / Other MX" : "None";
}

async function main() {
  console.log("Checking live DNS MX records for curated Indian startup domains ($0 cost)...\n");
  for (const domain of SAMPLE_DOMAINS) {
    try {
      const mx = await dns.resolveMx(domain);
      const hosts = mx.sort((a, b) => a.priority - b.priority).map((r) => r.exchange);
      console.log(`✔ ${domain.padEnd(18)} | ${inferProvider(hosts).padEnd(18)} | ${hosts[0] || ""}`);
    } catch (err) {
      console.log(`✖ ${domain.padEnd(18)} | Lookup failed (${err.code || err.message})`);
    }
  }
}

main();

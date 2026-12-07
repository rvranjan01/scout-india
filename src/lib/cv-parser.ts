import { UserProfile } from "@/types";

const KNOWN_SKILLS = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Go",
  "Rust",
  "Java",
  "C++",
  "React",
  "Next.js",
  "Node.js",
  "FastAPI",
  "Express",
  "Vue.js",
  "Tailwind CSS",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "GraphQL",
  "REST APIs",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Linux",
  "LLMs",
  "AI Agents",
  "PyTorch",
  "Transformers",
  "RAG",
  "LangChain",
  "MCP",
  "Computer Vision",
  "Voice AI",
  "WebRTC",
  "WebSockets",
  "FFmpeg",
  "SQL",
  "Kafka",
  "React Native",
  "Flutter",
  "Product Management",
  "UI/UX",
  "Figma",
  "Growth",
  "System Design",
  "Git"
];

const KNOWN_INSTITUTIONS = [
  "IIT Bombay",
  "IIT Madras",
  "IIT Delhi",
  "IIT Kharagpur",
  "IIT Roorkee",
  "IIT Kanpur",
  "IIT Guwahati",
  "IIT Hyderabad",
  "IIT BHU",
  "BITS Pilani",
  "BITS Goa",
  "BITS Hyderabad",
  "IIIT Hyderabad",
  "IIIT Bangalore",
  "IIIT Delhi",
  "NIT Trichy",
  "NIT Surathkal",
  "NIT Warangal",
  "NIT",
  "IIM Ahmedabad",
  "IIM Bangalore",
  "IIM Calcutta",
  "ISB",
  "DTU",
  "NSUT",
  "VIT",
  "SRM",
  "PES University",
  "RVCE",
  "Manipal",
  "CEG Chennai",
  "Jadavpur University",
  "Delhi University",
  "Mumbai University",
  "Stanford",
  "Columbia",
  "NTU Singapore",
  "B.Tech",
  "M.Tech",
  "B.E.",
  "MBA",
  "Computer Science"
];

const KNOWN_COMPANIES = [
  "Flipkart",
  "Swiggy",
  "Zomato",
  "Razorpay",
  "BrowserStack",
  "Postman",
  "Zerodha",
  "Groww",
  "CRED",
  "Zepto",
  "PhonePe",
  "Paytm",
  "Meesho",
  "Ola",
  "Atlassian",
  "Google",
  "Microsoft",
  "Amazon",
  "Adobe",
  "Goldman Sachs",
  "Rubrik",
  "Coinbase",
  "Twitter",
  "Cisco",
  "IBM Research",
  "Freshworks",
  "Zoho",
  "Sprinklr",
  "Tata 1mg",
  "Cult.fit",
  "McKinsey",
  "Housing.com",
  "Hasura",
  "Appsmith",
  "Atlan",
  "TCS",
  "Infosys",
  "Wipro",
  "Accenture"
];

const KNOWN_INTERESTS = [
  "AI Agents",
  "Consumer AI",
  "Developer Tools",
  "B2B SaaS",
  "Fintech",
  "Voice AI",
  "Open Source",
  "Product Engineering",
  "UI/UX",
  "Creator Economy",
  "SpaceTech",
  "DeepTech",
  "Climate Tech",
  "HealthTech",
  "Payments Infrastructure",
  "Data Infrastructure",
  "Early-Stage Startups",
  "Agentic Workflows",
  "Growth",
  "Careers"
];

const INDIAN_CITIES = [
  "Bengaluru",
  "Bangalore",
  "Mumbai",
  "Delhi",
  "New Delhi",
  "Gurugram",
  "Gurgaon",
  "Noida",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Remote"
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchDictionary(text: string, dictionary: string[]): string[] {
  const found: string[] = [];
  for (const item of dictionary) {
    const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escapeRegex(item)}($|[^a-zA-Z0-9])`, "i");
    if (pattern.test(text)) {
      found.push(item);
    }
  }
  return Array.from(new Set(found));
}

function extractSectionLines(text: string, headings: string[]): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const stopHeadings = [
    "experience",
    "work experience",
    "education",
    "skills",
    "technical skills",
    "projects",
    "interests",
    "achievements",
    "certifications",
    "summary",
    "publications"
  ];

  const collected: string[] = [];
  let active = false;

  for (const line of lines) {
    const clean = line.toLowerCase().replace(/[:\-_]/g, "").trim();
    if (headings.includes(clean)) {
      active = true;
      continue;
    }
    if (active && stopHeadings.includes(clean) && !headings.includes(clean)) {
      active = false;
    }
    if (active) {
      collected.push(line);
    }
  }
  return collected;
}

export function extractProfileFromText(
  rawText: string,
  fileName?: string
): Partial<UserProfile> {
  const normalized = rawText.replace(/\t/g, " ").trim();
  const lines = normalized
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Name guess: first short line without email/URL/digits
  const firstCandidate = lines.slice(0, 4).find(
    (l) =>
      l.length >= 3 &&
      l.length <= 45 &&
      !l.includes("@") &&
      !l.includes("http") &&
      !/\d{4}/.test(l) &&
      l.split(/\s+/).length <= 4
  );

  const emailMatch = normalized.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const cityMatches = matchDictionary(normalized, INDIAN_CITIES);
  const city = cityMatches[0] === "Bangalore" ? "Bengaluru" : cityMatches[0] || "Bengaluru";

  const skills = matchDictionary(normalized, KNOWN_SKILLS);
  const education = matchDictionary(normalized, KNOWN_INSTITUTIONS);
  const pastCompanies = matchDictionary(normalized, KNOWN_COMPANIES);
  const interests = matchDictionary(normalized, KNOWN_INTERESTS);

  // Also grab project bullets if a Projects section exists
  const projectLines = extractSectionLines(normalized, ["projects", "key projects", "selected projects"])
    .filter((l) => l.length > 12)
    .slice(0, 4)
    .map((l) => l.replace(/^[•\-*]\s*/, ""));

  // Infer target roles
  const targetRoles: string[] = [];
  if (/full[- ]?stack/i.test(normalized) || (skills.includes("React") && skills.includes("Node.js"))) {
    targetRoles.push("Founding Full-Stack Engineer");
  }
  if (/ai|llm|agent|ml|pytorch/i.test(normalized)) {
    targetRoles.push("AI / Agentic Engineer");
  }
  if (/product/i.test(normalized)) {
    targetRoles.push("Product Engineer");
  }
  if (targetRoles.length === 0) {
    targetRoles.push("Founding Software Engineer");
  }

  return {
    name: firstCandidate || "",
    email: emailMatch ? emailMatch[0] : "",
    location: city,
    targetRoles,
    education: education.length > 0 ? education : [],
    pastCompanies: pastCompanies.length > 0 ? pastCompanies : [],
    skills: skills.length > 0 ? skills : [],
    interests: interests.length > 0 ? interests : [],
    projects: projectLines,
    cvFileName: fileName
  };
}

export const SAMPLE_USER_PROFILE: UserProfile = {
  name: "Aarav Sharma",
  headline: "Full-Stack & AI Systems Builder | Ex-Flipkart Intern | IIT Bombay",
  email: "aarav.sharma.test@example.com",
  location: "Bengaluru",
  targetRoles: ["Founding Full-Stack Engineer", "AI / Product Engineer"],
  education: ["IIT Bombay", "B.Tech Computer Science"],
  pastCompanies: ["Flipkart", "Early-stage SaaS Startup"],
  skills: [
    "TypeScript",
    "Next.js",
    "React",
    "Python",
    "Node.js",
    "PostgreSQL",
    "LLMs",
    "AI Agents",
    "Tailwind CSS",
    "Docker"
  ],
  interests: [
    "AI Agents",
    "Developer Tools",
    "B2B SaaS",
    "Consumer AI",
    "Open Source",
    "Product Engineering"
  ],
  projects: [
    "Built an open-source multi-agent PR reviewer in TypeScript + Python with 400+ GitHub stars",
    "Shipped a zero-latency voice workflow prototype using WebRTC and open-weight models"
  ],
  whyStartups:
    "I want high-ownership 0-to-1 engineering work directly with founders shipping AI-native products and developer tools out of India.",
  cvFileName: "Aarav_Sharma_CV_Sample.pdf"
};

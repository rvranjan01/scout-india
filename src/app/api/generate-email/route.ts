import { NextRequest, NextResponse } from "next/server";
import { INDIAN_STARTUPS_DB } from "@/data/startups";
import { scoreFounderMatch } from "@/lib/matcher";
import { generateEmailWithOptionalOllama } from "@/lib/email-generator";
import { EmailTone, UserProfile } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = body?.user as UserProfile | undefined;
    const founderId = body?.founderId as string | undefined;
    const tone = (body?.tone as EmailTone) || "concise_founder";
    const useLocalOllama = Boolean(body?.useLocalOllama);

    if (!user || !founderId) {
      return NextResponse.json(
        { error: "Missing user profile or founderId." },
        { status: 400 }
      );
    }

    const founder = INDIAN_STARTUPS_DB.find((f) => f.id === founderId);
    if (!founder) {
      return NextResponse.json({ error: "Founder not found." }, { status: 404 });
    }

    const match = scoreFounderMatch(user, founder);
    const draft = await generateEmailWithOptionalOllama(
      user,
      match,
      tone,
      useLocalOllama
    );

    return NextResponse.json({ draft, match });
  } catch (err) {
    console.error("Email generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate email draft." },
      { status: 500 }
    );
  }
}

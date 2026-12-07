import { NextRequest, NextResponse } from "next/server";
import { INDIAN_STARTUPS_DB } from "@/data/startups";
import { rankFounders } from "@/lib/matcher";
import { UserProfile } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = body?.user as UserProfile | undefined;

    if (!user) {
      return NextResponse.json({ error: "Missing user profile." }, { status: 400 });
    }

    const matches = rankFounders(user, INDIAN_STARTUPS_DB);
    return NextResponse.json({ matches, total: matches.length });
  } catch {
    return NextResponse.json({ error: "Failed to rank founders." }, { status: 500 });
  }
}

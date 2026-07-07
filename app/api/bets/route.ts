import { NextResponse } from "next/server";
import { createBet, listBets } from "@/lib/bets";
import type { Pick } from "@/lib/types";

export async function GET() {
  try {
    const bets = await listBets();
    return NextResponse.json({ bets });
  } catch (error) {
    console.error("GET /api/bets failed:", error);
    return NextResponse.json({ error: "Could not load bets." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      pick?: string;
      stake?: string;
      score?: string;
    };

    const name = body.name?.trim();
    const stake = body.stake?.trim();
    const pick = body.pick as Pick | undefined;
    const score = body.score?.trim();

    if (!name || !stake || (pick !== "Egypt" && pick !== "Argentina")) {
      return NextResponse.json(
        { error: "Name, pick, and stake are required." },
        { status: 400 },
      );
    }

    const bet = await createBet({ name, pick, stake, score });
    return NextResponse.json({ bet }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bets failed:", error);
    return NextResponse.json({ error: "Could not save bet." }, { status: 500 });
  }
}

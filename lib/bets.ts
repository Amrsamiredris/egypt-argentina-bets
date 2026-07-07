import { readBets, saveBets } from "./store";
import type { Bet, Pick } from "./types";

export async function listBets(): Promise<Bet[]> {
  return readBets();
}

export async function createBet(input: {
  name: string;
  pick: Pick;
  stake: string;
  score?: string;
}): Promise<Bet> {
  const bets = await readBets();
  const bet: Bet = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    pick: input.pick,
    stake: input.stake.trim(),
    createdAt: new Date().toISOString(),
  };

  if (input.score?.trim()) {
    bet.score = input.score.trim();
  }

  bets.push(bet);
  await saveBets(bets);
  return bet;
}

export async function removeBet(id: string): Promise<boolean> {
  const bets = await readBets();
  const next = bets.filter((bet) => bet.id !== id);
  if (next.length === bets.length) return false;
  await saveBets(next);
  return true;
}

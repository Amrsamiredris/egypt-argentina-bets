import { promises as fs } from "fs";
import path from "path";
import type { Bet } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "bets.json");

async function ensureFile(): Promise<Bet[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Bet[];
  } catch {
    return [];
  }
}

export async function getLocalBets(): Promise<Bet[]> {
  return ensureFile();
}

export async function writeLocalBets(bets: Bet[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(bets, null, 2), "utf8");
}

export async function addLocalBet(bet: Bet): Promise<Bet> {
  const bets = await ensureFile();
  bets.push(bet);
  await writeLocalBets(bets);
  return bet;
}

export async function deleteLocalBet(id: string): Promise<boolean> {
  const bets = await ensureFile();
  const next = bets.filter((bet) => bet.id !== id);
  if (next.length === bets.length) return false;
  await writeLocalBets(next);
  return true;
}

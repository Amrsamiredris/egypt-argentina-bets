export type Pick = "Egypt" | "Argentina";

export interface Bet {
  id: string;
  name: string;
  pick: Pick;
  stake: string;
  score?: string;
  createdAt: string;
}

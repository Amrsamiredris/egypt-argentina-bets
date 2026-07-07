import { list, put } from "@vercel/blob";
import type { Bet } from "./types";
import { getLocalBets, writeLocalBets } from "./local-store";

const BLOB_NAME = "egypt-argentina-bets.json";

function blobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function readBets(): Promise<Bet[]> {
  if (!blobEnabled()) {
    return getLocalBets();
  }

  try {
    const { blobs } = await list({ prefix: BLOB_NAME });
    const file = blobs.find((entry) => entry.pathname === BLOB_NAME);
    if (!file) return [];

    const response = await fetch(file.url, { cache: "no-store" });
    if (!response.ok) return [];
    return (await response.json()) as Bet[];
  } catch {
    return [];
  }
}

export async function saveBets(bets: Bet[]): Promise<void> {
  if (!blobEnabled()) {
    await writeLocalBets(bets);
    return;
  }

  await put(BLOB_NAME, JSON.stringify(bets), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

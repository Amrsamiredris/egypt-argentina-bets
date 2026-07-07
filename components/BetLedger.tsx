"use client";

import { useCallback, useEffect, useState } from "react";
import type { Bet, Pick } from "@/lib/types";

const DISCLAIMER = "Disclaimer: Just a joke — we do halal stuff 😄";

function SalahAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <circle cx="50" cy="55" r="34" fill="#c9946b" />
      <path
        d="M18 40 Q50 5 82 40 Q82 20 50 15 Q18 20 18 40 Z"
        fill="#0a0a0a"
      />
      <circle cx="38" cy="55" r="4.5" fill="#1a1a1a" />
      <circle cx="62" cy="55" r="4.5" fill="#1a1a1a" />
      <path
        d="M35 72 Q50 82 65 72"
        stroke="#1a1a1a"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M30 48 Q38 43 46 48"
        stroke="#1a1a1a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M54 48 Q62 43 70 48"
        stroke="#1a1a1a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="20" y="86" width="60" height="14" rx="3" fill="var(--egypt-red)" />
      <text
        x="50"
        y="96"
        fontSize="9"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Courier New"
        fontWeight="bold"
      >
        MO
      </text>
    </svg>
  );
}

function MessiAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <circle cx="50" cy="55" r="34" fill="#d9a878" />
      <path
        d="M20 42 Q50 12 80 42 Q78 25 50 22 Q22 25 20 42 Z"
        fill="#3b2a1a"
      />
      <circle cx="38" cy="55" r="4.5" fill="#1a1a1a" />
      <circle cx="62" cy="55" r="4.5" fill="#1a1a1a" />
      <path
        d="M36 73 Q50 80 64 73"
        stroke="#1a1a1a"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M30 48 Q38 44 46 48"
        stroke="#1a1a1a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M54 48 Q62 44 70 48"
        stroke="#1a1a1a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="20" y="86" width="60" height="14" rx="3" fill="var(--arg-blue)" />
      <text
        x="50"
        y="96"
        fontSize="9"
        textAnchor="middle"
        fill="#123a5e"
        fontFamily="Courier New"
        fontWeight="bold"
      >
        LEO
      </text>
    </svg>
  );
}

export default function BetLedger() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [currentPick, setCurrentPick] = useState<Pick | null>(null);
  const [name, setName] = useState("");
  const [stake, setStake] = useState("");

  const [adminMode, setAdminMode] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState<string | null>(null);

  const ready = Boolean(currentPick && name.trim() && stake.trim());

  const loadBets = useCallback(async () => {
    try {
      const response = await fetch("/api/bets", { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load");
      const data = (await response.json()) as { bets: Bet[] };
      setBets(data.bets);
      setError(null);
    } catch {
      setError("Could not load the ledger. Refresh to try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const seen = localStorage.getItem("bet-ledger-welcomed");
    if (!seen) setShowModal(true);

    loadBets();
    const interval = setInterval(loadBets, 15000);
    return () => clearInterval(interval);
  }, [loadBets]);

  function dismissModal() {
    localStorage.setItem("bet-ledger-welcomed", "1");
    setShowModal(false);
  }

  async function submitBet() {
    if (!ready || !currentPick) return;

    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/bets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), pick: currentPick, stake: stake.trim() }),
      });

      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error || "Save failed");
      }

      setName("");
      setStake("");
      setCurrentPick(null);
      await loadBets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save bet.");
    } finally {
      setSaving(false);
    }
  }

  function toggleAdmin() {
    if (adminMode) {
      setAdminMode(false);
      setAdminPasscode(null);
      return;
    }

    const code = prompt("Admin passcode:");
    if (!code) return;

    setAdminPasscode(code);
    setAdminMode(true);
  }

  async function deleteBet(id: string) {
    if (!adminMode || !adminPasscode) return;
    if (!confirm("Delete this bet permanently?")) return;

    try {
      const response = await fetch(`/api/bets/${id}`, {
        method: "DELETE",
        headers: { "x-admin-passcode": adminPasscode },
      });

      if (response.status === 401) {
        alert("Wrong passcode.");
        setAdminMode(false);
        setAdminPasscode(null);
        return;
      }

      if (!response.ok) throw new Error("Delete failed");
      await loadBets();
    } catch {
      alert("Could not delete bet. Try again.");
    }
  }

  return (
    <>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-5">
          <div
            className="w-full max-w-[420px] rounded-md border-[3px] border-[var(--ink)] bg-[var(--paper)] p-8 text-center shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
          >
            <div className="mb-2.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[3px] text-[#888] uppercase">
              — Entry Confirmed —
            </div>
            <h2 id="welcome-title" className="mb-3.5 text-[22px] font-bold">
              You&apos;re now betting on Amr Samir&apos;s platform
            </h2>
            <p className="mb-2.5 text-sm leading-relaxed text-[#333]">
              Egypt 🇪🇬 vs Argentina 🇦🇷 — World Cup 2026, USA.
            </p>
            <p className="mb-2.5 text-sm leading-relaxed text-[#333]">
              Place your pick below, log your stake, and may the better prediction win.
            </p>
            <div className="my-4 rounded border border-dashed border-[#d8bd5a] bg-[#fff6dd] px-2.5 py-2 text-xs leading-relaxed text-[#7a5c00]">
              {DISCLAIMER}
            </div>
            <button
              type="button"
              onClick={dismissModal}
              className="mt-2 cursor-pointer rounded bg-[var(--ink)] px-7 py-3 text-[15px] font-bold tracking-wide text-white hover:bg-[#333]"
            >
              Enter the Bet
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[960px] px-5 pt-8 pb-[60px]">
        <header className="mb-2.5 text-center text-white">
          <div className="font-[family-name:var(--font-mono)] text-xs tracking-[3px] uppercase opacity-85">
            Friendly Wager · Not Affiliated With FIFA
          </div>
          <h1 className="my-1.5 text-[clamp(28px,5vw,46px)] font-bold text-shadow-sm">
            EGYPT 🇪🇬 vs 🇦🇷 ARGENTINA
          </h1>
          <div className="font-[family-name:var(--font-mono)] text-[13px] opacity-90">
            FIFA WORLD CUP 2026 · UNITED STATES · GROUP STAGE FRIENDLY BET
          </div>
        </header>

        <div className="relative mt-[26px] rounded border-2 border-[var(--ink)] bg-[var(--paper)] p-[26px] shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex-1 text-center">
              <div className="relative mx-auto mb-3 h-[73px] w-[110px] overflow-hidden border border-black/25 shadow-md">
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--egypt-red)] from-0% via-white via-[33.3%] to-[33.3%] to-[var(--egypt-black)] to-[66.6%]" />
                <div className="absolute top-[33.3%] left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--egypt-gold)] shadow-[0_0_0_2px_rgba(0,0,0,0.15)]" />
              </div>
              <div className="mb-0.5 text-xl font-bold text-[var(--egypt-red)]">EGYPT</div>
              <div className="relative mt-1.5 h-[130px]">
                <div className="avatar-bounce absolute bottom-0 left-1/2 h-[76px] w-[76px] -translate-x-1/2">
                  <SalahAvatar />
                </div>
              </div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#444]">
                M. SALAH — #11
              </div>
            </div>

            <div className="px-1.5 font-[family-name:var(--font-mono)] text-[22px] font-bold text-[#555]">
              VS
            </div>

            <div className="flex-1 text-center">
              <div className="relative mx-auto mb-3 h-[73px] w-[110px] overflow-hidden border border-black/25 shadow-md">
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--arg-blue)] from-0% via-[var(--arg-white)] via-[33.3%] to-[33.3%] to-[var(--arg-blue)] to-[66.6%]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[56%] text-lg text-[#F6B40E] drop-shadow-sm">
                  ☀
                </div>
              </div>
              <div className="mb-0.5 text-xl font-bold text-[#3d6fa3]">ARGENTINA</div>
              <div className="relative mt-1.5 h-[130px]">
                <div className="avatar-bounce-delay absolute bottom-0 left-1/2 h-[76px] w-[76px] -translate-x-1/2">
                  <MessiAvatar />
                </div>
              </div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#444]">
                L. MESSI — #10
              </div>
            </div>
          </div>

          <div className="mb-[18px] rounded border border-dashed border-[#d8bd5a] bg-[#fff6dd] px-3 py-2 text-center text-[12.5px] text-[#7a5c00]">
            {DISCLAIMER}
          </div>

          <div className="mb-5 rounded bg-[var(--ink)] px-3.5 py-3.5 text-center font-[family-name:var(--font-mono)] text-sm tracking-wide text-[var(--paper)]">
            BETS LOGGED
            <span className="mt-1 block text-[22px] font-bold">{bets.length}</span>
          </div>

          <div className="my-5 border-t border-b border-dashed border-[var(--line)] py-4 text-sm leading-relaxed">
            <b>How it works:</b> Pick a side, enter your name and stake, submit. Everyone
            sees the same ledger. Download an Excel file anytime with the{" "}
            <b>Export Excel</b> button. <b>Settlement</b> happens after the match.
          </div>

          {error && (
            <div className="mb-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          )}

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mb-[18px] w-full rounded border-2 border-[var(--ink)] px-3 py-2.5 text-[15px]"
          />

          <div className="mb-[18px] flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => setCurrentPick("Egypt")}
              className={`min-w-[140px] flex-1 cursor-pointer rounded border-2 px-2.5 py-3.5 text-base font-bold transition hover:-translate-y-0.5 hover:shadow-lg ${
                currentPick === "Egypt"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[var(--egypt-red)] bg-white text-[var(--egypt-red)]"
              }`}
            >
              🇪🇬 Egypt to win
            </button>
            <button
              type="button"
              onClick={() => setCurrentPick("Argentina")}
              className={`min-w-[140px] flex-1 cursor-pointer rounded border-2 px-2.5 py-3.5 text-base font-bold transition hover:-translate-y-0.5 hover:shadow-lg ${
                currentPick === "Argentina"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[#3d6fa3] bg-white text-[#3d6fa3]"
              }`}
            >
              🇦🇷 Argentina to win
            </button>
          </div>

          <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
            <label htmlFor="stakeInput" className="font-[family-name:var(--font-mono)] text-[13px]">
              Stake:
            </label>
            <input
              id="stakeInput"
              type="text"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              placeholder="e.g. 50 AED, or 1 dinner"
              className="min-w-[140px] flex-1 rounded border-2 border-[var(--ink)] px-3 py-2.5 text-[15px]"
            />
          </div>

          <button
            type="button"
            onClick={submitBet}
            disabled={!ready || saving}
            className="w-full cursor-pointer rounded border-2 border-[var(--ink)] bg-[var(--egypt-gold)] px-4 py-4 text-[17px] font-bold tracking-wide disabled:cursor-not-allowed disabled:opacity-45"
          >
            {saving ? "Saving…" : "Lock In Bet"}
          </button>

          <div className="mt-6">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
              <h3 className="m-0 font-[family-name:var(--font-mono)] text-[13px] tracking-[2px] uppercase">
                Ledger
              </h3>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/api/export"
                  className="rounded border border-[var(--ink)] px-2 py-1 font-[family-name:var(--font-mono)] text-[11px] no-underline text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
                >
                  Export Excel
                </a>
                <button
                  type="button"
                  onClick={loadBets}
                  className="cursor-pointer rounded border border-[var(--ink)] px-2 py-1 font-[family-name:var(--font-mono)] text-[11px]"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={toggleAdmin}
                  className={`cursor-pointer rounded border border-[var(--ink)] px-2 py-1 font-[family-name:var(--font-mono)] text-[11px] ${
                    adminMode ? "bg-[var(--ink)] text-white" : ""
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            {loading ? (
              <p className="py-2.5 text-[13px] text-[#777] italic">Loading ledger…</p>
            ) : bets.length === 0 ? (
              <p className="py-2.5 text-[13px] text-[#777] italic">
                No bets placed yet — be the first.
              </p>
            ) : (
              <table className="mt-2 w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border-b border-[var(--line)] px-1 py-1.5 text-left font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#666] uppercase">
                      Name
                    </th>
                    <th className="border-b border-[var(--line)] px-1 py-1.5 text-left font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#666] uppercase">
                      Pick
                    </th>
                    <th className="border-b border-[var(--line)] px-1 py-1.5 text-left font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#666] uppercase">
                      Stake
                    </th>
                    {adminMode && (
                      <th className="border-b border-[var(--line)] px-1 py-1.5 text-left font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#666] uppercase">
                        Action
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {bets.map((bet) => (
                    <tr key={bet.id}>
                      <td className="border-b border-dotted border-[var(--line)] px-1 py-2">
                        {bet.name}
                      </td>
                      <td
                        className={`border-b border-dotted border-[var(--line)] px-1 py-2 font-bold ${
                          bet.pick === "Egypt" ? "text-[var(--egypt-red)]" : "text-[#3d6fa3]"
                        }`}
                      >
                        {bet.pick === "Egypt" ? "🇪🇬" : "🇦🇷"} {bet.pick}
                      </td>
                      <td className="border-b border-dotted border-[var(--line)] px-1 py-2">
                        {bet.stake}
                      </td>
                      {adminMode && (
                        <td className="border-b border-dotted border-[var(--line)] px-1 py-2">
                          <button
                            type="button"
                            onClick={() => deleteBet(bet.id)}
                            className="cursor-pointer rounded bg-[#c0392b] px-2 py-1 font-[family-name:var(--font-mono)] text-[11px] text-white hover:bg-[#a93226]"
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <p className="mt-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#888]">
              Synced across everyone who opens this page. Auto-refreshes every 15s.
            </p>
          </div>
        </div>

        <footer className="mt-[30px] text-center font-[family-name:var(--font-mono)] text-[11px] text-white opacity-75">
          AMR SAMIR PLATFORM · FRIENDLY BET LEDGER · NO REAL MONEY PROCESSING · FOR FUN AMONG
          FRIENDS
        </footer>
      </div>
    </>
  );
}

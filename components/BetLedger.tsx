"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { playFootballEntrance, playGoalSound } from "@/lib/football-sound";
import type { Bet, Pick } from "@/lib/types";

const DISCLAIMER = "Disclaimer: Just a joke — we do halal stuff 😄";

function FootballBall({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <circle cx="32" cy="32" r="30" fill="#f5f5f0" stroke="#333" strokeWidth="1.5" />
      <polygon
        points="32,10 38,22 32,28 26,22"
        fill="#222"
      />
      <polygon
        points="32,54 26,42 32,36 38,42"
        fill="#222"
      />
      <polygon
        points="10,32 22,26 28,32 22,38"
        fill="#222"
      />
      <polygon
        points="54,32 42,38 36,32 42,26"
        fill="#222"
      />
      <polygon
        points="16,16 26,20 24,30 14,26"
        fill="#222"
      />
      <polygon
        points="48,16 50,26 40,30 38,20"
        fill="#222"
      />
      <polygon
        points="16,48 14,38 24,34 26,44"
        fill="#222"
      />
      <polygon
        points="48,48 38,44 40,34 50,38"
        fill="#222"
      />
    </svg>
  );
}

function FloatingBalls() {
  const balls = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    left: `${8 + i * 12}%`,
    size: 28 + (i % 3) * 14,
    duration: 14 + i * 3,
    delay: i * 2.2,
  }));

  return (
    <>
      {balls.map((ball) => (
        <FootballBall
          key={ball.id}
          className="floating-ball"
          style={{
            left: ball.left,
            width: ball.size,
            height: ball.size,
            animationDuration: `${ball.duration}s`,
            animationDelay: `${ball.delay}s`,
          }}
        />
      ))}
    </>
  );
}

function SalahAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-lg">
      <circle cx="50" cy="55" r="34" fill="#c9946b" />
      <path d="M18 40 Q50 5 82 40 Q82 20 50 15 Q18 20 18 40 Z" fill="#0a0a0a" />
      <circle cx="38" cy="55" r="4.5" fill="#1a1a1a" />
      <circle cx="62" cy="55" r="4.5" fill="#1a1a1a" />
      <path d="M35 72 Q50 82 65 72" stroke="#1a1a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M30 48 Q38 43 46 48" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M54 48 Q62 43 70 48" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="20" y="86" width="60" height="14" rx="3" fill="var(--egypt-red)" />
      <text x="50" y="96" fontSize="9" textAnchor="middle" fill="#fff" fontFamily="Courier New" fontWeight="bold">
        MO
      </text>
    </svg>
  );
}

function MessiAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-lg">
      <circle cx="50" cy="55" r="34" fill="#d9a878" />
      <path d="M20 42 Q50 12 80 42 Q78 25 50 22 Q22 25 20 42 Z" fill="#3b2a1a" />
      <circle cx="38" cy="55" r="4.5" fill="#1a1a1a" />
      <circle cx="62" cy="55" r="4.5" fill="#1a1a1a" />
      <path d="M36 73 Q50 80 64 73" stroke="#1a1a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M30 48 Q38 44 46 48" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M54 48 Q62 44 70 48" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="20" y="86" width="60" height="14" rx="3" fill="var(--arg-blue)" />
      <text x="50" y="96" fontSize="9" textAnchor="middle" fill="#123a5e" fontFamily="Courier New" fontWeight="bold">
        LEO
      </text>
    </svg>
  );
}

function buildScore(egypt: string, argentina: string): string | undefined {
  const e = egypt.trim();
  const a = argentina.trim();
  if (!e && !a) return undefined;
  if (e && a) return `${e}-${a}`;
  if (e) return `${e}-?`;
  return `?-${a}`;
}

export default function BetLedger() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [goalFlash, setGoalFlash] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [currentPick, setCurrentPick] = useState<Pick | null>(null);
  const [name, setName] = useState("");
  const [stake, setStake] = useState("");
  const [egyptScore, setEgyptScore] = useState("");
  const [argentinaScore, setArgentinaScore] = useState("");

  const [adminMode, setAdminMode] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);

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
    if (soundOn) playFootballEntrance();
    setShowModal(false);
  }

  function replaySound() {
    if (soundOn) playFootballEntrance();
  }

  async function submitBet() {
    if (!ready || !currentPick) return;

    setSaving(true);
    setError(null);

    const score = buildScore(egyptScore, argentinaScore);

    try {
      const response = await fetch("/api/bets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          pick: currentPick,
          stake: stake.trim(),
          score,
        }),
      });

      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error || "Save failed");
      }

      if (soundOn) playGoalSound();
      setGoalFlash(true);
      setTimeout(() => setGoalFlash(false), 800);

      setName("");
      setStake("");
      setEgyptScore("");
      setArgentinaScore("");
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
    <div className="page-bg relative min-h-screen">
      <div className="stadium-light" />
      <FloatingBalls />

      {goalFlash && (
        <div className="goal-flash pointer-events-none fixed inset-0 z-40 bg-[var(--egypt-gold)]" />
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm">
          <div
            className="animate-modal-pop relative w-full max-w-[440px] overflow-hidden rounded-lg border-[3px] border-[var(--ink)] bg-[var(--paper)] p-8 text-center shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
          >
            <div className="absolute -top-8 left-1/2 -translate-x-1/2">
              <FootballBall className="h-16 w-16 animate-bounce" />
            </div>
            <div className="mb-2.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[3px] text-[#888] uppercase">
              — Kick Off —
            </div>
            <h2 id="welcome-title" className="mb-3.5 text-[24px] font-bold">
              You&apos;re now betting on Amr Samir&apos;s platform
            </h2>
            <p className="mb-2 text-sm leading-relaxed text-[#333]">
              Egypt 🇪🇬 vs Argentina 🇦🇷 — World Cup 2026, USA.
            </p>
            <p className="mb-2 text-sm leading-relaxed text-[#333]">
              Pick your winner, optional score prediction, log your stake.
            </p>
            <div className="my-4 rounded border border-dashed border-[#d8bd5a] bg-[#fff6dd] px-2.5 py-2 text-xs leading-relaxed text-[#7a5c00]">
              {DISCLAIMER}
            </div>
            <button
              type="button"
              onClick={dismissModal}
              className="mt-2 w-full cursor-pointer rounded-lg bg-[var(--ink)] px-7 py-3.5 text-[16px] font-bold tracking-wide text-white transition hover:scale-[1.02] hover:bg-[#333] active:scale-[0.98]"
            >
              ⚽ Enter the Stadium
            </button>
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[960px] px-5 pt-8 pb-[60px]">
        <header className="animate-slide-up mb-2.5 text-center text-white">
          <div className="font-[family-name:var(--font-mono)] text-xs tracking-[3px] uppercase opacity-90">
            Friendly Wager · Not Affiliated With FIFA
          </div>
          <h1 className="shimmer-text my-2 text-[clamp(30px,5.5vw,52px)] font-bold drop-shadow-lg">
            EGYPT 🇪🇬 vs 🇦🇷 ARGENTINA
          </h1>
          <div className="font-[family-name:var(--font-mono)] text-[13px] opacity-90">
            FIFA WORLD CUP 2026 · UNITED STATES · GROUP STAGE FRIENDLY BET
          </div>
          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={replaySound}
              className="cursor-pointer rounded-full border border-white/40 bg-white/10 px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] text-white backdrop-blur transition hover:bg-white/20"
            >
              🔊 Stadium Sound
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              className="cursor-pointer rounded-full border border-white/40 bg-white/10 px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] text-white backdrop-blur transition hover:bg-white/20"
            >
              {soundOn ? "Sound On" : "Sound Off"}
            </button>
          </div>
        </header>

        <div
          className="board-pitch animate-slide-up relative mt-[26px] overflow-hidden rounded-lg border-2 border-[var(--ink)] p-[26px] shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
          style={{ animationDelay: "0.15s" }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--egypt-red)] via-[var(--egypt-gold)] to-[var(--arg-blue)]" />

          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex-1 text-center transition-transform duration-300 hover:scale-[1.02]">
              <div className="relative mx-auto mb-3 h-[73px] w-[110px] overflow-hidden rounded-sm border border-black/25 shadow-lg transition hover:shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--egypt-red)] from-0% via-white via-[33.3%] to-[33.3%] to-[var(--egypt-black)] to-[66.6%]" />
                <div className="absolute top-[33.3%] left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--egypt-gold)] shadow-[0_0_0_2px_rgba(0,0,0,0.15)]" />
              </div>
              <div className="mb-0.5 text-xl font-bold text-[var(--egypt-red)]">EGYPT</div>
              <div className="relative mt-1.5 h-[130px]">
                <div className="avatar-bounce absolute bottom-0 left-1/2 h-[80px] w-[80px] -translate-x-1/2">
                  <SalahAvatar />
                </div>
              </div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#444]">
                M. SALAH — #11
              </div>
            </div>

            <div className="vs-badge flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-white font-[family-name:var(--font-mono)] text-lg font-bold text-[#555] shadow-md">
              VS
            </div>

            <div className="flex-1 text-center transition-transform duration-300 hover:scale-[1.02]">
              <div className="relative mx-auto mb-3 h-[73px] w-[110px] overflow-hidden rounded-sm border border-black/25 shadow-lg transition hover:shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--arg-blue)] from-0% via-[var(--arg-white)] via-[33.3%] to-[33.3%] to-[var(--arg-blue)] to-[66.6%]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[56%] text-lg text-[#F6B40E] drop-shadow-sm">
                  ☀
                </div>
              </div>
              <div className="mb-0.5 text-xl font-bold text-[#3d6fa3]">ARGENTINA</div>
              <div className="relative mt-1.5 h-[130px]">
                <div className="avatar-bounce-delay absolute bottom-0 left-1/2 h-[80px] w-[80px] -translate-x-1/2">
                  <MessiAvatar />
                </div>
              </div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#444]">
                L. MESSI — #10
              </div>
            </div>
          </div>

          <div className="mb-[18px] rounded-lg border border-dashed border-[#d8bd5a] bg-[#fff6dd] px-3 py-2 text-center text-[12.5px] text-[#7a5c00]">
            {DISCLAIMER}
          </div>

          <div className="pot-glow mb-5 rounded-lg bg-[var(--ink)] px-3.5 py-4 text-center font-[family-name:var(--font-mono)] text-sm tracking-wide text-[var(--paper)]">
            <span className="text-[11px] tracking-[2px] uppercase opacity-80">Bets Logged</span>
            <span className="mt-1 block text-[28px] font-bold text-[var(--egypt-gold)]">
              {bets.length}
            </span>
          </div>

          <div className="my-5 rounded-lg border border-dashed border-[var(--line)] bg-white/40 px-4 py-4 text-sm leading-relaxed">
            <b>How it works:</b> Pick a side, optionally predict the score, enter your name and
            stake, submit. Everyone sees the same ledger. Hit <b>Export Excel</b> anytime.{" "}
            <b>Settlement</b> after the match.
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          )}

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mb-[18px] w-full rounded-lg border-2 border-[var(--ink)] bg-white px-3 py-2.5 text-[15px] transition focus:border-[var(--egypt-gold)] focus:outline-none"
          />

          <div className="mb-[18px] flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => setCurrentPick("Egypt")}
              className={`min-w-[140px] flex-1 cursor-pointer rounded-lg border-2 px-2.5 py-3.5 text-base font-bold transition duration-200 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] ${
                currentPick === "Egypt"
                  ? "pick-selected-egypt border-[var(--ink)] bg-[var(--egypt-red)] text-white"
                  : "border-[var(--egypt-red)] bg-white text-[var(--egypt-red)]"
              }`}
            >
              🇪🇬 Egypt to win
            </button>
            <button
              type="button"
              onClick={() => setCurrentPick("Argentina")}
              className={`min-w-[140px] flex-1 cursor-pointer rounded-lg border-2 px-2.5 py-3.5 text-base font-bold transition duration-200 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] ${
                currentPick === "Argentina"
                  ? "pick-selected-arg border-[var(--ink)] bg-[#3d6fa3] text-white"
                  : "border-[#3d6fa3] bg-white text-[#3d6fa3]"
              }`}
            >
              🇦🇷 Argentina to win
            </button>
          </div>

          <div className="mb-[18px] rounded-lg border border-[var(--line)] bg-white/60 p-4">
            <label className="mb-3 block font-[family-name:var(--font-mono)] text-[12px] tracking-wide text-[#555] uppercase">
              Predicted Score <span className="normal-case text-[#999]">(optional)</span>
            </label>
            <div className="flex items-center justify-center gap-3">
              <div className="text-center">
                <span className="mb-1 block text-xs font-bold text-[var(--egypt-red)]">Egypt</span>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={egyptScore}
                  onChange={(e) => setEgyptScore(e.target.value)}
                  placeholder="—"
                  className="score-input w-16 rounded-lg border-2 border-[var(--ink)] bg-white px-2 py-2.5 text-center text-lg font-bold"
                />
              </div>
              <span className="pt-5 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#888]">
                –
              </span>
              <div className="text-center">
                <span className="mb-1 block text-xs font-bold text-[#3d6fa3]">Argentina</span>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={argentinaScore}
                  onChange={(e) => setArgentinaScore(e.target.value)}
                  placeholder="—"
                  className="score-input w-16 rounded-lg border-2 border-[var(--ink)] bg-white px-2 py-2.5 text-center text-lg font-bold"
                />
              </div>
            </div>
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
              className="min-w-[140px] flex-1 rounded-lg border-2 border-[var(--ink)] bg-white px-3 py-2.5 text-[15px] transition focus:border-[var(--egypt-gold)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={submitBet}
            disabled={!ready || saving}
            className="w-full cursor-pointer rounded-lg border-2 border-[var(--ink)] bg-gradient-to-r from-[var(--egypt-gold)] via-[#e8c85a] to-[var(--egypt-gold)] px-4 py-4 text-[17px] font-bold tracking-wide transition hover:scale-[1.01] hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {saving ? "Saving…" : "⚽ Lock In Bet"}
          </button>

          <div className="mt-6">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
              <h3 className="m-0 font-[family-name:var(--font-mono)] text-[13px] tracking-[2px] uppercase">
                Ledger
              </h3>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/api/export"
                  className="rounded-lg border border-[var(--ink)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] no-underline text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-white"
                >
                  Export Excel
                </a>
                <button
                  type="button"
                  onClick={loadBets}
                  className="cursor-pointer rounded-lg border border-[var(--ink)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] transition hover:bg-[var(--ink)] hover:text-white"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={toggleAdmin}
                  className={`cursor-pointer rounded-lg border border-[var(--ink)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] transition ${
                    adminMode ? "bg-[var(--ink)] text-white" : "hover:bg-[var(--ink)] hover:text-white"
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
              <div className="overflow-x-auto">
                <table className="mt-2 w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      {["Name", "Pick", "Score", "Stake", ...(adminMode ? ["Action"] : [])].map(
                        (col) => (
                          <th
                            key={col}
                            className="border-b border-[var(--line)] px-1 py-1.5 text-left font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[#666] uppercase"
                          >
                            {col}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {bets.map((bet, i) => (
                      <tr
                        key={bet.id}
                        className="ledger-row transition hover:bg-white/50"
                        style={{ animationDelay: `${i * 0.05}s` }}
                      >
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
                        <td className="border-b border-dotted border-[var(--line)] px-1 py-2 font-[family-name:var(--font-mono)] text-[#555]">
                          {bet.score || "—"}
                        </td>
                        <td className="border-b border-dotted border-[var(--line)] px-1 py-2">
                          {bet.stake}
                        </td>
                        {adminMode && (
                          <td className="border-b border-dotted border-[var(--line)] px-1 py-2">
                            <button
                              type="button"
                              onClick={() => deleteBet(bet.id)}
                              className="cursor-pointer rounded bg-[#c0392b] px-2 py-1 font-[family-name:var(--font-mono)] text-[11px] text-white transition hover:bg-[#a93226]"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#888]">
              Synced across everyone who opens this page. Auto-refreshes every 15s.
            </p>
          </div>
        </div>

        <footer className="mt-[30px] text-center font-[family-name:var(--font-mono)] text-[11px] text-white opacity-80">
          AMR SAMIR PLATFORM · FRIENDLY BET LEDGER · NO REAL MONEY PROCESSING · FOR FUN AMONG
          FRIENDS
        </footer>
      </div>
    </div>
  );
}

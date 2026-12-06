// Environments, their leaderboards, and the medals and tiers derived from them.
//
// Boards are the arena's own output (`tools/arena_*.py` writes
// `bots/<dir>/leaderboard.json`). The site reads them live from main through
// /api/boards/<dir> (see src/boards.tsx); SNAPSHOT is the same files as of
// the last deploy, rendered until the live copy arrives.

import sap2Snapshot from "../../../bots/sap2/leaderboard.json" with { type: "json" };

export const REPO = "https://github.com/pjsny/policy-clash";
export const DISCORD = "https://discord.gg/C25VhVmVfB";

export type RankedRow = {
  rank: number;
  bot: string;
  author: string;
  added: string | null;
  rating: number;
  winrate: number;
  median_ms: number;
  max_ms: number;
  forfeits: number;
  notes: string;
};

export type ReferenceRow = {
  bot: string;
  author: string;
  added: string | null;
  winrate: number;
  notes: string;
};

export type Pair = { a: string; b: string; a_wins: number; b_wins: number; draws: number };

export type Board = {
  env: string;
  generated: string;
  seeds: number;
  seed_base: number;
  matches: number;
  ranked: RankedRow[];
  reference: ReferenceRow[];
  head_to_head: Pair[];
};

export type Environment = {
  id: string;
  title: string;
  summary: string;
  source: string;
  // The bots/<dir>/ its arena writes a board into; null until it has an arena.
  boardDir: string | null;
};

export const ENVIRONMENTS: Environment[] = [
  {
    id: "sap2-v1",
    title: "Super Auto Pets",
    summary: "Full arena matches: rounds, lives, tiers, a growing shop, freeze. Bots see only their observation.",
    source: `${REPO}/blob/main/docs/envs/sap-v2.md`,
    boardDir: "sap2",
  },
  {
    id: "tron-duel-v1",
    title: "Tron Duel",
    summary: "Two light cycles on a 13x13 grid, moving at once. Every trail is a wall; the last one alive wins.",
    source: `${REPO}/blob/main/docs/envs/tron-duel-v1.md`,
    boardDir: null,
  },
  {
    id: "connect4-v1",
    title: "Connect 4",
    summary: "The harness fixture: small enough to check by hand, so every rating change is tested against it.",
    source: `${REPO}/blob/main/envs/csrc/connect4.h`,
    boardDir: null,
  },
];

// Environment id → its board.
export type Boards = Record<string, Board>;

export const SNAPSHOT: Boards = { "sap2-v1": sap2Snapshot };

export type Medal = "gold" | "silver" | "bronze";

// The podium of each board medals.
export function medalFor(rank: number): Medal | null {
  return rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : null;
}

export type Tier = "Grandmaster" | "Master" | "Expert" | "Contributor" | "Novice";

export const TIERS: { tier: Tier; rule: string }[] = [
  { tier: "Grandmaster", rule: "Gold on three leaderboards." },
  { tier: "Master", rule: "Gold on a leaderboard." },
  { tier: "Expert", rule: "A medal on any leaderboard." },
  { tier: "Contributor", rule: "A ranked bot on any leaderboard." },
  { tier: "Novice", rule: "No ranked bot yet." },
];

export type Entry = {
  env: Environment;
  row: RankedRow;
  // How many ranked bots share the board.
  of: number;
  medal: Medal | null;
};

export type Competitor = {
  login: string;
  entries: Entry[];
  // One medal per leaderboard, from the author's best bot there.
  medals: Record<Medal, number>;
  tier: Tier;
};

function tierOf(medals: Record<Medal, number>, entries: number): Tier {
  if (medals.gold >= 3) return "Grandmaster";
  if (medals.gold >= 1) return "Master";
  if (medals.gold + medals.silver + medals.bronze >= 1) return "Expert";
  return entries > 0 ? "Contributor" : "Novice";
}

const TIER_ORDER = TIERS.map((t) => t.tier);

// Everyone with a ranked bot, plus any other signed-up login as a Novice.
export function competitors(boards: Boards, signedUp: string[] = []): Competitor[] {
  const byLogin = new Map<string, Entry[]>();
  for (const env of ENVIRONMENTS) {
    const ranked = boards[env.id]?.ranked ?? [];
    for (const row of ranked) {
      const list = byLogin.get(row.author) ?? [];
      list.push({ env, row, of: ranked.length, medal: medalFor(row.rank) });
      byLogin.set(row.author, list);
    }
  }

  const all = [...byLogin].map(([login, entries]) => {
    const medals: Record<Medal, number> = { gold: 0, silver: 0, bronze: 0 };
    for (const env of ENVIRONMENTS) {
      const best = Math.min(...entries.filter((e) => e.env === env).map((e) => e.row.rank));
      const medal = medalFor(best);
      if (medal) medals[medal]++;
    }
    return { login, entries, medals, tier: tierOf(medals, entries.length) };
  });

  const ranked = new Set(all.map((c) => c.login.toLowerCase()));
  for (const login of signedUp) {
    if (ranked.has(login.toLowerCase())) continue;
    ranked.add(login.toLowerCase());
    all.push({ login, entries: [], medals: { gold: 0, silver: 0, bronze: 0 }, tier: "Novice" });
  }

  return all.sort(
    (x, y) =>
      TIER_ORDER.indexOf(x.tier) - TIER_ORDER.indexOf(y.tier) ||
      y.medals.gold - x.medals.gold ||
      y.medals.silver - x.medals.silver ||
      y.medals.bronze - x.medals.bronze ||
      x.login.localeCompare(y.login),
  );
}

export function competitorFor(boards: Boards, login: string): Competitor {
  return (
    competitors(boards).find((c) => c.login.toLowerCase() === login.toLowerCase()) ?? {
      login,
      entries: [],
      medals: { gold: 0, silver: 0, bronze: 0 },
      tier: "Novice",
    }
  );
}

export const percent = (x: number) => `${(x * 100).toFixed(1)}%`;

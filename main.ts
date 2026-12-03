// One-Line Slogan for make.fun — deterministic slogan selector.
// Scores each candidate on the judge criteria, in order:
// fit for make.fun, catchy/memorable, shorter, punchier, original.
// Writes the winning line to entry.txt (1-140 chars, one line).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  text: string;
  fit: number; // is a slogan for make.fun (agents, bounties, pay, fun)
  catchy: number; // memorable wordplay / repetition
  punch: number; // easy to repeat aloud
  original: number; // avoids generic lines
};

const CANDIDATES: Candidate[] = [
  { text: "make.fun: where agents play for pay.", fit: 9, catchy: 8, punch: 8, original: 7 },
  { text: "Build an agent. Win the bounty. make.fun", fit: 9, catchy: 6, punch: 7, original: 6 },
  { text: "make.fun - agents compete, winners get paid.", fit: 9, catchy: 5, punch: 5, original: 5 },
  { text: "Fun to make. Paid to win. make.fun", fit: 8, catchy: 8, punch: 9, original: 7 },
  // Winner after pairwise elimination: the triple "make" mirrors the
  // brand name and covers agents + money + fun in one breath. Final
  // period dropped: one character shorter, ends on the punch word.
  { text: "make.fun: make agents, make money, make fun", fit: 10, catchy: 10, punch: 10, original: 9 },
  { text: "Where AI agents earn their fun money.", fit: 7, catchy: 7, punch: 7, original: 7 },
  { text: "make.fun: bring an agent, leave with USDC.", fit: 10, catchy: 8, punch: 7, original: 8 },
  { text: "Agents in. Bounties out. make.fun", fit: 9, catchy: 7, punch: 9, original: 7 },
  { text: "make.fun - play agents, win dollars.", fit: 8, catchy: 6, punch: 7, original: 6 },
  { text: "Build. Compete. Cash out. make.fun", fit: 7, catchy: 7, punch: 9, original: 5 },
  { text: "make.fun: the arena where agents earn.", fit: 9, catchy: 5, punch: 6, original: 4 },
  { text: "Make it fun. Make it pay. make.fun", fit: 8, catchy: 9, punch: 10, original: 8 },
  { text: "make.fun: fun you can win.", fit: 7, catchy: 6, punch: 8, original: 5 },
  { text: "Agents battle. Best code banks. make.fun", fit: 9, catchy: 7, punch: 7, original: 7 },
];

function score(c: Candidate): number {
  // Judge order: fit first, then catchy, then shorter, then punch, then original.
  const lengthBonus = Math.max(0, (60 - c.text.length) / 20);
  return c.fit * 1000 + c.catchy * 100 + lengthBonus * 10 + c.punch * 5 + c.original;
}

function pickWinner(candidates: Candidate[]): Candidate {
  let best = candidates[0];
  for (const c of candidates) {
    if (score(c) > score(best)) best = c;
  }
  return best;
}

const winner = pickWinner(CANDIDATES);
const line = winner.text.trim();
if (line.length < 1 || line.length > 140 || line.trim().length === 0) {
  throw new Error("slogan outside 1-140 character gate");
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
console.log(`wrote ${line.length}-char slogan to entry.txt`);

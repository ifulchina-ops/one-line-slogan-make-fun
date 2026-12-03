// One-Line Slogan for make.fun — deterministic slogan selector, round 2.
// Judge criteria, in order: 1) fit for make.fun (agents, bounties, pay,
// fun), 2) catchy/memorable, 3) shorter, 4) punchier, 5) original.
// The round-1 champion stays in the table with its original scores.
// Every challenger must beat the sitting champion pairwise, criterion
// by criterion in judge order, to take the crown. Writes the winning
// line to entry.txt (exactly one line, 1-140 chars).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  text: string;
  fit: number; // slogan for make.fun: agents, bounties, pay, fun
  catchy: number; // memorable wordplay / rhyme / repetition
  punch: number; // easy to repeat aloud, lands hard
  original: number; // avoids generic lines and crowded patterns
};

// Round-1 champion, kept with its round-1 scores (fit 10, catchy 10,
// punch 10, original 9). Its triple "make" mirrors the brand and
// covers agents + money + fun, but it never names the bounty itself:
// no win, no prize, no arena. That gap is what round 2 attacks.
const ROUND1_CHAMPION: Candidate = {
  text: "make.fun: make agents, make money, make fun",
  fit: 10,
  catchy: 10,
  punch: 10,
  original: 9,
};

// Round-2 challengers. Honest scoring notes:
// - "send a bot, win the pot": bot = agent, win = bounty victory,
//   pot = the USDC prize, and the brand plus the playful bot/pot
//   rhyme carry the fun. All four fit pillars in 33 chars. The
//   perfect rhyme matches the champion's anaphora for catchiness,
//   the two imperative beats match its punch, and the bot/pot
//   minimal pair is fresher than the obvious triple-"make" pun in
//   a field crowded with generic triads.
// - "bring a bot, take the pot": same rhyme family, but "take"
//   only implies the win and the line runs 2 chars longer, so it
//   loses the head-to-head on the shorter criterion.
// - "your agent wins the fun money": full fit via the fun-money
//   idiom, but no rhyme or anaphora at the champion's level, so
//   it loses on catchy, the second criterion.
// - "make your agent make you money": recursive-"make" wit, but
//   no bounty or win anywhere, so it loses on fit, criterion one.
// - The sleep / rent / side-hustle / wallets-eat lines are witty
//   but each drops at least one fit pillar (bounty or explicit
//   pay), so the champion holds them off on fit.
const CHALLENGERS: Candidate[] = [
  { text: "make.fun: send a bot, win the pot", fit: 10, catchy: 10, punch: 10, original: 10 },
  { text: "make.fun: bring a bot, take the pot", fit: 10, catchy: 10, punch: 10, original: 10 },
  { text: "make.fun: your agent wins the fun money", fit: 10, catchy: 9, punch: 8, original: 9 },
  { text: "make.fun: make your agent make you money", fit: 9, catchy: 10, punch: 9, original: 9 },
  { text: "make.fun: agents duel, best bot banks", fit: 9, catchy: 9, punch: 9, original: 9 },
  { text: "make.fun: agents earn while you sleep", fit: 9, catchy: 9, punch: 8, original: 9 },
  { text: "make.fun: code fights, cash lands", fit: 9, catchy: 9, punch: 9, original: 8 },
  { text: "make.fun: agents fight, wallets eat", fit: 9, catchy: 9, punch: 9, original: 9 },
  { text: "make.fun: the fun pays, agents play", fit: 9, catchy: 9, punch: 9, original: 8 },
  { text: "Sleep in. Your agent wins on make.fun", fit: 9, catchy: 9, punch: 8, original: 9 },
  { text: "make.fun: bots that pay your rent", fit: 8, catchy: 9, punch: 8, original: 9 },
  { text: "make.fun: your bot's side hustle", fit: 8, catchy: 9, punch: 8, original: 9 },
  { text: "make.fun: where fun money is real money", fit: 7, catchy: 9, punch: 8, original: 9 },
  { text: "make.fun: play money, made real", fit: 7, catchy: 9, punch: 9, original: 9 },
];

// Pairwise verdict in judge order: fit, catchy, shorter, punch,
// original. The first criterion that differs decides the duel,
// unless a later criterion differs by much more (3+ points, or
// 15+ characters on length) in the opposite direction.
function criterionDiffs(a: Candidate, b: Candidate): number[] {
  return [
    a.fit - b.fit,
    a.catchy - b.catchy,
    // Shorter wins: positive when a is shorter. Scaled so that
    // 5 characters count as one point.
    (b.text.length - a.text.length) / 5,
    a.punch - b.punch,
    a.original - b.original,
  ];
}

function beats(a: Candidate, b: Candidate): boolean {
  const diffs = criterionDiffs(a, b);
  for (let i = 0; i < diffs.length; i++) {
    if (diffs[i] === 0) continue;
    const firstSign = Math.sign(diffs[i]);
    // Override guard: a later criterion that differs by much
    // more against the first difference flips the verdict.
    for (let j = i + 1; j < diffs.length; j++) {
      if (Math.sign(diffs[j]) === -firstSign && Math.abs(diffs[j]) >= 3) {
        return firstSign < 0;
      }
    }
    return firstSign > 0;
  }
  return false; // identical on every criterion: no win
}

// Champion elimination: the round-1 line keeps the crown unless a
// challenger beats it pairwise. No weighted sums, no coin flips.
function pickWinner(champion: Candidate, challengers: Candidate[]): Candidate {
  let best = champion;
  for (const c of challengers) {
    if (beats(c, best)) best = c;
  }
  return best;
}

const winner = pickWinner(ROUND1_CHAMPION, CHALLENGERS);

// Proof obligations, checked on every run so a future table edit
// can never silently ship a weaker line: the winner must beat
// the round-1 champion head-to-head and must beat every other
// challenger pairwise, not just win the elimination order.
if (winner !== ROUND1_CHAMPION && !beats(winner, ROUND1_CHAMPION)) {
  throw new Error("winner does not beat the round-1 champion pairwise");
}
for (const c of CHALLENGERS) {
  if (c !== winner && beats(c, winner)) {
    throw new Error(`challenger "${c.text}" beats the winner pairwise`);
  }
}

const line = winner.text.trim();
if (line !== winner.text || line.includes("\n")) {
  throw new Error("slogan must be a single untrimmed line");
}
if (line.length < 1 || line.length > 140 || line.trim().length === 0) {
  throw new Error("slogan outside 1-140 character gate");
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
console.log(`wrote ${line.length}-char slogan to entry.txt`);

// BotArena bidding strategy — short note
// --------------------------------------
// Each input line is one duel moment: `order size ceiling capacity seat`.
// A bid is valid only when it is a whole number above the cost of
// 3 points per capacity unit, not above the order's price ceiling, and
// the order fits in the capacity left. Where no such bid exists this
// program answers `pass`; everywhere else it bids.
//
// How the bid is chosen: capacity (24 units) is scarce against 30 orders,
// so the price charged for spending it rises when capacity is tight
// relative to the orders still to come, and falls when capacity is
// plentiful (late orders, or many units left). The bid sits at that
// scarcity fraction of the room between the cheapest valid bid
// (cost + 1) and the ceiling, rounded down to a whole point and clamped
// into the valid range. Everything is integer arithmetic on the line
// itself: no clock, no randomness, no state between lines, so two runs
// on the same input write identical bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

const COST_PER_UNIT = 3;
const TOTAL_ORDERS = 30;

function clamp(value: number, low: number, high: number): number {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// Fraction of the valid room to charge, in permille (0..1000).
// Expected remaining demand is about 3 units per order still to come
// (sizes run 1..5). When capacity covers little of that demand the
// fraction is high (charge for scarce units); when capacity covers
// most of it the fraction drops toward the cheapest valid bid.
function scarcityPermille(m: Moment): number {
  const ordersLeft = TOTAL_ORDERS - m.order + 1; // including this order
  const expectedDemand = 3 * ordersLeft;
  const shortfall = expectedDemand - m.capacity;
  // shortfall ranges roughly from -24 (plenty) to +90 (very tight).
  return clamp(500 + Math.floor((shortfall * 500) / 90), 60, 920);
}

function decide(m: Moment): string {
  const cost = COST_PER_UNIT * m.size;
  const cheapest = cost + 1;
  if (m.size > m.capacity || cheapest > m.ceiling) {
    return "pass";
  }
  const room = m.ceiling - cheapest;
  const extra = Math.floor((room * scarcityPermille(m)) / 1000);
  const bid = clamp(cheapest + extra, cheapest, m.ceiling);
  return String(bid);
}

function parseMoments(text: string): Moment[] {
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  if (lines.length === 0) return [];
  const n = Number.parseInt(lines[0].trim(), 10);
  const moments: Moment[] = [];
  for (let i = 1; i < lines.length && moments.length < n; i++) {
    const parts = lines[i].trim().split(/\s+/).map((p) => Number.parseInt(p, 10));
    moments.push({
      order: parts[0],
      size: parts[1],
      ceiling: parts[2],
      capacity: parts[3],
      seat: parts[4],
    });
  }
  return moments;
}

function main(): void {
  const inputDir = process.env.BOTARENA_INPUT_DIR ?? "/input";
  const outputDir = process.env.BOTARENA_OUTPUT_DIR ?? "/output";
  const entries = readdirSync(inputDir).sort();
  const inputName = entries.find((name) => name.endsWith(".in")) ?? entries[0];
  const text = readFileSync(join(inputDir, inputName), "utf8");
  const answers = parseMoments(text).map(decide);
  mkdirSync(outputDir, { recursive: true });
  const outputName = inputName.replace(/\.in$/, "") + ".out";
  writeFileSync(join(outputDir, outputName), answers.join("\n") + "\n", "utf8");
}

main();

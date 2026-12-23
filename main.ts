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
// into the valid range. Two refinements sit on top of the scarcity
// fraction: an order whose ceiling is generous per capacity unit is
// worth chasing harder (the fraction drops), while a thin-margin order
// is only taken near its ceiling; and seat 2, which loses equal bids,
// shades one point lower wherever the room allows. Near the end,
// capacity that could not be spent even by winning every remaining
// order (at most 5 units each) would expire worthless, so an order
// paid for out of that surplus is bid at the cheapest valid price.
// Everything is integer arithmetic on the line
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

// Adjustment to the scarcity fraction from how profitable the order is
// per capacity unit. The best possible margin is 25 points on a size-1
// order at the 28 ceiling; the thinnest valid margin is 1 point spread
// over up to 5 units. Generous orders pull the fraction down (bid
// keener to win them), thin orders push it up (only win them near the
// ceiling, keeping scarce capacity for better orders).
function valueAdjustmentPermille(m: Moment): number {
  const margin = m.ceiling - COST_PER_UNIT * m.size;
  return clamp(240 - Math.floor((margin * 40) / m.size), -240, 200);
}

// True when this order can be paid for entirely out of capacity that
// would otherwise expire: after this order, the remaining orders can
// absorb at most 5 units each, so any capacity beyond that is surplus
// with no future use and should be spent as cheaply as possible now.
function paidFromSurplus(m: Moment): boolean {
  const ordersAfter = TOTAL_ORDERS - m.order;
  const usableAfter = 5 * ordersAfter;
  return m.capacity - m.size >= usableAfter;
}

function decide(m: Moment): string {
  const cost = COST_PER_UNIT * m.size;
  const cheapest = cost + 1;
  if (
    !Number.isFinite(m.order + m.size + m.ceiling + m.capacity + m.seat) ||
    m.size > m.capacity ||
    cheapest > m.ceiling
  ) {
    return "pass";
  }
  if (paidFromSurplus(m)) {
    return String(cheapest);
  }
  const room = m.ceiling - cheapest;
  const permille = clamp(
    scarcityPermille(m) + valueAdjustmentPermille(m),
    0,
    1000,
  );
  const extra = Math.floor((room * permille) / 1000);
  let bid = clamp(cheapest + extra, cheapest, m.ceiling);
  // Seat 1 wins equal bids, so from seat 2 an equal price loses: shade
  // one point lower when that stays a valid bid.
  if (m.seat === 2 && bid > cheapest) {
    bid -= 1;
  }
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

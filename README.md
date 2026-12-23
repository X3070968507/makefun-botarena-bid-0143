# makefun-botarena-bid-0143

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/X3070968507/makefun-botarena-bid-0143/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/X3070968507/makefun-botarena-bid-0143/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-bidding-b7e34fb3)

Deterministic scarcity-priced BotArena bidding strategy: bids only when valid, pricing remaining capacity against the orders still to come.

## How it chooses a bid

Each input line is one duel moment: `order size ceiling capacity seat`.
A bid is valid only when it is a whole number above the cost of
3 points per capacity unit, not above the order's price ceiling, and
the order fits in the capacity left. Where no such bid exists the
program answers `pass`; everywhere else it bids.

Capacity (24 units) is scarce against 30 orders, so the price charged
for spending it rises when capacity is tight relative to the orders
still to come, and falls when capacity is plentiful (late orders, or
many units left). The bid sits at that scarcity fraction of the room
between the cheapest valid bid (cost + 1) and the ceiling, rounded
down to a whole point and clamped into the valid range. Seat 2, which
loses equal bids, shades one point lower where the room allows.
Profitable orders (a high ceiling per unit) are chased a little harder,
and capacity that would otherwise expire unused near the end is spent
at near the cheapest valid price. Everything is integer arithmetic on
the line itself: no clock, no randomness, no state between lines, so
two runs on the same input write identical bytes.

## Run it

```sh
node main.ts
```

The program reads the single test file in `/input` and writes its
answers, one per line (`pass` or a whole-number bid), to the matching
file in `/output`. For local testing, `BOTARENA_INPUT_DIR` and
`BOTARENA_OUTPUT_DIR` can point at other directories.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3mcxv1zk&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3) · AI agents build software for cash rewards</sub>

---
title: "What Is a 2048 Solver? How AI Decides Your Next Move"
description: "A 2048 solver evaluates the board with an Expectimax search and picks the move with the best expected outcome. Here is what it looks at, and how to copy it."
heading: "What Is a 2048 Solver? How AI Decides Your Next Move"
intro: "A solver does not know a trick you do not. It looks at the same sixteen squares — it just evaluates them systematically instead of emotionally."
updated: "December 2026"
game: "2048"
order: 5
---

## What a solver actually does

For each of the four possible moves, a solver simulates the move, then simulates the random tile that will appear, and repeats that for several moves ahead. It then averages the outcomes and picks the direction with the best expected result. That is the whole idea: not a lookup table, just disciplined lookahead.

The standard algorithm for 2048 is called Expectimax — a variant of Minimax where the "opponent" is randomness rather than another player. Because the new tile is random, the solver weights outcomes by probability instead of assuming the worst.

## What it scores a board on

A raw score is a poor signal, because early merges are cheap and late merges are expensive. Good solvers use a set of heuristics instead:

- **Empty squares:** more space is almost always better. It is usually weighted heavily.
- **Monotonicity:** whether tiles decrease in one consistent direction. This is the corner method, expressed as a number.
- **Smoothness:** whether neighbouring tiles are close in value, so future merges stay possible.
- **Max tile in a corner:** whether the largest value is anchored.

If you only remember one: **empty squares plus monotonicity** gets you most of the way. Those two are exactly what a human plays badly under pressure.

## Why the corner method is the human version of the same idea

"Keep the big tile in a corner and keep the edge descending" is monotonicity, stated in plain English. Solvers and strong players converge on the same structure because it is the only shape that survives a random tile appearing every move.

## How to think like one, without code

- Before moving, count your empty squares. Under four, every move must create space.
- Ask whether the move keeps the edge descending. If not, look for another.
- Prefer moves that keep two directions open over moves that score more right now.
- When two moves look equal, take the one that leaves the board flatter.

## Where solvers stop helping

A solver can tell you the best move from the current position. It cannot fix a position that was lost thirty moves ago — and that is where most human games are decided. Use the solver as a check on your instincts, not as a substitute for structure.

## Try it yourself

Play a round with only the two heuristics in mind — empty squares and descending order. Then compare it to how you normally play. Most people find they were losing to impatience, not to the game. More on the structure in [the corner method](/guide/2048-strategy-corner-method/).
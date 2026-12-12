---
title: "2048 Tile Values and Score Chart (Every Number Explained)"
description: "What each tile is worth, how many merges it took to make, why your score tracks your highest tile, and the score you should expect from each milestone."
heading: "2048 Tile Values and Score Chart"
intro: "Every tile in 2048 is a power of two, and every merge pays you exactly the value of the tile it creates. Once you see the pattern, the scoring stops being mysterious."
updated: "December 2026"
game: "2048"
order: 9
---

## The rule behind everything

Each tile is 2 raised to some power. A 2 is 2<sup>1</sup>, a 4 is 2<sup>2</sup>, an 8 is 2<sup>3</sup>, and so on up to 2048, which is 2<sup>11</sup>. When two identical tiles meet, they become the next power of two, and you are awarded that new value as points.

## The table

| Tile | Power | Points when created | Same-value tiles merged to build it |
| --- | --- | --- | --- |
| 4 | 2² | 4 | 2 |
| 8 | 2³ | 8 | 4 |
| 16 | 2⁴ | 16 | 8 |
| 32 | 2⁵ | 32 | 16 |
| 64 | 2⁶ | 64 | 32 |
| 128 | 2⁷ | 128 | 64 |
| 256 | 2⁸ | 256 | 128 |
| 512 | 2⁹ | 512 | 256 |
| 1024 | 2¹⁰ | 1,024 | 512 |
| 2048 | 2¹¹ | 2,048 | 1,024 |
| 4096 | 2¹² | 4,096 | 2,048 |
| 8192 | 2¹³ | 8,192 | 4,096 |

The third column is why score and skill track each other. A single 2048 tile required 1,024 individual 2-tiles to be merged into it, one layer at a time, and each of those layers paid points.

## Why your score roughly equals your highest tile

Every tile is built from smaller ones, and every one of those merges paid out. The result is a clean relationship: the points you have earned sit in the same order of magnitude as your biggest tile, a bit above it, because you also earned points on the discarded leftovers.

So "what is a good score" and "what is a good tile" are almost the same question. Reaching 1024 typically means roughly 15,000–22,000 points; reaching 2048 typically means 30,000–45,000.

## The sixteen-square ceiling

A 4×4 board has sixteen squares. If you could fill every square with a distinct power of two in perfect ascending order, the largest would be 2<sup>16</sup> = 65,536 in the corner. In practice the random 2s and 4s that spawn every move make perfect ordering impossible, which is why the theoretical maximum (131,072 with 2<sup>17</sup>) is unreachable in normal play.

That ceiling is also why board size matters: on a 5×5 board you start from 2<sup>25</sup>, which is why bigger grids reach higher tiles far more easily.

## Three quick facts worth knowing

- **A merge always doubles the value.** There is no bonus, no combo multiplier, no penalty. That makes the game unusually honest: strategy is about reachability, not score tricks.
- **The 4s you spawn are worth double a 2 at the same position.** Same square, twice the points when merged — one small reason runs vary.
- **Score cannot decrease.** Nothing in the game subtracts points, so a "bad" move costs you future points rather than current ones. That is exactly why structure beats tactics.

## What to do with this

Use the table as a target list rather than a curiosity. If you are sitting at 8,000 points, you have built a 512 and you are within reach of 1024 — the remaining gap is usually one repeated mistake, not a lack of knowledge. [The five mistakes](/guide/2048-mistakes/) covers what those are.
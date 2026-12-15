---
title: "2048 vs Threes: What's Actually Different (and Why It Matters)"
seoTitle: "2048 vs Threes — What's Actually Different"
description: "Threes came first, 2048 became famous. The merge rules, the board, the spawning behaviour and the difficulty are all different — here is the honest comparison."
heading: "2048 vs Threes: What's Actually Different"
intro: "They look like the same game with different numbers. They are not: the merge rule alone changes what strategy works."
updated: "December 2026"
game: "2048"
order: 13
---

## The origin story, briefly

**Threes** launched in early 2014, designed by Asher Vollmer with Greg Wohlwend and Jimmy Hinson. **2048** was released weeks later by Gabriele Cirulli, who built it as a small weekend project inspired by Threes and by an earlier clone called 2048 by Saming. Cirulli released it under the MIT license and has always credited Threes. So the relationship is not a secret, and it is not a controversy — it is a well-documented borrowing that the author has never hidden.

## The merge rules are different

This is the part people miss.

- **Threes** merges 1 and 2 into 3, and then only equal multiples of three: 3+3=6, 6+6=12, and so on. A 1 and a 1 do not merge; a 2 and a 2 do not merge. The board starts with 1s and 2s that must be cleared in a specific way.
- **2048** merges anything equal: 2+2=4, 4+4=8, all the way up. A new tile is either 2 or 4.

The consequence is not cosmetic. In Threes, small tiles are a resource you must manage carefully, and a board of 1s and 2s can become stuck in ways 2048 never allows. In 2048, every pair is always potentially mergeable, which is why the corner method works as reliably as it does.

## The board and the target

Both use a 4×4 grid. Threes is played for score in a session with a deck of cards determining the next tile — you can see what is coming. 2048 spawns a random 2 or 4 after every move with no preview, and the stated goal is a single 2048 tile.

## Difficulty and feel

Threes is slower and more deliberate. Because the next card is visible, it rewards planning several moves ahead, and a single careless move is expensive. 2048 is faster, more forgiving move-to-move, and much more dependent on a structural habit than on calculation. Reaching 2048 in 2048 is routine for an experienced player; a high Threes score is a longer grind.

## Why 2048 spread further

Three reasons, all mundane: it shipped free in a browser with no install, the rules fit in one sentence, and the goal number was the name of the game. Threes was a paid mobile app. Accessibility beat design polish in distribution, which is a common outcome and not a judgement on quality.

## Which should you play

- **Want a quick five minutes and a clean skill curve:** 2048.
- **Want a slower puzzle that rewards planning and has no random spawns:** Threes.
- **Want to understand why 2048 strategy works:** play 2048, then read [the corner method](/guide/2048-strategy-corner-method/) — the reasoning is specific to the equal-merge rule and would not transfer to Threes.

## A note on attribution

If you publish anything about these games, credit Threes for the design idea and Cirulli for 2048's implementation. Both are easy to verify, and getting it right costs nothing.
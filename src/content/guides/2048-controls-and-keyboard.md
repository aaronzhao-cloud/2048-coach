---
title: "2048 Controls and Keyboard Shortcuts (Desktop and Mobile)"
description: "Every control in the game: arrow keys, WASD, swipe, restart, and what to do when the keyboard stops responding or the page scrolls instead."
heading: "2048 Controls and Keyboard Shortcuts"
intro: "The game has four inputs and one button. Here they are, plus the three reasons a keyboard usually stops working and how to fix each in seconds."
updated: "December 2026"
game: "2048"
order: 11
---

## Desktop

| Action | Key |
| --- | --- |
| Move all tiles | ↑ ↓ ← → |
| Same, alternative layout | W A S D |
| New game | the **New Game** button above the board |
| Keep playing after 2048 | **Keep going** on the win screen |

There is no undo in the original game and no pause. Pressing a direction where nothing can move does nothing at all — it does not consume your turn, so you can probe a direction freely to see whether it is safe.

## Mobile and tablet

Swipe in the direction you want the tiles to travel. Swipe length does not matter; a short flick and a full-width drag produce the same move.

Two practical notes:

- **Swipe inside the board only.** Swiping on the surrounding page scrolls the page instead.
- **Do not pinch while playing.** The game locks zoom to prevent accidental rescaling, but some browsers still register a pinch as a gesture and interrupt the move.

## When the keyboard stops responding

Three causes, in order of likelihood:

**1. The frame does not have focus.** Click once inside the game area. Until you do, arrow keys belong to the outer page, so they scroll instead of moving tiles.

**2. The page is scrolled.** If the board is partly off-screen, arrows drive the scrollbar. Scroll the board fully into view, click it, and try again.

**3. An extension is intercepting keys.** Vim-style navigation, tab managers and screenshot tools grab arrow keys before the game sees them. Disable extensions, reload, test.

## When the swipe does not work

The usual cause is a browser gesture conflict at the screen edge — swiping from the very edge triggers back-navigation instead of the game. Swipe from inside the board, not from the edge of the screen.

## Accessibility

The original game was not built for screen readers, and tiles are rendered as styled elements rather than text you can navigate. If you need a keyboard-only path, it works; if you need a screen reader to describe the board, this implementation will not do it well, and that is an honest limitation rather than something a settings change fixes.

## One thing worth knowing about the score

Your best score and current board are saved in this browser, not in an account. Clearing site data or switching browsers starts you from zero — which is expected, not a bug.

Ready to play with the right habits from the first move? [The corner method](/guide/2048-strategy-corner-method/) is the one piece of theory that changes the outcome.
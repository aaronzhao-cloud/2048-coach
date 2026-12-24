// 游戏注册表
// 自托管游戏：在下面的 localGames 里加一条，并把文件放 public/game/<slug>/
// 外部游戏（GameMonetize 等）：不用动这个文件，跑 `pnpm add-game` 追加到 external-games.json
import externalRaw from './external-games.json';

export interface Game {
  slug: string;
  title: string; // 站内标题 / H1
  seoTitle: string;
  description: string; // meta description
  intro: string; // 页面导语
  embed: string; // iframe 地址（自托管填 /game/xxx/，外部填 https://...）
  height: number; // iframe 高度
  blurb: string; // 一句话说明（卡片 / 副标题）
  frameWidth?: number; // 游戏框最大宽度
  tags: string[];
  controls: { label: string; value: string }[];
  live: boolean; // false 时不生成页面、不出现在列表
  external?: boolean; // true = 第三方 iframe（GameMonetize 等），没有自己的全屏页
  credit?: string; // 版权声明（开源协议要求保留）
}

export interface ExternalGame {
  slug: string;
  title: string; // 游戏本名，例如 "Bubble Tower 3D"
  src: string; // iframe 地址
  seoTitle?: string;
  description?: string;
  intro?: string;
  blurb?: string;
  height?: number;
  frameWidth?: number;
  tags?: string[];
  live?: boolean;
  credit?: string;
}

const localGames: Game[] = [
  {
    slug: '2048',
    title: 'Play 2048',
    seoTitle: 'Play 2048 Online — Free, Full Screen, No Download',
    description:
      'Play the classic 2048 game online for free. Arrow keys on desktop, swipe on mobile. No download, no sign-up, no ads blocking the board.',
    intro: 'Arrow keys on desktop, swipe on mobile. Your best score is saved in this browser.',
    blurb: 'Arrow keys on desktop, swipe on mobile. Your best score is saved in this browser.',
    frameWidth: 540,
    embed: '/game/2048/',
    height: 700,
    tags: ['puzzle', 'numbers', 'classic'],
    controls: [
      { label: 'Desktop', value: 'arrow keys or WASD' },
      { label: 'Mobile', value: 'swipe in any direction' },
      { label: 'New game', value: 'the “New Game” button above the board' },
    ],
    live: true,
    credit:
      'Engine: <a href="https://github.com/gabrielecirulli/2048" rel="nofollow noopener" target="_blank">2048</a> by Gabriele Cirulli, MIT License.',
  },
  {
    slug: 'memory',
    title: 'Play Memory Flip',
    seoTitle: 'Memory Flip — Free Matching Game, No Download',
    description:
      'Flip cards and match the pairs. A calm two-minute memory game that runs in the browser — no download, no account, works on phone and desktop.',
    intro: 'Flip two cards, keep the pairs. Sixteen cards, eight pairs, one best score.',
    blurb: 'Sixteen cards, eight pairs. Calm, quick, and saved in this browser.',
    frameWidth: 520,
    embed: '/game/memory/',
    height: 720,
    tags: ['memory', 'relax', 'quick'],
    controls: [
      { label: 'Desktop', value: 'click two cards' },
      { label: 'Mobile', value: 'tap two cards' },
      { label: 'Goal', value: 'clear all eight pairs in as few moves as you can' },
    ],
    live: true,
  },
  {
    slug: 'space-waves',
    title: 'Play Space Waves',
    seoTitle: 'Play Space Waves Online — One-Tap Flying Game, Free',
    description:
      'A one-tap flying game: hold to rise, release to fall, and thread the gaps without touching the walls. Free in your browser, no download, plays great on a phone.',
    intro: 'One finger, one rule: hold to rise, let go to fall. Thread every gap and see how far you get.',
    blurb: 'Hold to rise, release to fall. Thread the gaps, dodge the walls.',
    frameWidth: 520,
    embed: '/game/spacewaves/',
    height: 760,
    tags: ['arcade', 'one-tap', 'reflex'],
    controls: [
      { label: 'Rise', value: 'hold anywhere on the screen' },
      { label: 'Fall', value: 'release' },
      { label: 'Space bar', value: 'hold to rise on desktop' },
    ],
    live: true,
  },
  {
    slug: 'minesweeper',
    title: 'Play Minesweeper',
    seoTitle: 'Play Minesweeper Online — Free, No Download, No Install',
    description:
      'The classic minesweeper, free in your browser. Clear every safe square, flag the mines, and finish the board in under a minute. No download, no account, works on phone and desktop.',
    intro: 'The Windows classic, without the install — and with a few jokes. Clear the safe squares, flag the mines, and see if the board is nice to you today.',
    blurb: 'The Windows classic, now with opinions. Clear the squares, dodge the mines.',
    frameWidth: 520,
    embed: '/game/minesweeper/',
    height: 760,
    tags: ['puzzle', 'logic', 'classic'],
    controls: [
      { label: 'Clear', value: 'tap or click a square' },
      { label: 'Flag', value: 'long-press, right-click, or turn on flag mode' },
      { label: 'Numbers', value: 'how many mines touch that square' },
    ],
    live: true,
  },
  {
    slug: 'bubble-shooter',
    title: 'Play Bubble Shooter',
    seoTitle: 'Play Bubble Shooter Online — Free Bubble Pop Game, No Download',
    description:
      'Free bubble shooter in your browser. Aim, shoot, and pop three or more bubbles of the same colour. Clear the board before it reaches the bottom. No download, no account, works on phone and desktop.',
    intro: 'Aim, release, pop. Match three of a colour and the whole cluster goes — plus anything floating below it. The board creeps down while you think, so think fast.',
    blurb: 'Aim, shoot, pop three. Clear the board before it lands on you.',
    frameWidth: 520,
    embed: '/game/bubble-shooter/',
    height: 780,
    tags: ['puzzle', 'arcade', 'classic', 'casual'],
    controls: [
      { label: 'Aim', value: 'drag on the board' },
      { label: 'Shoot', value: 'release to fire' },
      { label: 'Score', value: '10 per bubble popped, 20 per bubble that drops' },
    ],
    live: true,
  },
  {
    slug: 'sudoku',
    title: 'Play Sudoku',
    seoTitle: 'Play Sudoku Online — Free Classic Puzzle, Three Levels, No Download',
    description:
      'Free sudoku in your browser with easy, medium and hard boards. Every puzzle has exactly one solution. Fill the grid, check for clashes, use a hint if you get stuck. No download, no account, works on phone and desktop.',
    intro: 'Nine rows, nine columns, nine boxes. No repeats anywhere. Pick a cell, tap a number, and the board tells you the moment something clashes.',
    blurb: 'Fill every row, column and box. Three levels, one solution each.',
    frameWidth: 520,
    embed: '/game/sudoku/',
    height: 760,
    tags: ['puzzle', 'logic', 'classic', 'casual'],
    controls: [
      { label: 'Pick', value: 'tap a cell' },
      { label: 'Fill', value: 'tap a number, or type 1-9' },
      { label: 'Fix', value: 'Erase, Undo, or spend one of three hints' },
    ],
    live: true,
  },
  {
    slug: 'snake',
    title: 'Play Snake',
    seoTitle: 'Play Snake Online — Free, Full Screen, No Download',
    description:
      'The classic snake game in the browser. Eat the gold squares, avoid the walls and your own tail. No download, no account, works on phone and desktop.',
    intro: 'Eat the gold, avoid the walls. Speed stays the same — the board just gets longer.',
    blurb: 'Arrows or swipe. Eat the gold, do not hit the tail.',
    frameWidth: 520,
    embed: '/game/snake/',
    height: 720,
    tags: ['arcade', 'classic', 'quick'],
    controls: [
      { label: 'Desktop', value: 'arrow keys or WASD, space to pause' },
      { label: 'Mobile', value: 'swipe to steer' },
      { label: 'Goal', value: 'fill as much of the board as you can' },
    ],
    live: true,
  },
];

function fromExternal(g: ExternalGame): Game {
  const name = g.title;
  return {
    slug: g.slug,
    title: `Play ${name}`,
    seoTitle: g.seoTitle ?? `Play ${name} Online — Free, No Download`,
    description:
      g.description ??
      `Play ${name} free in your browser. No download, no sign-up — the game loads right on this page.`,
    intro: g.intro ?? `Play ${name} free in your browser. No download, no sign-up.`,
    blurb: g.blurb ?? 'Free in the browser. No download, no sign-up.',
    embed: g.src,
    height: g.height ?? 640,
    frameWidth: g.frameWidth ?? 960,
    tags: g.tags ?? [],
    controls: [],
    live: g.live ?? true,
    external: true,
    credit: g.credit,
  };
}

export const games: Game[] = [...localGames, ...(externalRaw as ExternalGame[]).map(fromExternal)];

export function getGame(slug: string): Game | undefined {
  return games.find((g) => g.slug === slug && g.live);
}

export const liveGames = games.filter((g) => g.live);

// 游戏注册表 —— 加新游戏只加一条记录 + 放一份 public/games/<slug>/
// 页面 /games/[slug] 会自动生成，首页/导航会自动引用
export interface Game {
  slug: string;
  title: string; // 站内标题 / H1
  seoTitle: string;
  description: string; // meta description
  intro: string; // 页面导语
  embed: string; // iframe 指向自己的静态文件
  height: number; // iframe 高度
  blurb: string; // 一句话说明（卡片 / 副标题）
  frameWidth?: number; // 游戏框最大宽度
  tags: string[];
  controls: { label: string; value: string }[];
  live: boolean; // false 时不生成页面、不出现在列表
  credit?: string; // 版权声明（开源协议要求保留）
}

export const games: Game[] = [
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
    height: 720,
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
];

export function getGame(slug: string): Game | undefined {
  return games.find((g) => g.slug === slug && g.live);
}

export const liveGames = games.filter((g) => g.live);
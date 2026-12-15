// 站点全局配置 —— 换站只改这里，页面不用动
export const site = {
  name: '2048Coach',
  brandHtml: '2048<span>Coach</span>', // 支持 HTML
  domain: 'https://2048-coach.pages.dev', // 上线后改成真实域名，sitemap/canonical 都用它
  locale: 'en',
  defaultGame: '2048', // 首页默认嵌哪个游戏（对应 src/data/games.ts 的 slug）
  email: 'zhaoshaolong101@gmail.com',
  tagline: 'Play free games, and actually get good at them.',
  nav: [
    { label: 'Play', href: '/play' },
    { label: 'Games', href: '/games' },
    { label: 'Guide', href: '/guide' },
    { label: 'About', href: '/about' },
  ],
  footerLinks: [
    { label: 'Guide', href: '/guide' },
    { label: 'Play', href: '/play' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
    { label: 'Contact', href: '/contact' },
  ],
  adsEnabled: false, // AdSense 过审后改成 true
  adsenseClientId: '', // 例如 ca-pub-1234567890123456
  // Search Console / Bing 站长验证用，填了才输出对应 meta
  googleSiteVerification: '',
  bingSiteVerification: '',
  credit:
    'Game engine based on <a href="https://github.com/gabrielecirulli/2048" rel="nofollow noopener" target="_blank">2048 by Gabriele Cirulli</a>, licensed under MIT. Site independent and not affiliated with The New York Times.',
};

export type Site = typeof site;
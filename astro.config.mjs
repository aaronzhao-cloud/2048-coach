// @ts-check
import { defineConfig } from 'astro/config';
import { site } from './src/config/site';

// https://astro.build/config
export default defineConfig({
  site: site.domain,
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
  // /play 永远跳到首页那个默认游戏，换站只改 site.defaultGame
  redirects: {
    '/play': `/games/${site.defaultGame}`,
  },
});
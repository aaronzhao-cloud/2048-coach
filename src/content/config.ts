import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 攻略文章：在 src/content/guides/ 下加一个 .md 文件就会自动生成页面
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(), // 浏览器标题
    seoTitle: z.string().optional(),
    description: z.string(), // meta description
    heading: z.string(), // 页面 H1
    intro: z.string(), // 导语段
    updated: z.string().default('December 2026'),
    game: z.string().default('2048'), // 归属哪个游戏
    order: z.number().default(99), // 在目录里的排序
    draft: z.boolean().default(false),
  }),
});

export const collections = { guides };
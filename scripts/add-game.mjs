// 加一个外部游戏（GameMonetize 等）：从后台复制的 iframe 代码直接贴进来
// 用法一（推荐，直接贴后台 Embed 代码）：
//   pnpm add-game --title="Bubble Tower 3D" --html '<iframe src="https://html5.gamemonetize.com/xxxx/800/600/" width="800" height="600" scrolling="no"></iframe>'
// 用法二（只给地址）：
//   pnpm add-game --title="Bubble Tower 3D" --src="https://html5.gamemonetize.com/xxxx/800/600/" --tags=puzzle,3d
// 可选：--slug=xxx  --desc="..."  --seo="..."  --height=640  --frame-width=960
import { readFile, writeFile } from 'node:fs/promises';

const FILE = 'src/data/external-games.json';

// 支持 --key=value 和 --key value 两种写法
const args = {};
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const eq = a.indexOf('=');
    if (eq > -1) {
      args[a.slice(2, eq)] = a.slice(eq + 1);
    } else {
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        args[a.slice(2)] = next;
        i++;
      } else {
        args[a.slice(2)] = true;
      }
    }
  }
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

const title = (args.title || '').trim();
if (!title) throw new Error('缺 --title="游戏名"');

let src = (args.src || '').trim();
let height = args.height ? Number(args.height) : undefined;
let width = args['frame-width'] ? Number(args['frame-width']) : undefined;

if (!src && typeof args.html === 'string') {
  const html = args.html;
  src = (html.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] || '').trim();
  const h = Number(html.match(/height\s*=\s*["']?(\d+)/i)?.[1] || 0);
  const w = Number(html.match(/width\s*=\s*["']?(\d+)/i)?.[1] || 0);
  if (h && !height) height = h;
  if (w && !width) width = w;
}
if (!/^https?:\/\//.test(src)) throw new Error('iframe 地址不对，需要 http(s):// 开头，检查后台复制的 Embed 代码');

const slug = (args.slug || slugify(title)).trim();
const list = JSON.parse(await readFile(FILE, 'utf8')).filter((g) => g.slug !== 'example-placeholder');
const dup = list.find((g) => g.slug === slug || g.src === src);
if (dup) {
  console.log(`跳过：已存在（slug=${dup.slug}）`);
  process.exit(0);
}

const entry = {
  slug,
  title,
  src,
  ...(args.seo ? { seoTitle: args.seo } : {}),
  ...(args.desc ? { description: args.desc } : {}),
  ...(height ? { height } : {}),
  ...(width ? { frameWidth: width } : {}),
  ...(args.tags ? { tags: String(args.tags).split(',').map((t) => t.trim()).filter(Boolean) } : {}),
  live: args.live === 'false' ? false : true,
};

list.push(entry);
await writeFile(FILE, JSON.stringify(list, null, 2) + '\n');
console.log(`已加入：${slug}  →  /games/${slug}/`);
console.log(`当前外部游戏 ${list.filter((g) => g.live !== false).length} 个，跑 pnpm build 出页面`);

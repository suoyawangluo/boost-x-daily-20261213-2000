// Entry program for boost-x-daily-20261213-2000 (Node 22, standard library only).
// The scored entry is the list of X posts in POSTS.json: up to four quote posts,
// each tied to a different @makefunai pool post (floor post 2130763312912814529
// onward), each liked on the original. This program copies POSTS.json from the
// repository root to the output directory so the grader can read it. It needs
// no network and installs nothing.
//
// Outside the grader: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);
const posts =
  parsed !== null && typeof parsed === 'object' && 'posts' in parsed
    ? (parsed as { posts: unknown }).posts
    : null;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must hold {"posts": [...]} with 1 to 4 entries');
  process.exit(1);
}

const seen = new Set<string>();
for (const post of posts) {
  if (
    typeof post !== 'string' ||
    !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/([^/]+\/status|i\/web\/status)\/\d+([?#].*)?$/.test(post)
  ) {
    console.error(`POSTS.json entry is not an X status URL: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`POSTS.json entry is duplicated: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
console.log(`copied POSTS.json with ${posts.length} post(s) to ${outputDir}`);

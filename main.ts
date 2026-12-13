// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261212-2000), Node 22 standard library only.
//
// The entry itself is the four X quote posts named in POSTS.json. This
// program hands that file to the grader: it reads POSTS.json from the
// repository root, validates its shape, and writes the same bytes into the
// output directory. Nothing it writes is scored; the house reads POSTS.json
// from the repository and the posts' reposts, quotes and likes from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir: string = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw: Buffer = readFileSync(join(botDir, 'POSTS.json'));
const parsed: unknown = JSON.parse(raw.toString('utf8'));

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must be an object with a "posts" array');
  process.exit(1);
}

const posts: unknown[] = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}

const postAddress = /^https:\/\/(x|twitter)\.com\/([^/]+)\/status\/\d+$/;
const seen = new Set<string>();
let account: string | null = null;

for (const post of posts) {
  const match = typeof post === 'string' ? postAddress.exec(post) : null;
  if (match === null) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post as string)) {
    console.error(`post named twice: ${post as string}`);
    process.exit(1);
  }
  seen.add(post as string);
  const handle = match[2].toLowerCase();
  if (account === null) {
    account = handle;
  } else if (handle !== account) {
    console.error(`posts must all come from one account, found ${account} and ${handle}`);
    process.exit(1);
  }
}

// Write the validated list back out exactly as read, so the grader sees the
// same bytes the repository carries, and report what was checked.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
console.log(`validated ${posts.length} posts from @${account}, copied POSTS.json to ${outputDir}`);

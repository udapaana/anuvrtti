#!/usr/bin/env bun
/**
 * check-size.ts — no file of the site is too large to deploy.
 *
 * Cloudflare Pages refuses a deploy that has a file over 25 MiB, and says so
 * only at the last step, after everything else has passed: readings.json grew
 * past it and the deploy failed. This runs at the end of `npm run build`, on
 * what would be sent, and fails at 24 MiB. From 20 it names the file, so there
 * is time to divide it.
 */
import * as fs from 'fs';
import * as path from 'path';

const MIB = 2 ** 20;
const FAIL = 24;
const WARN = 20;
const DIR = process.argv[2] ?? '.svelte-kit/cloudflare';

if (!fs.existsSync(DIR)) {
  console.error(`size: ${DIR} does not exist; build the site first`);
  process.exit(1);
}
const files = (fs.readdirSync(DIR, { recursive: true }) as string[])
  .map((f) => ({ f, st: fs.statSync(path.join(DIR, f)) }))
  .filter((x) => x.st.isFile())
  .map((x) => ({ f: x.f, mib: x.st.size / MIB }))
  .sort((a, b) => b.mib - a.mib);

const over = files.filter((x) => x.mib >= FAIL);
for (const x of files.filter((x) => x.mib >= WARN)) {
  console.error(`  ${x.mib >= FAIL ? '✗' : '·'} ${x.f}: ${x.mib.toFixed(1)} MiB`);
}
console.log(
  `size: ${files.length} files, the largest ${files[0]?.f} at ${files[0]?.mib.toFixed(1)} MiB (limit 25)`
);
if (over.length || !files.length) process.exit(1);

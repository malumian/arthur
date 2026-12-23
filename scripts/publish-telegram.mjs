import {execFileSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {parseArgs} from 'node:util';

import {parseFrontmatter} from '@astrojs/markdown-remark';

import config from '../astro.config.mjs';
import {createExcerpt} from '../src/utils/create-excerpt.js';

const {values} = parseArgs({options: {'dry-run': {type: 'boolean'}}});
const {BEFORE_SHA, AFTER_SHA, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID} =
  process.env;

function getNewFiles() {
  if (!BEFORE_SHA || !AFTER_SHA) {
    throw new Error('BEFORE_SHA and AFTER_SHA are required.');
  }

  const files = execFileSync(
    'git',
    [
      'diff',
      '--relative=src/content/blog',
      '--name-only',
      '--find-renames',
      '--diff-filter=A',
      '-z',
      BEFORE_SHA,
      AFTER_SHA,
      '--',
      'src/content/blog',
    ],
    {encoding: 'utf8'},
  );

  return files.split('\0').filter((file) => /\.mdx?$/.test(file));
}

function formatMessage(file) {
  const source = execFileSync(
    'git',
    ['show', `${AFTER_SHA}:src/content/blog/${file}`],
    {encoding: 'utf8'},
  );
  const {frontmatter, content} = parseFrontmatter(source);
  if (!frontmatter.title) {
    throw new Error(`Missing title in ${file}`);
  }

  const slug =
    frontmatter.slug || file.replace(/\.mdx?$/, '').replace(/\/index$/, '');
  const link = new URL(`/blog/${slug}/`, config.site);
  return [frontmatter.title, createExcerpt(content), link]
    .filter(Boolean)
    .join('\n\n');
}

async function sendMessage(text) {
  const response = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: TELEGRAM_CHAT_ID, text}),
      signal: AbortSignal.timeout(15000),
    },
  );
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(`Telegram error ${response.status}: ${result.description}`);
  }
}

async function main() {
  const files = getNewFiles();
  if (!files.length) {
    console.log('No new blog posts.');
    return;
  }

  const messages = files.map(formatMessage);
  if (values['dry-run']) {
    console.log(messages.join('\n\n---\n\n'));
    return;
  }

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required.');
  }

  for (const [index, message] of messages.entries()) {
    if (index > 0) await delay(1000);
    await sendMessage(message);
    console.log(`Published ${files[index]} to Telegram.`);
  }
}

await main();

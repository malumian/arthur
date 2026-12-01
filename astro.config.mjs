// @ts-check
import {defineConfig} from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeExternalLinks from 'rehype-external-links';

import {remarkReadingTime} from './plugins/remark-reading-time.mjs';

export default defineConfig({
  site: 'https://arthur.malumian.dev',
  redirects: {
    '/about/': '/',
  },
  prefetch: true,
  image: {
    layout: 'full-width',
    breakpoints: [640, 750, 828, 1080, 1280, 1440],
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/blog/page/'),
    }),
  ],
  markdown: {
    rehypePlugins: [
      [
        rehypeExternalLinks,
        {
          target: '_blank',
          rel: ['noopener', 'noreferrer'],
        },
      ],
    ],
    shikiConfig: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
    },
    remarkPlugins: [remarkReadingTime],
  },
  devToolbar: {
    enabled: false,
  },
});

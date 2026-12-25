export const SITE_TITLE = 'Arthur Malumian';

export const PAGES_METADATA = {
  home: {
    title: '',
    description:
      'This is the personal website of Arthur Malumian, a software engineer who loves web technologies.',
  },
  blog: {
    title: 'Blog',
    description:
      "This is the blog of Arthur Malumian, a software engineer who posts about web development and more. He shares about the books he's reading, the movies he's watching, and the trips he's taking.",
  },
  404: {
    title: '404',
    description: 'Page not found.',
  },
};

export const ROUTES = [
  {
    name: 'Home',
    link: '/',
  },
  {
    name: 'Blog',
    link: '/blog/',
  },
];

// ISO 3166-1 alpha-2 country codes.
export const HOME_COUNTRY = 'RU';
export const VISITED_COUNTRIES = ['KR', 'KZ'];

export const TELEGRAM_URL = 'https://t.me/amalumian';

export const SOCIALS = [
  {
    name: 'GitHub',
    link: 'https://github.com/amalumian',
  },
  {
    name: 'LinkedIn',
    link: 'https://www.linkedin.com/in/amalumian',
  },
  {
    name: 'Facebook',
    link: 'https://www.facebook.com/amalumian',
  },
  {
    name: 'Twitter',
    link: 'https://twitter.com/amalumian',
  },
  {
    name: 'Telegram',
    link: TELEGRAM_URL,
  },
  {
    name: 'YouTube',
    link: 'https://www.youtube.com/@amalumian',
  },
  {
    name: 'RSS',
    link: '/rss.xml',
  },
];

export const BLOG_POSTS_PER_PAGE = 6;

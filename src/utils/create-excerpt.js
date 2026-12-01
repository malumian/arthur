import MarkdownIt from 'markdown-it';

const parser = new MarkdownIt();

const decodeEntities = (str) =>
  str
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

export const createExcerpt = (body) => {
  const text = parser
    .render(body)
    .split('\n')
    .slice(0, 6)
    .map((str) => {
      return str.replace(/<\/?[^>]+(>|$)/g, '').split('\n');
    })
    .flat()
    .join(' ');

  return `${decodeEntities(text).substring(0, 200)}...`;
};

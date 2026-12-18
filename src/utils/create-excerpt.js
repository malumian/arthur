import MarkdownIt from 'markdown-it';

const parser = new MarkdownIt();

const MAX_LENGTH = 200;

const getInlineText = (token) =>
  token.children
    .map((child) => {
      if (child.type === 'text' || child.type === 'code_inline') {
        return child.content;
      }
      if (child.type === 'softbreak' || child.type === 'hardbreak') {
        return ' ';
      }
      return '';
    })
    .join('');

const getParagraphs = (body) => {
  const tokens = parser.parse(body, {});

  return tokens
    .filter(
      (token, index) =>
        token.type === 'inline' &&
        tokens[index - 1].type === 'paragraph_open' &&
        tokens[index - 1].level === 0,
    )
    .filter((token) => !/^(import|export)\s|^</.test(token.content))
    .map((token) => getInlineText(token).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
};

const truncate = (text) => {
  if (text.length <= MAX_LENGTH) {
    return text;
  }

  const cut = text.slice(0, MAX_LENGTH + 1);
  const lastSpace = cut.lastIndexOf(' ');
  const words = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;

  return `${words.replace(/[\s,.;:!?—–-]+$/, '')}…`;
};

export const createExcerpt = (body) => {
  let text = '';

  for (const paragraph of getParagraphs(body)) {
    text = text ? `${text} ${paragraph}` : paragraph;
    if (text.length > MAX_LENGTH) {
      break;
    }
  }

  return truncate(text);
};

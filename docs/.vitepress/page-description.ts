import type { MarkdownEnv, MarkdownRenderer } from 'vitepress';

/**
 * Describes each page, in its `<meta name="description">`, with its first paragraph: the one
 * between the page's title and the next heading, outside any container, as plain text. A
 * `description` in the page's frontmatter wins, and a page without such a paragraph, as the home,
 * keeps the site's description.
 */
export function pageDescription(md: MarkdownRenderer) {
  md.core.ruler.push('page-description', ({ tokens, env }) => {
    const { frontmatter } = env as MarkdownEnv;
    if (!frontmatter || frontmatter.description !== undefined) return;
    const title = tokens.findIndex(({ type, tag }) => type === 'heading_open' && tag === 'h1');
    if (title === -1) return;
    // Past the title's own three tokens: its opening, its text, and its closing
    for (let i = title + 3; i < tokens.length; i++) {
      const { type, level } = tokens[i]!;
      if (type === 'heading_open') return;
      if (type !== 'paragraph_open' || level !== 0) continue;
      // The text without its marks: a link's or a bold part's text is a token of its own.
      frontmatter.description = tokens[i + 1]!.children!.map((token) => {
        if (token.type === 'softbreak' || token.type === 'hardbreak') return ' ';
        return token.type === 'text' || token.type === 'code_inline' ? token.content : '';
      }).join('');
      return;
    }
  });
}

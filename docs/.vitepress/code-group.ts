import type { MarkdownRenderer } from 'vitepress';

/**
 * Renders `::: code-group` with Rio's tabs: a `RioCodeGroup` (theme/components/RioCodeGroup.vue)
 * over the code blocks, each block in a `RioTabPanel`. A block's tab label is the `[label]` in its
 * fence's info, as in VitePress's own code groups, or else its language. `::: code-group secondary`
 * takes the secondary tabs.
 */
export function rioCodeGroup(md: MarkdownRenderer) {
  // Wraps each code block of a group in its panel, before rendering
  md.core.ruler.push('rio-code-group', (state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i]!.type !== 'container_code-group_open') continue;
      let panel = 0;
      for (let j = i + 1; j < tokens.length; j++) {
        const token = tokens[j]!;
        if (token.type === 'container_code-group_close') break;
        if (token.type !== 'fence') continue;
        const open = new state.Token('html_block', '', 0);
        open.content = `<RioTabPanel :value="${panel++}">\n`;
        const close = new state.Token('html_block', '', 0);
        close.content = '</RioTabPanel>\n';
        tokens.splice(j, 1, open, token, close);
        j += 2;
      }
    }
  });

  md.renderer.rules['container_code-group_open'] = (tokens, idx) => {
    const labels: string[] = [];
    for (let i = idx + 1; tokens[i]!.type !== 'container_code-group_close'; i++) {
      const token = tokens[i]!;
      if (token.type !== 'fence') continue;
      labels.push(token.info.match(/\[(.*)\]/)?.[1] ?? (token.info.split(/[\s{[:]/)[0] || 'txt'));
    }
    const variant = /\bsecondary\b/.test(tokens[idx]!.info) ? 'secondary' : 'primary';
    const props = md.utils.escapeHtml(JSON.stringify(labels));
    return `<RioCodeGroup :labels="${props}" variant="${variant}">\n`;
  };
  md.renderer.rules['container_code-group_close'] = () => '</RioCodeGroup>\n';
}

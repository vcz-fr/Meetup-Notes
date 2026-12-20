// Outbound links get rel="nofollow"; links to vcz.fr and its subdomains don't.
// A Sätteri mdast plugin: a plain `{ name, <nodeType>(node, ctx) }` object.
const OWN = /(^|\.)vcz\.fr$/;

export const nofollow = {
  name: 'nofollow',
  link(node, ctx) {
    if (!URL.canParse(node.url)) return; // relative links
    const { protocol, hostname } = new URL(node.url);
    if (!/^https?:$/.test(protocol) || OWN.test(hostname)) return;
    ctx.setField(node, 'data', { ...node.data, hProperties: { ...node.data?.hProperties, rel: 'nofollow' } });
  },
};

// Kramdown inline attribute lists trailing a link/image, e.g. [x](url){:rel="nofollow"}.
// A Sätteri mdast plugin: a plain `{ name, <nodeType>(node, ctx) }` object.
// Smart punctuation may already have curled the quotes, hence ["“”].
const IAL = /^\{:((?:\s*(?:[\w-]+=["“”][^"“”]*["“”]|\.[\w-]+|#[\w-]+))+)\s*\}/;
const ATTR = /([\w-]+)=["“”]([^"“”]*)["“”]|\.([\w-]+)|#([\w-]+)/g;

function applyIal(node, ctx) {
  const parent = ctx.parent(node);
  const index = ctx.indexOf(node);
  const next = parent?.children[index + 1];
  if (next?.type !== 'text') return;
  const match = IAL.exec(next.value);
  if (!match) return;

  const hProperties = { ...node.data?.hProperties };
  for (const [, key, value, cls, id] of match[1].matchAll(ATTR)) {
    if (key) hProperties[key] = value;
    else if (cls) hProperties.className = [...(hProperties.className ?? []), cls];
    else hProperties.id = id;
  }
  ctx.setField(node, 'data', { ...node.data, hProperties });

  const rest = next.value.slice(match[0].length);
  if (rest) ctx.setField(next, 'value', rest);
  else ctx.removeNode(next);
}

export const kramdownIal = {
  name: 'kramdown-ial',
  link: applyIal,
  image: applyIal,
};

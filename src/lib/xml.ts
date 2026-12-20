const XML: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' };

export const escapeXml = (s: string) => s.replace(/[<>&"']/g, (c) => XML[c]);

/** Plain text as the escaped HTML an Atom `type="html"` element expects (before XML escaping). */
export const escapeHtmlText = (s: string) => s.replace(/[<>&]/g, (c) => XML[c]);

/** CDATA cannot contain "]]>": split it across sections. */
export const cdata = (s: string) => `<![CDATA[${s.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`;

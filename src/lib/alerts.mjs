// A quote that opens with [!NOTE], [!TIP], [!IMPORTANT], [!WARNING] or [!CAUTION] becomes a callout, written as GitHub and
// Microsoft Learn write them. The title is in the page's language, taken from where the page lives.

const titles = {
  en: { note: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', caution: 'Caution' },
  it: { note: 'Nota', tip: 'Suggerimento', important: 'Importante', warning: 'Avviso', caution: 'Attenzione' },
  es: { note: 'Nota', tip: 'Sugerencia', important: 'Importante', warning: 'Advertencia', caution: 'Precaución' },
};

const marker = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/;

// A Sätteri mdast plugin: an object with a name and a visitor per node type.
export default {
  name: 'raven-alerts',
  blockquote(node, ctx) {
    const first = node.children[0];
    const lead = first?.type === 'paragraph' ? first.children[0] : undefined;
    const found = lead?.type === 'text' ? marker.exec(lead.value) : null;
    if (!found) return;
    const kind = found[1].toLowerCase();
    const locale = /\/pages\/(it|es)\//.exec(ctx.fileURL?.pathname ?? '')?.[1] ?? 'en';
    const rest = lead.value.slice(found[0].length);
    if (rest) ctx.setProperty(lead, 'value', rest);
    else if (first.children.length > 1) ctx.removeNode(lead);
    else ctx.removeNode(first);
    ctx.setProperty(node, 'data', { hName: 'div', hProperties: { className: ['alert', `alert-${kind}`] } });
    ctx.prependChild(node, {
      type: 'paragraph',
      data: { hProperties: { className: ['alert-title'] } },
      children: [{ type: 'text', value: titles[locale][kind] }],
    });
  },
};

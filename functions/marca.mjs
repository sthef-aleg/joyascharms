// Regla de marca (marca.md, 08/12/2026): material solo "acero" / "acero dorado"; nunca 316L, quirúrgico,
// PVD, hipoalergénico, resistente al agua; "oro"/"18K" solo como "baño 18K"; sin marcas de terceros.
export const THIRD_PARTY = /pandora|barbie/i;
export function cleanName(name) {
  let text = String(name || '').replace(/\s+/g, ' ').trim();
  text = text
    .replace(/inoxidabley\b/gi, 'inoxidable y')
    .replace(/(con\s+)?recubrimiento\s+pvd\s*(y\s+)?/gi, '')
    .replace(/(en)?chapad[oa]s?\s+en\s+oro\s+(de\s+)?18\s?k/gi, 'con baño 18K')
    .replace(/acero\s+quir[uú]rgico(\s+inoxidable)?(\s+316\s?l)?/gi, 'acero')
    .replace(/acero\s+inoxidable(\s+(304|316(\s?l)?)\b)?/gi, 'acero')
    .replace(/\b(316\s?l|pvd|304)\b/gi, '')
    .replace(/,?\s*(hipoalerg[eé]nic[oa]s?|resistentes?\s+al\s+agua)/gi, '')
    .replace(/\s+que\s+absorben\s+la\s+mala\s+energ[ií]a/gi, '')
    .replace(/\s+y\s+(,|$)/g, '$1').replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').trim();
  if (/\b18 ?k\b/i.test(text) && !/ba[ñn]o/i.test(text)) text = text.replace(/\b18 ?k\b/i, 'baño 18K');
  if (/\boro\b/i.test(text) && !/ba[ñn]o/i.test(text)) text = text.replace(/\ben\s+oro\b/gi, 'dorado').replace(/\boro\b/gi, 'dorado');
  return text.charAt(0).toUpperCase() + text.slice(1);
}


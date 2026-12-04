const SPICE_DISPLAY = {
  en: ['Mild / No spice', 'Lightly spiced', 'Medium spice', 'Hot'],
  fr: ['Doux', 'Légèrement épicé', 'Épices moyennes', 'Très épicé'],
};

const SAUCE_DISPLAY = {
  curry: { en: 'Curry sauce', fr: 'Sauce curry' },
  mint: { en: 'Mint sauce', fr: 'Sauce menthe fraiche' },
};

const DEFAULT_SAUCE = 'curry';

export const getSauceLabel = (code, isFr) => {
  const entry = SAUCE_DISPLAY[String(code)] || SAUCE_DISPLAY[DEFAULT_SAUCE];
  return isFr ? entry.fr : entry.en;
};

export const formatSauceDetailsForDisplay = (item, isFr) => {
  if (!item || typeof item !== 'object') return '';

  const qty = Math.max(1, Number(item.qty) || 1);
  let sauces = Array.isArray(item.sauces) ? [...item.sauces] : [];
  if (sauces.length === 0 && item.sauce) sauces = [item.sauce];
  if (sauces.length === 0) return '';

  while (sauces.length < qty) sauces.push(DEFAULT_SAUCE);
  sauces = sauces.slice(0, qty);

  const label = typeof item.label === 'string' ? item.label : '';
  const labelMentionsSauce = /\bsauce\b/i.test(label);
  const labelHasPerPortionSauce = labelMentionsSauce && /\b(?:Unit|Portion)\s+\d+\s*:/i.test(label);
  const distinct = Array.from(new Set(sauces));

  if (distinct.length === 1) {
    return labelMentionsSauce ? '' : `Sauce: ${getSauceLabel(distinct[0], isFr)}`;
  }

  if (labelHasPerPortionSauce) return '';

  return sauces
    .map((code, idx) => `${isFr ? 'Portion' : 'Unit'} ${idx + 1}: ${getSauceLabel(code, isFr)}`)
    .join(isFr ? ' ; ' : '; ');
};

/** Normalize stored order labels to current spice wording. */
export const formatItemLabelForDisplay = (label, isFr) => {
  if (!label || typeof label !== 'string') return label || '';
  const [mild, light, medium, hot] = isFr ? SPICE_DISPLAY.fr : SPICE_DISPLAY.en;
  let out = label;

  const enRules = [
    [/\bno spice\b/gi, mild],
    [/\blight spice\b/gi, light],
    [/\bmedium spice\b/gi, medium],
    [/\bheavy spice\b/gi, hot],
    [/\bone spice\b/gi, light],
    [/\btwo spices\b/gi, medium],
    [/\bthree spices\b/gi, hot],
    [/\bUnit (\d+): 0\b/g, `Unit $1: ${mild}`],
    [/\bUnit (\d+): 1\b/g, `Unit $1: ${light}`],
    [/\bUnit (\d+): 2\b/g, `Unit $1: ${medium}`],
    [/\bUnit (\d+): 3\b/g, `Unit $1: ${hot}`],
  ];

  const frRules = [
    [/\bsans épice\b/gi, mild],
    [/\bépices légères\b/gi, light],
    [/\bune épice\b/gi, light],
    [/\bépices moyennes\b/gi, medium],
    [/\bdeux épices\b/gi, medium],
    [/\bépices fortes\b/gi, hot],
    [/\btrois épices\b/gi, hot],
    [/\bPortion (\d+): 0\b/g, `Portion $1: ${mild}`],
    [/\bPortion (\d+): 1\b/g, `Portion $1: ${light}`],
    [/\bPortion (\d+): 2\b/g, `Portion $1: ${medium}`],
    [/\bPortion (\d+): 3\b/g, `Portion $1: ${hot}`],
  ];

  const rules = isFr ? frRules : enRules;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, replacement);
  }
  return out;
};

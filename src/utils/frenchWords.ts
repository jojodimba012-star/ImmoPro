const UNITS = [
  '',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
  'dix-sept',
  'dix-huit',
  'dix-neuf',
];

const TENS = [
  '',
  'dix',
  'vingt',
  'trente',
  'quarante',
  'cinquante',
  'soixante',
  'soixante-dix',
  'quatre-vingt',
  'quatre-vingt-dix',
];

function convertUnderHundred(n: number): string {
  if (n < 20) return UNITS[n];
  const tens = Math.floor(n / 10);
  const unit = n % 10;

  if (tens === 7) {
    if (unit === 1) return 'soixante et onze';
    return `soixante-${UNITS[10 + unit]}`;
  }
  if (tens === 9) {
    return `quatre-vingt-${UNITS[10 + unit]}`;
  }
  if (tens === 8) {
    if (unit === 0) return 'quatre-vingts';
    return `quatre-vingt-${UNITS[unit]}`;
  }
  if (unit === 0) return TENS[tens];
  if (unit === 1) return `${TENS[tens]} et un`;
  return `${TENS[tens]}-${UNITS[unit]}`;
}

function convertUnderThousand(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  let result = '';

  if (hundreds === 1) {
    result = 'cent';
  } else if (hundreds > 1) {
    result = rest === 0 ? `${UNITS[hundreds]} cents` : `${UNITS[hundreds]} cent`;
  }

  if (rest > 0) {
    result = result ? `${result} ${convertUnderHundred(rest)}` : convertUnderHundred(rest);
  }
  return result;
}

export function amountToFrenchWords(amount: number): string {
  const n = Math.max(0, Math.round(amount || 0));
  if (n === 0) return 'Zéro franc CFA';

  const parts: string[] = [];

  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;

  if (millions > 0) {
    parts.push(
      millions === 1
        ? 'un million'
        : `${convertUnderThousand(millions)} millions`
    );
  }

  if (thousands > 0) {
    parts.push(
      thousands === 1
        ? 'mille'
        : `${convertUnderThousand(thousands)} mille`
    );
  }

  if (rest > 0) {
    parts.push(convertUnderThousand(rest));
  }

  const sentence = parts.join(' ').replace(/\s+/g, ' ').trim();
  const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  return `${capitalized} ${n <= 1 ? 'franc CFA' : 'francs CFA'}`;
}

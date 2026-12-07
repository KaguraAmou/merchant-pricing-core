const MAX_CENTS = 1_000_000_000;
const MULTIPLIER_SCALE = 10_000n;

function cents(value, field, min = 0) {
  if (!Number.isSafeInteger(value) || value < min || value > MAX_CENTS) {
    throw new RangeError(`${field} must be an integer between ${min} and ${MAX_CENTS}`);
  }
  return value;
}

function scaledMultiplier(value) {
  if (!Number.isFinite(value) || value <= 0 || value > 100) {
    throw new RangeError('multiplier must be greater than 0 and at most 100');
  }
  const scaled = value * Number(MULTIPLIER_SCALE);
  const rounded = Math.round(scaled);
  // Allow multiplication noise around an integer, while rejecting extra decimal places.
  if (rounded === 0 || Math.abs(scaled - rounded) > 2 * Number.EPSILON * Math.max(1, scaled)) {
    throw new RangeError('multiplier supports at most four decimal places');
  }
  return BigInt(rounded);
}

export function priceSku(costCents, rule) {
  const cost = cents(costCents, 'costCents');
  let group;
  let single;
  if (rule?.mode === 'formula') {
    const factor = scaledMultiplier(rule.multiplier);
    const roundedCost = (BigInt(cost) * factor + MULTIPLIER_SCALE / 2n) / MULTIPLIER_SCALE;
    group = Number(roundedCost) + cents(rule.addCents, 'addCents');
    single = group + cents(rule.singleExtraCents, 'singleExtraCents', 1);
  } else if (rule?.mode === 'fixed') {
    group = rule.groupCents;
    single = rule.singleCents;
  } else {
    throw new TypeError('pricing mode must be formula or fixed');
  }
  cents(group, 'group', 1);
  cents(single, 'single', 1);
  if (single <= group) throw new RangeError('single must be greater than group');
  return { group, single };
}

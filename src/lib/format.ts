const eurFormatter = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return eurFormatter.format(amount);
}

/** Round to whole cents so totals never drift on float arithmetic. */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Parse a user-typed amount. Accepts "12.50", "12,50" and "1.234,56".
 * Returns null for anything that is not a positive amount.
 */
export function parseAmount(raw: string): number | null {
  const trimmed = raw.trim().replace(/\s/g, '');
  if (!trimmed) return null;
  let normalised = trimmed;
  if (trimmed.includes(',') && trimmed.includes('.')) {
    // Last separator wins as the decimal separator.
    if (trimmed.lastIndexOf(',') > trimmed.lastIndexOf('.')) {
      normalised = trimmed.replace(/\./g, '').replace(',', '.');
    } else {
      normalised = trimmed.replace(/,/g, '');
    }
  } else if (trimmed.includes(',')) {
    normalised = trimmed.replace(',', '.');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalised)) return null;
  const value = Number(normalised);
  if (!Number.isFinite(value) || value <= 0) return null;
  return roundToCents(value);
}

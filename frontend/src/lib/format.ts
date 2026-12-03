const amountFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1234.5 → "1,234.50" */
export function formatAmount(value: number) {
  return amountFormat.format(value);
}

/** 1234.5 → "1,234.50 MAD" */
export function formatMAD(value: number) {
  return `${formatAmount(value)} MAD`;
}

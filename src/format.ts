const irt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 450000 -> "450,000 IRT" */
export function formatIrt(amount: number): string {
  return `${irt.format(amount)} IRT`;
}

/** 450000 -> "450,000" (for columns already labelled IRT) */
export function formatAmount(amount: number): string {
  return irt.format(amount);
}

/**
 * Safe integer minor-unit money helpers for LKR (100 minor units = LKR 1.00).
 */
export function toMinorUnits(majorAmount) {
  const num = Number(majorAmount);
  if (!Number.isFinite(num)) {
    throw new TypeError('Amount must be a finite number');
  }
  return Math.round(num * 100);
}

export function fromMinorUnits(minorAmount) {
  const num = Number(minorAmount);
  if (!Number.isFinite(num)) return 0;
  return num / 100;
}

export function formatLKR(minorAmount) {
  const major = fromMinorUnits(minorAmount);
  return `LKR ${major.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

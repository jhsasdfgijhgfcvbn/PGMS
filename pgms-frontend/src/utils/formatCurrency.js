/**
 * Format a number as Indian Rupees
 * formatINR(12345)   → "12,345"
 * formatINR(100000)  → "1,00,000"
 */
export const formatINR = (value) => {
  if (value === null || value === undefined || isNaN(value)) return "0";
  return Math.abs(Number(value)).toLocaleString("en-IN");
};

/**
 * Full ₹ string
 * formatRupee(1234.5) → "₹1,234.50"
 */
export const formatRupee = (value) => {
  if (value === null || value === undefined || isNaN(value)) return "₹0";
  return `₹${Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Compact: 1,00,000 → ₹1L, 12,345 → ₹12.3K
 */
export const formatCompact = (value) => {
  const n = Number(value) || 0;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
};

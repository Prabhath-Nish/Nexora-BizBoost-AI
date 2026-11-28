export function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatLKRCompact(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString('en-LK', {
    maximumFractionDigits: 0,
  })}`;
}

export function getStockStatus(product) {
  if (product.currentStock <= 0) return 'Out of Stock';
  if (product.currentStock <= product.minStock) return 'Low Stock';
  return 'In Stock';
}

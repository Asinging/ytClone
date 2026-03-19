import numeral from 'numeral';

export function formatViews(views?: number | null): string {
  const safeViews = typeof views === 'number' && Number.isFinite(views) ? Math.max(0, views) : 0;

  if (safeViews < 1000) return `${safeViews} views`;
  return `${numeral(safeViews).format('0.[0]a').toUpperCase()} views`;
}

// Titles and artist names read in Title Case everywhere on the site.
const SMALL = new Set(['a', 'an', 'and', 'the', 'of', 'or', 'in', 'on', 'to', 'for', 'at', 'by', 'from', 'with']);

export function titleCase(value) {
  if (!value) return '';
  return String(value)
    .split(/(\s+)/)
    .map((part, i) => {
      if (!part.trim()) return part;
      const lower = part.toLowerCase();
      // Keep acronyms and stylised caps as the source wrote them
      if (part.length > 1 && part === part.toUpperCase()) return part;
      if (i > 0 && SMALL.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');
}
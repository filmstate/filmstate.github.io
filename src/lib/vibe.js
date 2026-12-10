export function scoreItem(item, weights = {}) {
  return (item.ai_vibe_tags || []).reduce((s, t) => s + (weights[t] || 0), 0);
}

export function reasonFor(item, weights = {}) {
  const tags = item.ai_vibe_tags || [];
  const best = tags
    .filter((t) => (weights[t] || 0) > 0)
    .sort((a, b) => (weights[b] || 0) - (weights[a] || 0))[0];
  if (best) return `Because you love ${best} picks like this.`;
  return `A ${tags[0] || item.genre || 'standout'} pick to stretch your vibe.`;
}

export function picksReason(weights = {}, category = '') {
  const top = Object.entries(weights)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([t]) => t);
  if (!top.length) return `Trending in ${category}`;
  return `Because you love ${top.join(' & ')}`;
}

// Like and save both lift the item's tags (+1); undoing either rolls them back (-1)
export function updatedWeights(weights, item, delta = 1) {
  const w = { ...weights };
  (item.ai_vibe_tags || []).forEach((t) => {
    w[t] = (w[t] || 0) + delta;
  });
  return w;
}

export function profileText(weights = {}) {
  const entries = Object.entries(weights);
  const ranked = entries.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  // Tokens already covered by a compound tag ("dark & atmospheric") shouldn't repeat on their own
  const covered = new Set(
    ranked
      .filter((t) => t.includes('&'))
      .flatMap((t) => t.split('&').map((p) => p.trim().toLowerCase()))
  );
  const loves = ranked.filter((t) => t.includes('&') || !covered.has(t.trim().toLowerCase())).slice(0, 4);
  if (!loves.length) return 'Still calibrating — like or save a few items to shape your vibe.';
  return `Drawn to ${loves.join(', ')}.`;
}
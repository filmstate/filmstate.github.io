// iTunes Search API supports CORS, so we query it straight from the browser —
// each visitor uses their own IP, which avoids Apple's shared-egress rate limits.
export async function searchItunesSongs(term) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=8`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  return (json.results || [])
    .filter((r) => r.previewUrl)
    .map((r) => ({
      title: r.trackName,
      artist: r.artistName,
      cover_art_url: (r.artworkUrl100 || '').replace('100x100', '600x600'),
      preview_url: r.previewUrl,
      genre: r.primaryGenreName || '',
    }));
}
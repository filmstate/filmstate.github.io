import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const ENTITY_BY_CATEGORY = { Music: 'song', Podcasts: 'podcastEpisode' };

async function findPreview(title, itunesEntity) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=${itunesEntity}&limit=1`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      const first = (json.results || [])[0];
      return (first && (first.previewUrl || first.episodeUrl)) || null;
    }
    // Apple rate-limits shared egress IPs; back off and retry
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  return null;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const sr = base44.asServiceRole.entities.ContentLibrary;
    let scanned = 0;
    let filled = 0;
    let missing = 0;

    for (const category of Object.keys(ENTITY_BY_CATEGORY)) {
      const items = await sr.filter({ category }, '-created_date', 500);
      for (const item of items) {
        if (item.preview_url) continue;
        scanned += 1;
        const previewUrl = await findPreview(item.title, ENTITY_BY_CATEGORY[category]);
        if (previewUrl) {
          await sr.update(item.id, { preview_url: previewUrl });
          filled += 1;
        } else {
          missing += 1;
        }
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    return Response.json({ scanned, filled, missing });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
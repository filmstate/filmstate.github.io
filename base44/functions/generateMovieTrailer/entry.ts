import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { checkAiLimit } from '../../shared/aiLimit.ts';

/**
 * Returns a short cinematic trailer clip for a movie in the library. Generates
 * it once with GenerateVideo and caches the URL on the record, so later opens
 * of the same card cost nothing.
 */
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { content_id } = await req.json();
    if (!content_id) return Response.json({ error: 'content_id is required' }, { status: 400 });

    const item = await base44.asServiceRole.entities.ContentLibrary.get(content_id);
    if (!item) return Response.json({ error: 'Not found' }, { status: 404 });
    if (item.trailer_url) return Response.json({ trailer_url: item.trailer_url, cached: true });
    const limited = await checkAiLimit(base44, user.id, 'trailer');
    if (limited) return limited;

    const mood = (item.ai_vibe_tags || []).slice(0, 3).join(', ');
    const prompt = [
      `Cinematic teaser trailer for the ${item.year || ''} ${item.genre || ''} film "${item.title}".`,
      mood ? `Mood: ${mood}.` : '',
      'Anamorphic widescreen, slow dramatic camera movement, rich film grain, moody atmospheric lighting,',
      'a single striking establishing shot that builds tension, no text, no titles, no captions, no people speaking.',
    ].filter(Boolean).join(' ');

    const { url } = await base44.asServiceRole.integrations.Core.GenerateVideo({
      prompt,
      duration: 8,
      aspect_ratio: '16:9',
      generate_audio: true,
    });

    await base44.asServiceRole.entities.ContentLibrary.update(content_id, { trailer_url: url });
    return Response.json({ trailer_url: url, cached: false });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
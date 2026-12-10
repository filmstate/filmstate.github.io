import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { checkAiLimit } from '../../shared/aiLimit.ts';

const SCHEMA = {
  type: 'object',
  properties: {
    album: { type: 'string' }, year: { type: 'string' }, length: { type: 'string' },
    copyright: { type: 'string' }, description: { type: 'string' },
  },
};
const BOOK_SCHEMA = {
  type: 'object',
  properties: {
    publisher: { type: 'string' }, year: { type: 'string' }, page_count: { type: 'string' },
    genre: { type: 'string' }, synopsis: { type: 'string' }, copyright: { type: 'string' },
  },
};
const LOGLINE_MAX_CHARS = 95;

// Narrow AI helper for one library item: either its detail block or its card logline.
// Prompts are built here from the stored record, never from caller text.
export default async function (req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { item_id, kind } = await req.json();
  if (typeof item_id !== 'string') return Response.json({ error: 'item_id required' }, { status: 400 });
  const lib = base44.asServiceRole.entities.ContentLibrary;
  const item = await lib.get(item_id);
  if (!item) return Response.json({ error: 'Not found' }, { status: 404 });
  const core = base44.asServiceRole.integrations.Core;

  if (kind === 'logline') {
    if (item.logline) return Response.json({ logline: item.logline });
    const source = String(item.synopsis || '').slice(0, 800);
    if (!source) return Response.json({ logline: null });
    const limited = await checkAiLimit(base44, user.id, 'details');
    if (limited) return limited;
    const r = await core.InvokeLLM({
      prompt: `Rewrite this description of the film "${item.title}" as ONE short, elegant sentence of at most ${LOGLINE_MAX_CHARS} characters, ending with a period. Do not include the title, quotes or spoilers. Description: "${source}"`,
      response_json_schema: { type: 'object', properties: { logline: { type: 'string' } } },
    });
    if (r?.logline) await lib.update(item.id, { logline: r.logline });
    return Response.json({ logline: r?.logline || null });
  }

  const category = item.category;
  const isBook = category === 'Books';
  if (category === 'Music' && item.album) {
    return Response.json({ album: item.album, year: item.year ? String(item.year) : '', copyright: item.copyright });
  }
  const limited = await checkAiLimit(base44, user.id, 'details');
  if (limited) return limited;
  const by = item.artist ? ` by ${item.artist}` : '';
  const prompt = isBook
    ? `Give concise factual details about the book "${item.title}"${by}. Include the publisher, first publication year, page count (number only, e.g. "352"), literary genre, and a three-to-four sentence synopsis of the story or subject. For "copyright", give a single short rights line naming the publisher, in the style of "© 2024 published by Vintage Books".`
    : `Give concise factual details about the ${category} "${item.title}"${by}. Include album (or collection), release year, running length, and a two-sentence description. For "copyright", give a single short rights line naming the label, studio or publisher, in the style of "© 2025 under exclusive license to Sound Music".`;
  const r = await core.InvokeLLM({
    prompt,
    add_context_from_internet: true,
    model: 'gemini_3_flash',
    response_json_schema: isBook ? BOOK_SCHEMA : SCHEMA,
  });
  if (category === 'Music' && r?.album) {
    await lib.update(item.id, { album: r.album, ...(item.copyright ? {} : { copyright: r.copyright }) });
  }
  return Response.json(r || {});
}
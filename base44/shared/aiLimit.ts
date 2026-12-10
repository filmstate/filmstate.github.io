// Per-user caps on fresh AI generations. Cached results never count.
const LIMITS = {
  details: { hour: 30, day: 150 },
  trailer: { hour: 3, day: 10 },
};

// Returns a 429 Response when the user is over the cap, otherwise records the use and returns null.
export async function checkAiLimit(base44, userId, action) {
  const usage = base44.asServiceRole.entities.AiUsage;
  const limit = LIMITS[action];
  const now = Date.now();
  const since = (ms) => new Date(now - ms).toISOString();
  const [hour, day] = await Promise.all([
    usage.count({ user_id: userId, action, created_date: { $gte: since(3600e3) } }),
    usage.count({ user_id: userId, action, created_date: { $gte: since(86400e3) } }),
  ]);
  if (hour >= limit.hour || day >= limit.day) {
    const when = day >= limit.day ? 'tomorrow' : 'in an hour';
    return Response.json({
      error: 'rate_limited',
      message: `You've reached the limit for new AI ${action === 'trailer' ? 'trailers' : 'details'}. Please try again ${when}.`,
    }, { status: 429 });
  }
  await usage.create({ user_id: userId, action });
  return null;
}
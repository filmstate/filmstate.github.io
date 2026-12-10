import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { updatedWeights, profileText } from '@/lib/vibe';

export default function useVibe() {
  const [user, setUser] = useState(null);
  const [weights, setWeights] = useState({});
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      setUser(me);
      setWeights(me.vibe_tags || {});
      const ints = await base44.entities.UserInteraction.filter({ created_by_id: me.id }, '-created_date', 500);
      const m = {};
      for (const i of [...ints].reverse()) {
        const cur = m[i.content_id] || {};
        if (i.interaction_type === 'save') { cur.saved = true; cur.saveId = i.id; }
        else if (i.interaction_type === 'like') { cur.rating = 'like'; cur.ratingId = i.id; }
        m[i.content_id] = cur;
      }
      setMarks(m);
      setLoading(false);
    })();
  }, []);

  const persistWeights = (w) => {
    setWeights(w);
    return base44.auth.updateMe({ vibe_tags: w, vibe_profile: profileText(w) });
  };

  // Undo a like: drops the record and rolls its weight contribution back
  const unrate = useCallback(async (item) => {
    const cur = marks[item.id];
    if (!cur?.rating) return;
    setMarks((p) => ({ ...p, [item.id]: { ...p[item.id], rating: null, ratingId: null } }));
    await Promise.all([
      cur.ratingId ? base44.entities.UserInteraction.delete(cur.ratingId) : Promise.resolve(),
      persistWeights(updatedWeights(weights, item, -1)),
    ]);
  }, [marks, weights]);

  // Like and save are both toggles and both count as a positive vibe signal
  const act = useCallback(async (item, type) => {
    const cur = marks[item.id];
    if (type === 'save') {
      if (cur?.saved && cur.saveId) {
        setMarks((p) => ({ ...p, [item.id]: { ...p[item.id], saved: false, saveId: null } }));
        await Promise.all([
          base44.entities.UserInteraction.delete(cur.saveId),
          persistWeights(updatedWeights(weights, item, -1)),
        ]);
        return;
      }
      setMarks((p) => ({ ...p, [item.id]: { ...p[item.id], saved: true } }));
      const [rec] = await Promise.all([
        base44.entities.UserInteraction.create({ content_id: item.id, interaction_type: 'save' }),
        persistWeights(updatedWeights(weights, item, 1)),
      ]);
      setMarks((p) => ({ ...p, [item.id]: { ...p[item.id], saved: true, saveId: rec.id } }));
      return;
    }
    if (cur?.rating === 'like') return unrate(item);
    setMarks((p) => ({ ...p, [item.id]: { ...p[item.id], rating: 'like' } }));
    const [rec] = await Promise.all([
      base44.entities.UserInteraction.create({ content_id: item.id, interaction_type: 'like' }),
      persistWeights(updatedWeights(weights, item, 1)),
    ]);
    setMarks((p) => ({ ...p, [item.id]: { ...p[item.id], rating: 'like', ratingId: rec.id } }));
  }, [marks, weights, unrate]);

  // Wipes every like and zeroes the weights. Saved items are kept.
  const reset = useCallback(async () => {
    if (!user) return;
    setMarks((p) => {
      const next = {};
      for (const [id, m] of Object.entries(p)) {
        if (m.saved) next[id] = { saved: true, saveId: m.saveId };
      }
      return next;
    });
    setWeights({});
    await Promise.all([
      base44.entities.UserInteraction.deleteMany({ created_by_id: user.id, interaction_type: 'like' }),
      base44.auth.updateMe({ vibe_tags: {}, vibe_profile: '' }),
    ]);
  }, [user]);

  return { user, weights, marks, act, unrate, reset, loading };
}
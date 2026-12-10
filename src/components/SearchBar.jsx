import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { usePreviewPlayer, PLAYER_CLOSED } from '@/lib/PreviewPlayer';
import { searchItunesSongs } from '@/lib/itunesSearch';
import SearchResultRow from '@/components/SearchResultRow';
import RecentSearches from '@/components/RecentSearches';
import { getRecentSearches, addRecentSearch, clearRecentSearches } from '@/lib/recentSearches';
import SearchSlash from '@/components/SearchSlash';
import ShimmerPlaceholder from '@/components/ShimmerPlaceholder';
import VoiceSearchButton from '@/components/VoiceSearchButton';
import SearchClearButton from '@/components/SearchClearButton';
import { SEARCH_REQUESTED } from '@/lib/searchRequest';
import { searchPlaceholder } from '@/lib/searchPlaceholder';
import SearchCategoryChips from '@/components/SearchCategoryChips';
import { OPEN_ITEM } from '@/components/SearchItemOverlay';

export const LIBRARY_UPDATED = 'library-updated';

// The app ships with fictional, generated content only — no third-party catalogue.
// Flip this to true (and supply your own music API) to re-enable external lookup;
// the iTunes code below is left intact as a working reference.
const EXTERNAL_MUSIC_SEARCH = false;

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [content, setContent] = useState(null);
  const [itunes, setItunes] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedUrls, setSavedUrls] = useState({});
  const [open, setOpen] = useState(false);
  const [chip, setChip] = useState('All');
  const [recent, setRecent] = useState(getRecentSearches);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const category = params.get('category') || 'Music';
  const isMusic = category === 'Music' && EXTERNAL_MUSIC_SEARCH;
  const { toggle } = usePreviewPlayer(null);
  const { pathname, search } = useLocation();

  // Reset the search box whenever the page or category changes
  useEffect(() => {
    setQuery('');
    setOpen(false);
  }, [pathname, search]);

  // Clear the search when the mini-player is closed
  useEffect(() => {
    const reset = () => { setQuery(''); setOpen(false); };
    window.addEventListener(PLAYER_CLOSED, reset);
    return () => window.removeEventListener(PLAYER_CLOSED, reset);
  }, []);

  // Another part of the app (e.g. "More from Artist") handing us a term
  useEffect(() => {
    const onRequest = (e) => {
      ensureContent();
      setQuery(e.detail);
      setOpen(true);
      inputRef.current?.focus();
    };
    window.addEventListener(SEARCH_REQUESTED, onRequest);
    return () => window.removeEventListener(SEARCH_REQUESTED, onRequest);
  });

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Debounced iTunes lookup for the Music category
  useEffect(() => {
    if (!isMusic) return;
    const term = query.trim();
    if (!term) { setItunes(null); return; }
    setItunes(null);
    let cancelled = false;
    const t = setTimeout(() => {
      searchItunesSongs(term).then((results) => {
        if (!cancelled) setItunes(results);
      });
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [query, isMusic]);

  const ensureContent = () => {
    if (!isMusic && !content) base44.entities.ContentLibrary.list('-created_date', 1000).then(setContent);
  };

  const localResults = query.trim()
    ? (content || [])
        .filter((c) => (chip === 'All' || c.category === chip) && c.title.toLowerCase().includes(query.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const remember = (cover, subtitle) => {
    addRecentSearch({ term: query.trim(), cover, subtitle });
    setRecent(getRecentSearches());
  };

  const clearRecent = () => {
    clearRecentSearches();
    setRecent([]);
  };

  const pickLocal = (item) => {
    remember(item.cover_art_url, `${item.category} · ${item.genre}`);
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    // Legal pages have no details overlay: go home and open it there
    if (['/privacy', '/terms', '/accessibility'].includes(pathname)) {
      navigate(`/?category=${item.category}`, { state: { openItem: item } });
      return;
    }
    // Open the details card over the current page, no route change
    window.dispatchEvent(new CustomEvent(OPEN_ITEM, { detail: item }));
  };

  // Find or create the library record for an iTunes track
  const ensureItem = async (track) => {
    const existing = await base44.entities.ContentLibrary.filter({ preview_url: track.preview_url }, '-created_date', 1);
    if (existing[0]) return existing[0];
    const item = await base44.entities.ContentLibrary.create({
      category: 'Music',
      title: track.title,
      artist: track.artist,
      cover_art_url: track.cover_art_url,
      preview_url: track.preview_url,
      genre: track.genre,
      ai_vibe_tags: [],
    });
    window.dispatchEvent(new CustomEvent(LIBRARY_UPDATED));
    return item;
  };

  const pickItunes = async (track) => {
    remember(track.cover_art_url, `${track.artist} · ${track.genre}`);
    setSaving(true);
    const item = await ensureItem(track);
    setSaving(false);
    // Keep the query and results open while the track plays
    if (pathname !== '/') navigate('/?category=Music');
    toggle(item.id, item.preview_url, item);
  };

  // Heart button: add to the Vault without playing
  const saveItunes = async (track) => {
    if (savedUrls[track.preview_url]) return;
    setSavedUrls((p) => ({ ...p, [track.preview_url]: true }));
    const item = await ensureItem(track);
    const me = await base44.auth.me().catch(() => null);
    if (!me) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    const already = await base44.entities.UserInteraction.filter({ content_id: item.id, interaction_type: 'save', created_by_id: me.id }, '-created_date', 1);
    if (!already[0]) await base44.entities.UserInteraction.create({ content_id: item.id, interaction_type: 'save' });
  };

  const results = isMusic ? itunes : localResults;
  const pending = isMusic ? itunes === null : !content;

  return (
    <div ref={wrapRef} className="relative w-full">
      <div data-search-field className="relative h-[42px] w-full bg-zinc-900 border-b border-white/[0.08]">
        <SearchSlash />
        {!query && <ShimmerPlaceholder text={searchPlaceholder(category)} />}
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { ensureContent(); setQuery(e.target.value); setOpen(true); }}
          onFocus={() => { ensureContent(); setOpen(true); }}
          aria-label="Search"
          className="peer h-full w-full border-0 bg-transparent pl-[34px] pr-[76px] max-[767px]:pl-[42px] text-caption-plain text-zinc-100 focus:outline-none"
        />
        {/* Focus glow: the bottom hairline softly lights up while the field is active */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-white/0 transition-[background-color,box-shadow] duration-300 peer-focus:bg-white/60 peer-focus:shadow-[0_0_10px_1px_rgba(255,255,255,0.35)]"
        />
        {query && (
          <SearchClearButton
            onClear={() => { setQuery(''); setOpen(false); inputRef.current?.focus(); }}
          />
        )}
        <VoiceSearchButton onResult={(text) => { ensureContent(); setQuery(text); setOpen(true); }} />
      </div>
      {open && !query.trim() && (
        <RecentSearches items={recent} width="100%" onPick={(term) => { ensureContent(); setQuery(term); }} onClear={clearRecent} />
      )}
      {open && query.trim() && (
        <div className="absolute top-[44px] left-0 w-full border border-white/[0.06] bg-zinc-900/95 backdrop-blur-xl shadow-2xl overflow-hidden">
          {saving ? (
            <p className="px-4 py-3 text-caption-italic text-zinc-500">Saving...</p>
          ) : !results || results.length === 0 ? (
            <p className="px-4 py-3 text-caption-italic text-zinc-500">{pending ? 'Searching...' : 'No matches found.'}</p>
          ) : isMusic ? (
            results.map((track) => (
              <SearchResultRow
                key={track.preview_url}
                cover={track.cover_art_url}
                title={track.title}
                subtitle={`${track.artist} · ${track.genre}`}
                onClick={() => pickItunes(track)}
                onSave={() => saveItunes(track)}
                saved={!!savedUrls[track.preview_url]}
              />
            ))
          ) : (
            results.map((item) => (
              <SearchResultRow
                key={item.id}
                cover={item.cover_art_url}
                title={item.title}
                subtitle={`${item.category} · ${item.genre}`}
                onClick={() => pickLocal(item)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import SearchSlash from '@/components/SearchSlash';
import SearchClearButton from '@/components/SearchClearButton';
import { fetchTmdb, posterUrl, profileUrl } from '@/lib/tmdb';
import { itemPath } from '@/lib/mediaLinks';
import { personPath } from '@/lib/personLinks';

const TYPE_LABEL = { movie: 'Film', tv: 'Show', person: 'Person' };

const thumbFor = (entry) => {
  if (entry.media_type === 'person') return profileUrl(entry.profile, 'w92');
  return posterUrl(entry.poster, 'w92');
};

/**
 * The narrow search field that lives in the sticky bar: a slash, a quiet
 * placeholder, and a hairline that lights up while it has focus. It answers as
 * you type — films, shows and people — and submitting hands the term to the
 * search page.
 */
export default function HeaderSearch() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const urlQuery = params.get('q') || '';
  const [query, setQuery] = useState(urlQuery);
  const [suggestions, setSuggestions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    setQuery(pathname === '/search' ? urlQuery : '');
    setOpen(false);
  }, [pathname, urlQuery]);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setFetching(false);
      return undefined;
    }
    let alive = true;
    setFetching(true);
    const timer = window.setTimeout(() => {
      fetchTmdb({ action: 'searchAll', query: term, page: 1 })
        .then((res) => {
          if (alive) setSuggestions((res.items || []).slice(0, 6));
        })
        .catch(() => { if (alive) setSuggestions([]); })
        .finally(() => { if (alive) setFetching(false); });
    }, 280);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const onDown = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const close = () => {
    setOpen(false);
    inputRef.current?.blur();
  };

  const submit = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    close();
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const goTo = (entry) => {
    close();
    navigate(entry.media_type === 'person' ? personPath(entry) : itemPath(entry));
  };

  const seeAll = () => {
    const term = query.trim();
    if (!term) return;
    close();
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const showPanel = open && query.trim().length >= 2;

  return (
    <form onSubmit={submit} role="search" className="relative w-full" ref={boxRef}>
      <div data-search-field className="relative h-[42px] w-full bg-zinc-900 border-b border-white/[0.08]">
        <SearchSlash />
        {!query && (
          <span className="pointer-events-none absolute inset-y-0 left-[34px] flex items-center text-caption-plain text-zinc-600 max-[767px]:left-[42px]">
            Search films, shows, people…
          </span>
        )}
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}
          aria-label="Search films, shows and people"
          aria-expanded={showPanel}
          autoComplete="off"
          className="peer h-full w-full border-0 bg-transparent pl-[34px] pr-[42px] max-[767px]:pl-[42px] text-caption-plain text-zinc-100 focus:outline-none"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-white/0 transition-[background-color,box-shadow] duration-300 peer-focus:bg-white/60 peer-focus:shadow-[0_0_10px_1px_rgba(255,255,255,0.35)]"
        />
        {query && <SearchClearButton onClear={() => { setQuery(''); setOpen(false); inputRef.current?.focus(); }} />}
      </div>

      {showPanel ? (
        <div
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-[calc(100%+7px)] z-50 overflow-hidden rounded-[10px] border border-white/10 bg-black shadow-[0_28px_70px_-24px_rgba(0,0,0,0.95)]"
        >
          {fetching && !suggestions.length ? (
            <p className="px-4 py-3 text-caption-italic text-zinc-500">Searching…</p>
          ) : null}

          {!fetching && !suggestions.length ? (
            <p className="px-4 py-3 text-caption-italic text-zinc-500">Nothing answers to that name yet.</p>
          ) : null}

          {suggestions.map((entry) => {
            const thumb = thumbFor(entry);
            return (
              <button
                key={`${entry.media_type}-${entry.id}`}
                type="button"
                onClick={() => goTo(entry)}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/5"
              >
                <span className="h-[54px] w-[38px] shrink-0 overflow-hidden rounded-[3px] bg-white/10">
                  {thumb ? <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-title-notch text-zinc-200">{entry.title}</span>
                  <span className="mt-0.5 block truncate text-caption-italic text-zinc-500">
                    {[TYPE_LABEL[entry.media_type], entry.year || entry.department].filter(Boolean).join('  ·  ')}
                  </span>
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={seeAll}
            className="w-full border-t border-white/10 px-4 py-3 text-left text-caption-italic text-zinc-400 transition-colors hover:text-white"
          >
            See all results for “{query.trim()}” &rarr;
          </button>
        </div>
      ) : null}
    </form>
  );
}
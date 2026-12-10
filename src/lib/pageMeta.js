import { useEffect } from 'react';

const setMeta = (attr, name, content) => {
  let tag = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const setCanonical = (href) => {
  let tag = document.head.querySelector('link[rel="canonical"]');
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', 'canonical');
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
};

/**
 * Search engines cut a description around 155 characters, so long synopses are
 * clipped on a word-friendly boundary instead of mid-sentence; an empty one
 * falls back to the page's own hand-written line.
 */
export const metaDescription = (text, fallback = '') => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return fallback;
  if (clean.length <= 155) return clean;
  const cut = clean.slice(0, 152);
  const space = cut.lastIndexOf(' ');
  return `${(space > 100 ? cut.slice(0, space) : cut).replace(/[,.;:\s]+$/, '')}…`;
};

/**
 * Keeps the document title, description, canonical URL and social tags in step
 * with the page that is on screen — the static HTML only carries the home
 * page's defaults, so every route states its own.
 */
export function usePageMeta({ title, description, path, image, robots }) {
  useEffect(() => {
    if (title) {
      document.title = title;
      setMeta('property', 'og:title', title);
      setMeta('name', 'twitter:title', title);
    }
    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
      setMeta('name', 'twitter:description', description);
    }
    if (path) {
      const url = `${window.location.origin}${path}`;
      setCanonical(url);
      setMeta('property', 'og:url', url);
    }
    if (image) {
      setMeta('property', 'og:image', image);
      setMeta('name', 'twitter:image', image);
      setMeta('name', 'twitter:card', 'summary_large_image');
    }
    // Private rooms stay out of the index; every other page keeps the site default
    if (robots) setMeta('name', 'robots', robots);
  }, [title, description, path, image, robots]);
}
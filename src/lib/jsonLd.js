import { useEffect } from 'react';

/**
 * Adds one structured-data block to the head for the page on screen, so search
 * engines read the page's own meaning (an FAQ, an organisation) rather than
 * only its copy. Removed again when the page unmounts.
 */
export function useJsonLd(id, data) {
  useEffect(() => {
    if (!data) return undefined;
    let tag = document.head.querySelector(`script[data-jsonld="${id}"]`);
    if (!tag) {
      tag = document.createElement('script');
      tag.type = 'application/ld+json';
      tag.setAttribute('data-jsonld', id);
      document.head.appendChild(tag);
    }
    tag.textContent = JSON.stringify(data);
    return () => {
      // An empty block is worse than none: drop the tag with the page
      tag.remove();
    };
  }, [id, data]);
}
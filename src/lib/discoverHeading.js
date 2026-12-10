// Two-line Discover H1 per category; Music is the fallback
const HEADINGS = {
  Music: ['Curated soundscapes', 'for your mind'],
  Movies: ['Curated scenes', 'for your mind'],
  Books: ['Curated pages', 'for your mind'],
};

export const discoverHeading = (category) => HEADINGS[category] || HEADINGS.Music;
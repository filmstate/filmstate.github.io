// The choices the advanced filter offers. Kept as plain data so the panel and
// the page read the same list, and every option maps straight onto a TMDB
// discover parameter.

export const SORTS = [
  { value: 'popularity.desc', label: 'Most popular' },
  { value: 'vote_average.desc', label: 'Highest rated' },
  { value: 'primary_release_date.desc', label: 'Newest first' },
  { value: 'primary_release_date.asc', label: 'Oldest first' },
  { value: 'revenue.desc', label: 'Biggest earner' },
  { value: 'vote_count.desc', label: 'Most voted' },
];

export const RATINGS = [
  { value: '', label: 'Any score' },
  { value: '6', label: '6.0 and up' },
  { value: '7', label: '7.0 and up' },
  { value: '7.5', label: '7.5 and up' },
  { value: '8', label: '8.0 and up' },
];

export const RUNTIMES = [
  { value: '', label: 'Any length' },
  { value: '90', label: 'Under 1h 30m' },
  { value: '100', label: 'Under 1h 40m' },
  { value: '120', label: 'Under 2h' },
  { value: '150', label: 'Under 2h 30m' },
];

export const LANGUAGES = [
  { value: '', label: 'Any language' },
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'bn', label: 'Bengali' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'zh', label: 'Chinese' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'ru', label: 'Russian' },
  { value: 'tr', label: 'Turkish' },
  { value: 'ar', label: 'Arabic' },
  { value: 'fa', label: 'Persian' },
  { value: 'th', label: 'Thai' },
  { value: 'id', label: 'Indonesian' },
  { value: 'sv', label: 'Swedish' },
  { value: 'da', label: 'Danish' },
  { value: 'nl', label: 'Dutch' },
  { value: 'pl', label: 'Polish' },
  { value: 'uk', label: 'Ukrainian' },
];

export const COUNTRIES = [
  { value: '', label: 'Any country' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'IN', label: 'India' },
  { value: 'BD', label: 'Bangladesh' },
  { value: 'JP', label: 'Japan' },
  { value: 'KR', label: 'South Korea' },
  { value: 'CN', label: 'China' },
  { value: 'FR', label: 'France' },
  { value: 'ES', label: 'Spain' },
  { value: 'DE', label: 'Germany' },
  { value: 'IT', label: 'Italy' },
  { value: 'BR', label: 'Brazil' },
  { value: 'MX', label: 'Mexico' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'TR', label: 'Türkiye' },
  { value: 'NG', label: 'Nigeria' },
];

const THIS_YEAR = new Date().getFullYear();

export const YEARS = Array.from({ length: THIS_YEAR - 1949 }, (_, i) => THIS_YEAR - i);

// The decades the browse links offer
export const DECADES = [2020, 2010, 2000, 1990, 1980, 1970, 1960];
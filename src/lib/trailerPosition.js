const key = (id) => `trailer:position:${id}`;

export const readTrailerPosition = (id) => {
  const v = parseFloat(localStorage.getItem(key(id)));
  return Number.isFinite(v) ? v : 0;
};

export const writeTrailerPosition = (id, seconds) => {
  localStorage.setItem(key(id), String(seconds));
};

export const clearTrailerPosition = (id) => {
  localStorage.removeItem(key(id));
};

export const formatTime = (s) => {
  const m = Math.floor((s || 0) / 60);
  const sec = Math.floor((s || 0) % 60);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};
const ITUNES_BASE_URL = 'https://itunes.apple.com';
const CACHE_TTL_MS = 5 * 60 * 1000;
const ALBUM_COLORS = ['#2a4365', '#22543d', '#742a2a', '#44337a', '#234e52', '#744210'];

const cache = new Map();

const getCached = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
};

const setCached = (key, data) => {
  cache.set(key, { data, timestamp: Date.now() });
};

const formatDuration = (millis) => {
  if (!millis || Number.isNaN(millis)) return '0:30';
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const upgradeArtwork = (url) => {
  if (!url) return '';
  return url.replace('100x100bb', '600x600bb');
};

const mapTrack = (item) => ({
  id: item.trackId,
  name: item.trackName,
  artist: item.artistName,
  albumName: item.collectionName,
  album_id: item.collectionId,
  image: upgradeArtwork(item.artworkUrl100),
  file: item.previewUrl,
  desc: item.collectionName ? `${item.artistName} • ${item.collectionName}` : item.artistName,
  duration: formatDuration(item.trackTimeMillis)
});

const mapAlbum = (item, index = 0) => ({
  id: item.collectionId,
  name: item.collectionName,
  artist: item.artistName,
  image: upgradeArtwork(item.artworkUrl100),
  desc: `${item.artistName}${item.primaryGenreName ? ` • ${item.primaryGenreName}` : ''}`,
  bgColor: ALBUM_COLORS[index % ALBUM_COLORS.length]
});

export const fetchExternalSongs = async (query = 'top hits') => {
  const term = (query || 'top hits').trim();
  const cacheKey = `songs:${term.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const url = `${ITUNES_BASE_URL}/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=24`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`External music API error: ${response.status}`);
  }

  const json = await response.json();
  const songs = (json.results || [])
    .filter((item) => item.wrapperType === 'track' && item.previewUrl && item.trackName)
    .map(mapTrack);

  setCached(cacheKey, songs);
  return songs;
};

export const fetchExternalAlbums = async (query = 'top hits') => {
  const term = (query || 'top hits').trim();
  const cacheKey = `albums:${term.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const url = `${ITUNES_BASE_URL}/search?term=${encodeURIComponent(term)}&media=music&entity=album&limit=12`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`External music API error: ${response.status}`);
  }

  const json = await response.json();
  const albums = (json.results || [])
    .filter((item) => item.wrapperType === 'collection' && item.collectionName)
    .map((item, idx) => mapAlbum(item, idx));

  setCached(cacheKey, albums);
  return albums;
};

export const fetchExternalAlbumSongs = async (albumId) => {
  const cacheKey = `album-songs:${albumId}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const url = `${ITUNES_BASE_URL}/lookup?id=${encodeURIComponent(albumId)}&entity=song`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`External music API error: ${response.status}`);
  }

  const json = await response.json();
  const songs = (json.results || [])
    .filter((item) => item.wrapperType === 'track' && item.previewUrl && item.trackName)
    .map(mapTrack);

  setCached(cacheKey, songs);
  return songs;
};

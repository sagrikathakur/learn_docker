const API_BASE_URL = '/api';
const ITUNES_BASE_URL = 'https://itunes.apple.com';
const ALBUM_COLORS = ['#2a4365', '#22543d', '#742a2a', '#44337a', '#234e52', '#744210'];

const formatDuration = (millis) => {
  if (!millis || Number.isNaN(millis)) return '0:30';
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const mapItunesTrack = (item) => ({
  id: item.trackId,
  name: item.trackName,
  artist: item.artistName,
  albumName: item.collectionName,
  album_id: item.collectionId,
  image: item.artworkUrl100?.replace('100x100bb', '600x600bb') || item.artworkUrl100,
  file: item.previewUrl,
  desc: item.collectionName ? `${item.artistName} • ${item.collectionName}` : item.artistName,
  duration: formatDuration(item.trackTimeMillis)
});

const mapItunesAlbum = (item, index = 0) => ({
  id: item.collectionId,
  name: item.collectionName,
  artist: item.artistName,
  image: item.artworkUrl100?.replace('100x100bb', '600x600bb') || item.artworkUrl100,
  desc: `${item.artistName}${item.primaryGenreName ? ` • ${item.primaryGenreName}` : ''}`,
  bgColor: ALBUM_COLORS[index % ALBUM_COLORS.length]
});

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const fetchHealthStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) return false;
    const data = await response.json();
    return data.success;
  } catch (error) {
    return false;
  }
};

// Auth API Calls
export const registerUserApi = async (name, email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    return { success: false, message: 'Network error registering user' };
  }
};

export const loginUserApi = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    return { success: false, message: 'Network error logging in' };
  }
};

export const fetchItunesSongs = async (query = 'top hits') => {
  try {
    const term = (query || 'top hits').trim();
    const response = await fetch(
      `${ITUNES_BASE_URL}/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=24`
    );
    if (!response.ok) throw new Error('Failed to fetch from iTunes');
    const json = await response.json();
    return (json.results || [])
      .filter((item) => item.wrapperType === 'track' && item.previewUrl && item.trackName)
      .map(mapItunesTrack);
  } catch {
    return null;
  }
};

export const fetchItunesAlbums = async (query = 'top hits') => {
  try {
    const term = (query || 'top hits').trim();
    const response = await fetch(
      `${ITUNES_BASE_URL}/search?term=${encodeURIComponent(term)}&media=music&entity=album&limit=12`
    );
    if (!response.ok) throw new Error('Failed to fetch albums from iTunes');
    const json = await response.json();
    return (json.results || [])
      .filter((item) => item.wrapperType === 'collection' && item.collectionName)
      .map((item, idx) => mapItunesAlbum(item, idx));
  } catch {
    return null;
  }
};

export const fetchItunesAlbumSongs = async (albumId) => {
  try {
    const response = await fetch(
      `${ITUNES_BASE_URL}/lookup?id=${encodeURIComponent(albumId)}&entity=song`
    );
    if (!response.ok) throw new Error('Failed to fetch album songs from iTunes');
    const json = await response.json();
    return (json.results || [])
      .filter((item) => item.wrapperType === 'track' && item.previewUrl && item.trackName)
      .map(mapItunesTrack);
  } catch {
    return null;
  }
};

export const fetchSongsFromApi = async (query = '') => {
  try {
    const qs = query ? `?q=${encodeURIComponent(query)}` : '';
    const response = await fetch(`${API_BASE_URL}/songs${qs}`);
    if (!response.ok) throw new Error('Failed to fetch songs');
    const data = await response.json();
    return data.data;
  } catch {
    return null;
  }
};

export const fetchAlbumsFromApi = async (query = '') => {
  try {
    const qs = query ? `?q=${encodeURIComponent(query)}` : '';
    const response = await fetch(`${API_BASE_URL}/albums${qs}`);
    if (!response.ok) throw new Error('Failed to fetch albums');
    const data = await response.json();
    return data.data;
  } catch {
    return null;
  }
};

export const fetchAlbumSongsFromApi = async (albumId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/songs?albumId=${encodeURIComponent(albumId)}`);
    if (!response.ok) throw new Error('Failed to fetch album songs');
    const data = await response.json();
    return data.data;
  } catch {
    return null;
  }
};

// Playlist CRUD API Calls
export const fetchPlaylistsFromApi = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/playlists`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch playlists');
    const data = await response.json();
    return data.data;
  } catch (error) {
    return [];
  }
};

export const createPlaylistApi = async (name, desc) => {
  try {
    const response = await fetch(`${API_BASE_URL}/playlists`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, desc })
    });
    if (!response.ok) throw new Error('Failed to create playlist');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error creating playlist:', error);
    return null;
  }
};

export const updatePlaylistApi = async (id, name, desc) => {
  try {
    const response = await fetch(`${API_BASE_URL}/playlists/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, desc })
    });
    if (!response.ok) throw new Error('Failed to update playlist');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error updating playlist:', error);
    return null;
  }
};

export const deletePlaylistApi = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/playlists/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to delete playlist');
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Error deleting playlist:', error);
    return false;
  }
};

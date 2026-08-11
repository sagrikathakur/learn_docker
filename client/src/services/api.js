const API_BASE_URL = '/api';

export const fetchHealthStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) return false;
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.warn('Backend API connection check failed:', error);
    return false;
  }
};

export const fetchSongsFromApi = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/songs`);
    if (!response.ok) throw new Error('Failed to fetch songs');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.warn('Error fetching songs from API, using fallback data:', error);
    return null;
  }
};

export const fetchAlbumsFromApi = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/albums`);
    if (!response.ok) throw new Error('Failed to fetch albums');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.warn('Error fetching albums from API, using fallback data:', error);
    return null;
  }
};

export const fetchPlaylistsFromApi = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/playlists`);
    if (!response.ok) throw new Error('Failed to fetch playlists');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.warn('Error fetching playlists from API:', error);
    return [];
  }
};

export const createPlaylistApi = async (name, desc) => {
  try {
    const response = await fetch(`${API_BASE_URL}/playlists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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

export const createSongApi = async (songData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/songs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(songData)
    });
    if (!response.ok) throw new Error('Failed to create song');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error creating song:', error);
    return null;
  }
};

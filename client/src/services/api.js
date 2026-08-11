const API_BASE_URL = '/api';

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

export const fetchSongsFromApi = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/songs`);
    if (!response.ok) throw new Error('Failed to fetch songs');
    const data = await response.json();
    return data.data;
  } catch (error) {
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

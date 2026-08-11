import { PlaylistModel } from '../models/playlistModel.js';

export const getPlaylists = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const playlists = await PlaylistModel.findAll(userId);
    res.json({ success: true, count: playlists.length, data: playlists });
  } catch (error) {
    next(error);
  }
};

export const getPlaylistById = async (req, res, next) => {
  try {
    const playlist = await PlaylistModel.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }
    res.json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
};

export const createPlaylist = async (req, res, next) => {
  try {
    const { name, desc } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Playlist name is required' });
    }
    const userId = req.user ? req.user.id : null;
    const newPlaylist = await PlaylistModel.create({ name, desc, userId });
    res.status(201).json({ success: true, data: newPlaylist });
  } catch (error) {
    next(error);
  }
};

export const updatePlaylist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, desc } = req.body;
    const updatedPlaylist = await PlaylistModel.update(id, { name, desc });
    if (!updatedPlaylist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }
    res.json({ success: true, data: updatedPlaylist });
  } catch (error) {
    next(error);
  }
};

export const deletePlaylist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await PlaylistModel.remove(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }
    res.json({ success: true, message: 'Playlist deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const addSongToPlaylist = async (req, res, next) => {
  try {
    const { playlistId, songId } = req.params;
    const playlist = await PlaylistModel.addSong(playlistId, songId);
    res.json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
};

export const removeSongFromPlaylist = async (req, res, next) => {
  try {
    const { playlistId, songId } = req.params;
    const playlist = await PlaylistModel.removeSong(playlistId, songId);
    res.json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
};

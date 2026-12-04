import { SongModel } from '../models/songModel.js';
import {
  fetchExternalSongs,
  fetchExternalAlbumSongs
} from '../services/externalMusicService.js';

export const getSongs = async (req, res, next) => {
  try {
    const { albumId, q } = req.query;
    let songs = [];

    try {
      songs = albumId
        ? await fetchExternalAlbumSongs(albumId)
        : await fetchExternalSongs(q);
    } catch (extError) {
      console.warn('External song fetch failed, falling back to database:', extError.message);
      songs = albumId
        ? await SongModel.findByAlbum(albumId)
        : await SongModel.findAll();
    }

    res.json({ success: true, count: songs.length, data: songs });
  } catch (error) {
    next(error);
  }
};

export const getSongById = async (req, res, next) => {
  try {
    const song = await SongModel.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }
    res.json({ success: true, data: song });
  } catch (error) {
    next(error);
  }
};

export const createSong = async (req, res, next) => {
  try {
    const { name, image, file, desc, duration, albumId } = req.body;
    if (!name || !image || !file) {
      return res.status(400).json({ success: false, message: 'Name, image, and audio file URL are required' });
    }
    const newSong = await SongModel.create({ name, image, file, desc, duration, albumId });
    res.status(201).json({ success: true, data: newSong });
  } catch (error) {
    next(error);
  }
};

export const updateSong = async (req, res, next) => {
  try {
    const updatedSong = await SongModel.update(req.params.id, req.body);
    if (!updatedSong) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }
    res.json({ success: true, data: updatedSong });
  } catch (error) {
    next(error);
  }
};

export const deleteSong = async (req, res, next) => {
  try {
    const deleted = await SongModel.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }
    res.json({ success: true, message: 'Song deleted successfully' });
  } catch (error) {
    next(error);
  }
};

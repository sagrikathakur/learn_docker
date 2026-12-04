import { AlbumModel } from '../models/albumModel.js';
import { fetchExternalAlbums } from '../services/externalMusicService.js';

export const getAlbums = async (req, res, next) => {
  try {
    const { q } = req.query;
    let albums = [];

    try {
      albums = await fetchExternalAlbums(q);
    } catch (extError) {
      console.warn('External album fetch failed, falling back to database:', extError.message);
      albums = await AlbumModel.findAll();
    }

    res.json({ success: true, count: albums.length, data: albums });
  } catch (error) {
    next(error);
  }
};

export const getAlbumById = async (req, res, next) => {
  try {
    const album = await AlbumModel.findById(req.params.id);
    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }
    res.json({ success: true, data: album });
  } catch (error) {
    next(error);
  }
};

export const createAlbum = async (req, res, next) => {
  try {
    const { name, image, desc, bgColor } = req.body;
    if (!name || !image) {
      return res.status(400).json({ success: false, message: 'Name and image are required' });
    }
    const newAlbum = await AlbumModel.create({ name, image, desc, bgColor });
    res.status(201).json({ success: true, data: newAlbum });
  } catch (error) {
    next(error);
  }
};

export const updateAlbum = async (req, res, next) => {
  try {
    const updatedAlbum = await AlbumModel.update(req.params.id, req.body);
    if (!updatedAlbum) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }
    res.json({ success: true, data: updatedAlbum });
  } catch (error) {
    next(error);
  }
};

export const deleteAlbum = async (req, res, next) => {
  try {
    const deleted = await AlbumModel.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }
    res.json({ success: true, message: 'Album deleted successfully' });
  } catch (error) {
    next(error);
  }
};

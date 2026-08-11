import express from 'express';
import {
  getPlaylists,
  getPlaylistById,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist
} from '../controllers/playlistController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, getPlaylists);
router.get('/:id', optionalAuth, getPlaylistById);
router.post('/', optionalAuth, createPlaylist);
router.put('/:id', optionalAuth, updatePlaylist);
router.delete('/:id', optionalAuth, deletePlaylist);

router.post('/:playlistId/songs/:songId', optionalAuth, addSongToPlaylist);
router.delete('/:playlistId/songs/:songId', optionalAuth, removeSongFromPlaylist);

export default router;

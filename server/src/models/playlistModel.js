import { query } from '../config/db.js';

export const PlaylistModel = {
  async findAll(userId = null) {
    if (userId) {
      const res = await query(
        'SELECT id, name, desc_text AS "desc", user_id, created_at FROM playlists WHERE user_id = $1 ORDER BY id DESC',
        [userId]
      );
      return res.rows;
    }
    const res = await query('SELECT id, name, desc_text AS "desc", user_id, created_at FROM playlists ORDER BY id DESC');
    return res.rows;
  },

  async findById(id) {
    const playlistRes = await query('SELECT id, name, desc_text AS "desc", user_id, created_at FROM playlists WHERE id = $1', [id]);
    if (!playlistRes.rows[0]) return null;

    const songsRes = await query(
      `SELECT s.id, s.name, s.image, s.file, s.desc_text AS "desc", s.duration 
       FROM songs s
       JOIN playlist_songs ps ON s.id = ps.song_id
       WHERE ps.playlist_id = $1`,
      [id]
    );

    return {
      ...playlistRes.rows[0],
      songs: songsRes.rows
    };
  },

  async create({ name, desc, userId = null }) {
    const res = await query(
      'INSERT INTO playlists (name, desc_text, user_id) VALUES ($1, $2, $3) RETURNING id, name, desc_text AS "desc", user_id, created_at',
      [name, desc, userId]
    );
    return res.rows[0];
  },

  async update(id, { name, desc }) {
    const res = await query(
      `UPDATE playlists 
       SET name = COALESCE($1, name), 
           desc_text = COALESCE($2, desc_text) 
       WHERE id = $3 
       RETURNING id, name, desc_text AS "desc", user_id, created_at`,
      [name, desc, id]
    );
    return res.rows[0];
  },

  async addSong(playlistId, songId) {
    await query(
      'INSERT INTO playlist_songs (playlist_id, song_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [playlistId, songId]
    );
    return this.findById(playlistId);
  },

  async removeSong(playlistId, songId) {
    await query(
      'DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2',
      [playlistId, songId]
    );
    return this.findById(playlistId);
  },

  async remove(id) {
    const res = await query('DELETE FROM playlists WHERE id = $1 RETURNING id', [id]);
    return res.rows[0];
  }
};

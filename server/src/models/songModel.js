import { query } from '../config/db.js';

export const SongModel = {
  async findAll() {
    const res = await query(
      'SELECT id, name, image, file, desc_text AS "desc", duration, album_id, created_at FROM songs ORDER BY id ASC'
    );
    return res.rows;
  },

  async findById(id) {
    const res = await query(
      'SELECT id, name, image, file, desc_text AS "desc", duration, album_id, created_at FROM songs WHERE id = $1',
      [id]
    );
    return res.rows[0];
  },

  async findByAlbum(albumId) {
    const res = await query(
      'SELECT id, name, image, file, desc_text AS "desc", duration, album_id, created_at FROM songs WHERE album_id = $1 ORDER BY id ASC',
      [albumId]
    );
    return res.rows;
  },

  async create({ name, image, file, desc, duration, albumId }) {
    const res = await query(
      'INSERT INTO songs (name, image, file, desc_text, duration, album_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, image, file, desc_text AS "desc", duration, album_id, created_at',
      [name, image, file, desc, duration || '3:00', albumId || null]
    );
    return res.rows[0];
  },

  async update(id, { name, image, file, desc, duration, albumId }) {
    const res = await query(
      `UPDATE songs 
       SET name = COALESCE($1, name), 
           image = COALESCE($2, image), 
           file = COALESCE($3, file), 
           desc_text = COALESCE($4, desc_text), 
           duration = COALESCE($5, duration), 
           album_id = COALESCE($6, album_id) 
       WHERE id = $7 
       RETURNING id, name, image, file, desc_text AS "desc", duration, album_id, created_at`,
      [name, image, file, desc, duration, albumId, id]
    );
    return res.rows[0];
  },

  async remove(id) {
    const res = await query('DELETE FROM songs WHERE id = $1 RETURNING id', [id]);
    return res.rows[0];
  }
};

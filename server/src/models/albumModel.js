import { query } from '../config/db.js';

export const AlbumModel = {
  async findAll() {
    const res = await query('SELECT id, name, image, desc_text AS "desc", bg_color AS "bgColor", created_at FROM albums ORDER BY id ASC');
    return res.rows;
  },

  async findById(id) {
    const res = await query('SELECT id, name, image, desc_text AS "desc", bg_color AS "bgColor", created_at FROM albums WHERE id = $1', [id]);
    return res.rows[0];
  },

  async create({ name, image, desc, bgColor }) {
    const res = await query(
      'INSERT INTO albums (name, image, desc_text, bg_color) VALUES ($1, $2, $3, $4) RETURNING id, name, image, desc_text AS "desc", bg_color AS "bgColor", created_at',
      [name, image, desc, bgColor || '#121212']
    );
    return res.rows[0];
  },

  async update(id, { name, image, desc, bgColor }) {
    const res = await query(
      `UPDATE albums 
       SET name = COALESCE($1, name), 
           image = COALESCE($2, image), 
           desc_text = COALESCE($3, desc_text), 
           bg_color = COALESCE($4, bg_color) 
       WHERE id = $5 
       RETURNING id, name, image, desc_text AS "desc", bg_color AS "bgColor", created_at`,
      [name, image, desc, bgColor, id]
    );
    return res.rows[0];
  },

  async remove(id) {
    const res = await query('DELETE FROM albums WHERE id = $1 RETURNING id', [id]);
    return res.rows[0];
  }
};

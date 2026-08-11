import { query } from '../config/db.js';

export const UserModel = {
  async findByEmail(email) {
    const res = await query('SELECT id, name, email, password, created_at FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    return res.rows[0];
  },

  async findById(id) {
    const res = await query('SELECT id, name, email, created_at FROM users WHERE id = $1', [id]);
    return res.rows[0];
  },

  async create({ name, email, password }) {
    const res = await query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
      [name, email, password]
    );
    return res.rows[0];
  }
};

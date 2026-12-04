import { query } from './db.js';

export const initDb = async () => {
  try {
    // Create Users Table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Albums Table
    await query(`
      CREATE TABLE IF NOT EXISTS albums (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        image TEXT NOT NULL,
        desc_text TEXT,
        bg_color VARCHAR(50) DEFAULT '#121212',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Songs Table
    await query(`
      CREATE TABLE IF NOT EXISTS songs (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        image TEXT NOT NULL,
        file TEXT NOT NULL,
        desc_text TEXT,
        duration VARCHAR(20) DEFAULT '3:00',
        album_id INT REFERENCES albums(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Playlists Table (with optional user_id link)
    await query(`
      CREATE TABLE IF NOT EXISTS playlists (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        desc_text TEXT,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Playlist Songs Junction Table
    await query(`
      CREATE TABLE IF NOT EXISTS playlist_songs (
        playlist_id INT REFERENCES playlists(id) ON DELETE CASCADE,
        song_id INT REFERENCES songs(id) ON DELETE CASCADE,
        PRIMARY KEY (playlist_id, song_id)
      );
    `);

    console.log('Database schema & tables initialized in Neon PostgreSQL successfully.');
  } catch (error) {
    console.error('Database initialization error:', error.message);
  }
};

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

    // Seed default albums if table is empty
    const albumCount = await query('SELECT COUNT(*) FROM albums');
    if (parseInt(albumCount.rows[0].count, 10) === 0) {
      console.log('Seeding initial albums...');
      await query(`
        INSERT INTO albums (name, image, desc_text, bg_color) VALUES
        ('Top 50 Global', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4', 'Your weekly update of the most played tracks', '#2a4365'),
        ('Top 50 India', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745', 'Your weekly update of the most played tracks', '#22543d'),
        ('Trending India', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f', 'Your weekly update of the most played tracks', '#742a2a'),
        ('Trending Global', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819', 'Your weekly update of the most played tracks', '#44337a')
      `);
    }

    // Seed default songs if table is empty
    const songCount = await query('SELECT COUNT(*) FROM songs');
    if (parseInt(songCount.rows[0].count, 10) === 0) {
      console.log('Seeding initial songs...');
      await query(`
        INSERT INTO songs (name, image, file, desc_text, duration) VALUES
        ('Song One', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 'Put a smile on your face with these happy tunes', '6:12'),
        ('Song Two', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 'Put a smile on your face with these happy tunes', '7:05'),
        ('Song Three', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 'Put a smile on your face with these happy tunes', '5:44')
      `);
    }

  } catch (error) {
    console.error('Database initialization error:', error.message);
  }
};

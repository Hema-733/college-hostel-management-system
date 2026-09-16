// backend/db.js
const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const dbUrl = process.env.DATABASE_URL || 'sqlite:./hostel.sqlite';

const isProduction = process.env.NODE_ENV === 'production';
const isNeon = typeof dbUrl === 'string' && (dbUrl.includes('neon.tech') || dbUrl.includes('sslmode=require'));
const isSqlite = process.env.USE_SQLITE === 'true' || (typeof dbUrl === 'string' && dbUrl.startsWith('sqlite'));

let sequelize;

if (isSqlite) {
  const rawPath = dbUrl.startsWith('sqlite:') ? dbUrl.replace(/^sqlite:/, '') : './hostel.sqlite';
  const storagePath = path.isAbsolute(rawPath) ? rawPath : path.join(__dirname, rawPath);
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false
  });
  console.log(`✓ Using SQLite database: ${storagePath}`);
} else {
  sequelize = new Sequelize(dbUrl, {
    logging: false,
    dialect: 'postgres',
    dialectOptions: (isProduction || isNeon) ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    } : {}
  });
}

// Test connection
sequelize.authenticate()
  .then(() => console.log('✓ Database connected successfully!'))
  .catch(err => {
    console.warn('⚠ Database connection notice:', err.message);
    console.warn('Ensure PostgreSQL or Neon connection string is configured in backend/.env, or set USE_SQLITE=true for local zero-config testing.');
  });

module.exports = sequelize;
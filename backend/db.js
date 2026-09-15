// backend/db.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/hostel_db';

const isProduction = process.env.NODE_ENV === 'production';
const isNeon = dbUrl.includes('neon.tech') || dbUrl.includes('sslmode=require');

const sequelize = new Sequelize(dbUrl, {
  logging: process.env.NODE_ENV === 'development' ? false : false,
  dialect: 'postgres',
  dialectOptions: (isProduction || isNeon) ? {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  } : {}
});

// Test connection
sequelize.authenticate()
  .then(() => console.log('✓ Database connected successfully!'))
  .catch(err => {
    console.warn('⚠ Database connection notice:', err.message);
    console.warn('Ensure PostgreSQL or Neon connection string is configured in backend/.env');
  });

module.exports = sequelize;
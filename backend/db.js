// backend/db.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create connection to PostgreSQL
const sequelize = new Sequelize(
  process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/hostel_db',
  {
    logging: console.log,
    dialect: 'postgres'
  }
);

// Test connection
sequelize.authenticate()
  .then(() => console.log('✓ Database connected!'))
  .catch(err => console.error('✗ Connection failed:', err));

module.exports = sequelize;
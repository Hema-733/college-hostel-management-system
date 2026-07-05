// backend/models/index.js
const sequelize = require('../db');
const StudentModel = require('./Student');

const Student = StudentModel(sequelize);

module.exports = {
  sequelize,
  Student
};
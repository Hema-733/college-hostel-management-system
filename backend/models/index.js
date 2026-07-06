// backend/models/index.js
const sequelize = require('../db');
const StudentModel = require('./Student');
const AdminModel = require('./Admin');

const Student = StudentModel(sequelize);
const Admin = AdminModel(sequelize);

module.exports = {
  sequelize,
  Student,
  Admin
};
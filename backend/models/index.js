// backend/models/index.js
const sequelize = require('../db');
const StudentModel = require('./Student');
const AdminModel = require('./Admin');
const LeaveModel = require('./Leave');
const ComplaintModel = require('./Complaint');
const NoticeModel = require('./Notice');

const Student = StudentModel(sequelize);
const Admin = AdminModel(sequelize);
const Leave = LeaveModel(sequelize);
const Complaint = ComplaintModel(sequelize);
const Notice = NoticeModel(sequelize);

module.exports = {
  sequelize,
  Student,
  Admin,
  Leave,
  Complaint,
  Notice
};
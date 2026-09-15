// backend/models/index.js
const sequelize = require('../db');
const StudentModel = require('./Student');
const AdminModel = require('./Admin');
const RoomModel = require('./Room');
const LeaveModel = require('./Leave');
const ComplaintModel = require('./Complaint');
const NoticeModel = require('./Notice');
const AIInsightModel = require('./AIInsight');

const Student = StudentModel(sequelize);
const Admin = AdminModel(sequelize);
const Room = RoomModel(sequelize);
const Leave = LeaveModel(sequelize);
const Complaint = ComplaintModel(sequelize);
const Notice = NoticeModel(sequelize);
const AIInsight = AIInsightModel(sequelize);

// Associations
Student.hasMany(Leave, { foreignKey: 'student_id', as: 'leaves', onDelete: 'CASCADE' });
Leave.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

Student.hasMany(Complaint, { foreignKey: 'student_id', as: 'complaints', onDelete: 'CASCADE' });
Complaint.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

Admin.hasMany(Notice, { foreignKey: 'created_by', as: 'notices' });
Notice.belongsTo(Admin, { foreignKey: 'created_by', as: 'admin' });

module.exports = {
  sequelize,
  Student,
  Admin,
  Room,
  Leave,
  Complaint,
  Notice,
  AIInsight
};
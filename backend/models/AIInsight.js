// backend/models/AIInsight.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AIInsight = sequelize.define('AIInsight', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    reference_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    priority: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    ai_analysis: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    confidence_score: {
      type: DataTypes.FLOAT,
      defaultValue: 0.85
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'ai_insights',
    timestamps: false
  });

  return AIInsight;
};

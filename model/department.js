const { DataTypes } = require('sequelize');
const db = require('../config/connection');

const Department = db.define('Department', {
    DepartmentCode: { type: DataTypes.STRING, primaryKey: true },
    DepartmentName: { type: DataTypes.STRING, allowNull: false },
    OptionCode: { type: DataTypes.STRING }
}, {
    tableName: 'Department',
    timestamps: false
});

module.exports = Department;
const { DataTypes } = require('sequelize');
const db = require('../config/connection');

const Student = db.define('Student', {
    StudentRegNumber: { type: DataTypes.STRING, primaryKey: true },
    StudentFirstName: { type: DataTypes.STRING, allowNull: false },
    StudentLastName: { type: DataTypes.STRING, allowNull: false },
    StudentGender: { type: DataTypes.STRING, allowNull: false },
    StudentEmail: { type: DataTypes.STRING, unique: true, allowNull: false },
    StudentPhoneNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
    Password: { type: DataTypes.STRING, allowNull: false },
    OptionCode: { type: DataTypes.STRING },
    Role: { type: DataTypes.STRING, defaultValue: 'Student' } // 'Student' or 'HOD'
}, {
    tableName: 'Student',
    timestamps: false
});

module.exports = Student;
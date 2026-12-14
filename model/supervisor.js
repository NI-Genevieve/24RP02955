const { DataTypes } = require('sequelize');
const db = require('../config/connection');

const Supervisor = db.define('Supervisor', {
    SupervisorEmail: { type: DataTypes.STRING, primaryKey: true },
    SpervisorFirstName: { type: DataTypes.STRING, allowNull: false },
    SpervisorLastName: { type: DataTypes.STRING, allowNull: false },
    SpervisorPhoneNumber: { type: DataTypes.STRING, allowNull: false },
    Password: { type: DataTypes.STRING, allowNull: false },
    ProjectCode: { type: DataTypes.STRING, allowNull: true, defaultValue: null }
}, {
    tableName: 'Supervisor',
    timestamps: false
});

module.exports = Supervisor;
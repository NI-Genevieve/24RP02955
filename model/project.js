const { DataTypes } = require('sequelize');
const db = require('../config/connection');

const Project = db.define('Project', {
    ProjectCode: { type: DataTypes.STRING, primaryKey: true },
    ProjectName: { type: DataTypes.STRING, allowNull: false },
    ProjectProblems: { type: DataTypes.TEXT, allowNull: false },
    ProjectSolutions: { type: DataTypes.TEXT, allowNull: false },
    ProjectAbstract: { type: DataTypes.TEXT, allowNull: false },
    ProjectDissertation: { type: DataTypes.STRING, defaultValue: '' },
    ProjectSourceCodes: { type: DataTypes.STRING, defaultValue: '' },
    OptionCode: { type: DataTypes.STRING },
    StudentRegNumber: { type: DataTypes.STRING },
    Status: { type: DataTypes.STRING, defaultValue: 'Pending' }, // Pending, Assigned, Approved, Rejected, Completed
    SocietyImpactNote: { type: DataTypes.TEXT, defaultValue: '' },
    StudentMessage: { type: DataTypes.TEXT, defaultValue: '' }
}, {
    tableName: 'Project',
    timestamps: false
});

module.exports = Project;
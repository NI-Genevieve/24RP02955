const Student = require('./student');
const Option = require('./option');
const Department = require('./department');
const Project = require('./project');
const Supervisor = require('./supervisor');

// Student <-> Option
Student.hasMany(Option, { foreignKey: 'StudnetRegNumber' });
Option.belongsTo(Student, { foreignKey: 'StudnetRegNumber' });

// Option <-> Department
Option.hasMany(Department, { foreignKey: 'OptionCode' });
Department.belongsTo(Option, { foreignKey: 'OptionCode' });

// Option <-> Project
Option.hasMany(Project, { foreignKey: 'OptionCode' });
Project.belongsTo(Option, { foreignKey: 'OptionCode' });

// Student <-> Project
Student.hasMany(Project, { foreignKey: 'StudentRegNumber' });
Project.belongsTo(Student, { foreignKey: 'StudentRegNumber' });

// Project <-> Supervisor
Project.hasMany(Supervisor, { foreignKey: 'ProjectCode' });
Supervisor.belongsTo(Project, { foreignKey: 'ProjectCode' });

module.exports = { Student, Option, Department, Project, Supervisor };
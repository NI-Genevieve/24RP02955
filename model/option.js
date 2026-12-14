const { DataTypes } = require('sequelize');
const db = require('../config/connection');

const Option = db.define('Option', {
    OptionCode: { type: DataTypes.STRING, primaryKey: true },
    OptionName: { type: DataTypes.STRING, allowNull: false },
    StudnetRegNumber: { type: DataTypes.STRING }
}, {
    tableName: 'Option',
    timestamps: false
});

module.exports = Option;
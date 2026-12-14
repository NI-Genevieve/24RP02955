const { Sequelize } = require('sequelize');

const db = new Sequelize('fyp1', 'root', '', {
    host: 'localhost',
    dialect: 'mysql',
    logging: false
});

module.exports = db;
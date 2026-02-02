const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'karuta_bot',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log("Database connected!");

module.exports = pool;

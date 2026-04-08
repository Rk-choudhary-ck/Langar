const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3306'),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'guru_ka_langar',
  waitForConnections: true,
  connectionLimit:    20,
  queueLimit:         0,
  timezone:           '+05:30',           // IST
  charset:            'utf8mb4',
});

// Test connection on startup
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message);
  });

// Convenience: single-row query
const queryOne = async (sql, params) => {
  const [rows] = await pool.query(sql, params);
  return rows[0] || null;
};

// Convenience: multi-row query
const queryAll = async (sql, params) => {
  const [rows] = await pool.query(sql, params);
  return rows;
};

// Convenience: INSERT / UPDATE / DELETE — returns result object
const execute = async (sql, params) => {
  const [result] = await pool.execute(sql, params);
  return result;
};

module.exports = { pool, queryOne, queryAll, execute };

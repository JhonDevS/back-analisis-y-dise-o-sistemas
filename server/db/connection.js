require('dotenv').config();
const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'admin',
};

const dbName = process.env.DB_NAME || 'consultorios';

let pool = null;

async function ensureDatabase() {
    const tempConfig = { ...dbConfig };
    delete tempConfig.database;
    
    const conn = await mysql.createConnection(tempConfig);
    
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
    
    await conn.end();
}

async function getPool() {
    if (!pool) {
        await ensureDatabase();
        
        pool = mysql.createPool({
            ...dbConfig,
            database: dbName,
        });
    }
    return pool;
}

async function query(sql, params = []) {
    const conn = await getPool();
    const [rows] = await conn.query(sql, params);
    return rows;
}

async function close() {
    if (pool) {
        await pool.end();
        pool = null;
    }
}

module.exports = { getPool, query, close };
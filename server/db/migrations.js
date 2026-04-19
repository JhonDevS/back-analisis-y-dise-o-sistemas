require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const MIGRATIONS_TABLE = 'migrations';

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'admin',
    database: process.env.DB_NAME || 'consultorios',
};

async function getConnection() {
    return mysql.createConnection(dbConfig);
}

async function withConnection(callback) {
    const conn = await getConnection();
    try {
        return await callback(conn);
    } finally {
        await conn.end();
    }
}

async function ensureMigrationsTable() {
    return withConnection(async (conn) => {
        const sql = `
            CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
                id INT NOT NULL AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL UNIQUE,
                applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
        `;
        await conn.query(sql);
    });
}

async function getAppliedMigrations() {
    return withConnection(async (conn) => {
        const [rows] = await conn.query(`SELECT name FROM ${MIGRATIONS_TABLE}`);
        return rows.map(r => r.name);
    });
}

function getMigrationFiles() {
    const migrationsDir = path.join(__dirname, '..', 'migrations');
    if (!fs.existsSync(migrationsDir)) return [];
    
    return fs.readdirSync(migrationsDir)
        .filter(f => f.endsWith('.js'))
        .sort();
}

async function runMigrations() {
    console.log('\n🔄 Verificando migraciones...\n');
    
    await ensureMigrationsTable();
    const applied = await getAppliedMigrations();
    const files = getMigrationFiles();
    
    const conn = await getConnection();
    let appliedCount = 0;
    
    try {
        for (const file of files) {
            if (applied.includes(file)) {
                console.log(`  ✓ ${file} (ya aplicada)`);
                continue;
            }
            
            console.log(`  ➤ Aplicando: ${file}`);
            
            const migration = require(path.join(__dirname, '..', 'migrations', file));
            
            await conn.query(migration.up);
            await conn.query(
                `INSERT INTO ${MIGRATIONS_TABLE} (name) VALUES (?)`,
                [file]
            );
            
            console.log(`  ✓ ${file} aplicada`);
            appliedCount++;
        }
    } finally {
        await conn.end();
    }
    
    if (appliedCount === 0) {
        console.log('  ✓ No hay migraciones pendientes\n');
    } else {
        console.log(`\n  ✓ ${appliedCount} migración(es) aplicada(s)\n`);
    }
    
    return appliedCount;
}

async function migrateDown(targetMigration = null) {
    console.log('\n🔄 Rollback de migraciones...\n');
    
    await ensureMigrationsTable();
    const applied = await getAppliedMigrations();
    
    const toRollback = targetMigration 
        ? applied.slice(0, applied.indexOf(targetMigration) + 1)
        : applied.slice(-1);
    
    if (!toRollback.length) {
        console.log('  ✓ No hay migraciones para rollback\n');
        return;
    }
    
    const conn = await getConnection();
    
    try {
        for (const file of toRollback.reverse()) {
            const migration = require(path.join(__dirname, '..', 'migrations', file));
            
            if (migration.down) {
                await conn.query(migration.down);
            }
            
            await conn.query(
                `DELETE FROM ${MIGRATIONS_TABLE} WHERE name = ?`,
                [file]
            );
            
            console.log(`  ✓ Rollback: ${file}`);
        }
    } finally {
        await conn.end();
    }
    
    console.log('\n');
}

async function status() {
    console.log('\n📊 Estado de migraciones:\n');
    
    await ensureMigrationsTable();
    const applied = await getAppliedMigrations();
    const files = getMigrationFiles();
    
    for (const file of files) {
        const indicator = applied.includes(file) ? '✓' : '○';
        console.log(`  ${indicator} ${file}`);
    }
    
    const pending = files.filter(f => !applied.includes(f)).length;
    console.log(`\n  Pendientes: ${pending} / ${files.length}\n`);
    
    return { applied, pending: files.length - applied.length };
}

module.exports = { ensureMigrationsTable, getAppliedMigrations, getMigrationFiles, runMigrations, migrateDown, status };
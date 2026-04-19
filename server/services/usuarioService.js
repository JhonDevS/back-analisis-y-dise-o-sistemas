const { query } = require('../db/connection');

const TABLE = 'usuarios';

async function getAll() {
    return query(`SELECT * FROM ${TABLE}`);
}

async function getById(id) {
    const rows = await query(`SELECT * FROM ${TABLE} WHERE id = ?`, [id]);
    return rows[0] || null;
}

async function create(data) {
    const { nombre, correo, contraseña, telefono, activo = true, eliminado = false } = data;
    
    if (!nombre?.trim() || !correo?.trim() || !contraseña?.trim() || !telefono?.trim()) {
        throw new Error('Todos los campos son requeridos');
    }
    
    const result = await query(
        `INSERT INTO ${TABLE} (nombre, correo, contraseña, telefono, activo, eliminado) VALUES (?, ?, ?, ?, ?, ?)`,
        [nombre.trim(), correo.trim(), contraseña.trim(), telefono.trim(), activo, eliminado]
    );
    
    return { id: result.insertId, ...data };
}

async function update(id, data) {
    const { nombre, correo, contraseña, telefono, activo, eliminado } = data;
    
    const existing = await getById(id);
    if (!existing) {
        throw new Error('Usuario no encontrado');
    }
    
    await query(
        `UPDATE ${TABLE} SET nombre = ?, correo = ?, contraseña = ?, telefono = ?, activo = ?, eliminado = ? WHERE id = ?`,
        [
            nombre?.trim() ?? existing.nombre,
            correo?.trim() ?? existing.correo,
            contraseña?.trim() ?? existing.contraseña,
            telefono?.trim() ?? existing.telefono,
            activo ?? existing.activo,
            eliminado ?? existing.eliminado,
            id
        ]
    );
    
    return { id, ...data };
}

async function remove(id) {
    const existing = await getById(id);
    if (!existing) {
        throw new Error('Usuario no encontrado');
    }
    
    await query(`DELETE FROM ${TABLE} WHERE id = ?`, [id]);
    return { message: 'Usuario eliminado correctamente' };
}

module.exports = { getAll, getById, create, update, remove };
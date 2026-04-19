const usuarioService = require('../services/usuarioService');

async function getAll(req, res) {
    try {
        const usuarios = await usuarioService.getAll();
        res.json(usuarios);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener los usuarios', details: err.message });
    }
}

async function getById(req, res) {
    const { id } = req.params;
    
    try {
        const usuario = await usuarioService.getById(id);
        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json(usuario);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener el usuario', details: err.message });
    }
}

async function create(req, res) {
    const { nombre, correo, contraseña, telefono, activo, eliminado } = req.body;
    
    try {
        const usuario = await usuarioService.create({ nombre, correo, contraseña, telefono, activo, eliminado });
        res.status(201).json(usuario);
    } catch (err) {
        const status = err.message.includes('requeridos') ? 400 : 500;
        res.status(status).json({ error: err.message });
    }
}

async function update(req, res) {
    const { id } = req.params;
    const { nombre, correo, contraseña, telefono, activo, eliminado } = req.body;
    
    try {
        const usuario = await usuarioService.update(id, { nombre, correo, contraseña, telefono, activo, eliminado });
        res.json(usuario);
    } catch (err) {
        const status = err.message.includes('no encontrado') ? 404 : 500;
        res.status(status).json({ error: err.message });
    }
}

async function remove(req, res) {
    const { id } = req.params;
    
    try {
        const result = await usuarioService.remove(id);
        res.json(result);
    } catch (err) {
        const status = err.message.includes('no encontrado') ? 404 : 500;
        res.status(status).json({ error: err.message });
    }
}

module.exports = { getAll, getById, create, update, remove };
const express = require('express'); //express
const app = express();
const port = process.env.PORT || 3001;
const cors = require('cors');
const connection = require('./db');

app.use(cors());
app.use(express.json());




//get obtener - post crear - put actualizar - delete eliminar
app.get('/usuarios', (req, res) => {
    const sql = 'SELECT * FROM usuarios';
    db.query(sql, (err, results) => {
        if (err){
             return res.status(500).json({error: 'Error al obtener los usuarios', err});
        }
        res.json(results);
    });
    });

    app.get('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT * FROM usuarios WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            return res.status(500).json({error: 'Error al obtener el usuario', err});
        }
        if (!results.length) {
            return res.status(404).json({error: 'Usuario no encontrado'});
        }
        res.json(results[0]);   
    })

    });

app.post('/usuarios', (req, res) => {
    const { nombre, correo, contrasena, telefono, fecha_registro, activo, eliminado } = req.body;
    if (!nombre?.trim() || !correo?.trim() || !contrasena?.trim() || !telefono?.trim() || activo?.trim() || eliminado?.trim()) {
        return res.status(400).json({error: 'Todos los campos son requeridos'});
    }
    
    const sql = 'INSERT INTO usuarios (nombre, correo, contrasena, telefono,  activo, eliminado) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [nombre.trim(), correo.trim(), contrasena.trim(), telefono.trim(), activo?.trim(), eliminado?.trim()], (err, results) => {
        if (err) {
            return res.status(500).json({error: 'Error al guardar el usuario', err});
        }
        return res.json({
            id:results.insertId,
            nombre: nombre.trim(),
            correo: correo.trim(),
            contrasena: contrasena.trim(),
            telefono: telefono.trim(),
            fecha_registro: fecha_registro,
            activo: activo.trim(),
            eliminado: eliminado.trim()    
        });
    });
});

app.put('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, correo, contrasena, telefono, activo, eliminado} = req.body; 
    const sql = 'UPDATE usuarios SET nombre = ?, correo = ?, contrasena = ?, telefono = ?, activo = ?, eliminado = ? WHERE id = ?';
    db.query(sql, [nombre.trim(), correo.trim(), contrasena.trim(), telefono, activo?.trim(), eliminado?.trim(), id], (err) => {
        if (err) {
            return res.status(500).json({error: 'Error al actualizar el usuario', err});
        }
        return res.json({message: 'Usuario actualizado correctamente'});
    });
});

app.delete('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM usuarios WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            return res.status(500).json({error: 'Error al eliminar el usuario', err});
        }
       return res.json({message: 'Usuario eliminado correctamente', results});
    });
});     

app.listen(port, () => {
    console.log(`Servidor backend corriendo en el puerto ${port}`);
});
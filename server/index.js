require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { runMigrations, query } = require('./db');
const { usuarioController } = require('./controllers');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

async function startServer() {
    try {
        console.log('Inicializando base de datos...');
        await runMigrations();
        console.log('Base de datos lista\n');
        
        setupRoutes();
        
        app.listen(port, () => {
            console.log(`Servidor backend corriendo en el puerto ${port}`);
        });
    } catch (err) {
        console.error('Error al inicializar:', err.message);
        process.exit(1);
    }
}

function setupRoutes() {
    app.get('/usuarios', usuarioController.getAll);
    app.get('/usuarios/:id', usuarioController.getById);
    app.post('/usuarios', usuarioController.create);
    app.put('/usuarios/:id', usuarioController.update);
    app.delete('/usuarios/:id', usuarioController.remove);
}

startServer();
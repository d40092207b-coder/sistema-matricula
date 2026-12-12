// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json()); // Para leer JSON en el body

// ¡Configuración crucial de CORS! Debes poner la URL de tu GitHub Pages.
// Por ahora, para desarrollo local, permitimos todos los orígenes.
// Cambiaremos esto en el Paso 5.
app.use(cors({
origin: [
    'https://d40092207b-coder.github.io', // Tu página en GitHub Pages
    'http://localhost:3000',               // Para pruebas locales
    'http://127.0.0.1:5500'                // Por si usas Live Server en VS Code
  ]
}));

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de Matrícula funcionando' });
});

// Importar y usar las rutas
app.use('/api/vacantes', require('./routes/vacantes'));
app.use('/api/matriculas', require('./routes/matriculas'));
app.use('/api/solicitudes', require('./routes/solicitudes'));
app.use('/api/configuracion', require('./routes/configuracion'));

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

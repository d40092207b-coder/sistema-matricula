const express = require('express');
const router = express.Router();
const pool = require('../db');

// Obtener datos de la I.E.
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM config LIMIT 1');
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Actualizar datos de la I.E. (Ahora con dos códigos modulares)
router.put('/', async (req, res) => {
  const { nombre_ie, logo_url, codigo_modular_primaria, codigo_modular_secundaria } = req.body;
  try {
    await pool.query(
      'UPDATE config SET nombre_ie = $1, logo_url = $2, codigo_modular_primaria = $3, codigo_modular_secundaria = $4 WHERE id = 1', 
      [nombre_ie, logo_url, codigo_modular_primaria, codigo_modular_secundaria]
    );
    res.json({ message: 'Configuración guardada' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Crear nueva sección
router.post('/secciones', async (req, res) => {
  const { nivel, grado, seccion, meta_atencion } = req.body;
  try {
    await pool.query(
      'INSERT INTO vacantes (nivel, grado, seccion, meta_atencion) VALUES ($1, $2, $3, $4)',
      [nivel, grado, seccion, meta_atencion]
    );
    res.status(201).json({ message: 'Sección creada' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Editar meta de una sección existente
router.put('/secciones/:id', async (req, res) => {
  const { meta_atencion } = req.body;
  const { id } = req.params;
  try {
    await pool.query('UPDATE vacantes SET meta_atencion = $1 WHERE id = $2', [meta_atencion, id]);
    res.json({ message: 'Meta actualizada' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Obtener todas las secciones
router.get('/secciones', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vacantes ORDER BY nivel, grado, seccion');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
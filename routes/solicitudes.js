const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM solicitudes ORDER BY fecha_solicitud DESC');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { dni, nombres, apellidos, nivel, grado, apoderado_nombres, apoderado_dni } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO solicitudes (dni, nombres, apellidos, nivel, grado, apoderado_nombres, apoderado_dni) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [dni, nombres, apellidos, nivel, grado, apoderado_nombres, apoderado_dni]
    );
    res.status(201).json({ message: 'Solicitud registrada', id: result.rows[0].id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id', async (req, res) => {
  const { estado } = req.body;
  const { id } = req.params;
  try {
    const result = await pool.query('UPDATE solicitudes SET estado = $1 WHERE id = $2', [estado, id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Solicitud no encontrada' });
    res.json({ message: `Solicitud ${estado}` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
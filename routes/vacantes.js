const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET todas las vacantes
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT *, (meta_atencion - matriculados) AS disponibles FROM vacantes ORDER BY id'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT actualizar meta
router.put('/:id', async (req, res) => {
  const { meta_atencion } = req.body;
  const { id } = req.params;
  try {
    const result = await pool.query(
      'UPDATE vacantes SET meta_atencion = $1 WHERE id = $2 RETURNING *',
      [meta_atencion, id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Vacante no encontrada' });
    res.json({ message: 'Meta actualizada', vacante: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
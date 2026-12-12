// routes/vacantes.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET todas las vacantes con su disponibilidad calculada
router.get('/', (req, res) => {
  const vacantes = db.prepare('SELECT *, (meta_atencion - matriculados) AS disponibles FROM vacantes').all();
  res.json(vacantes);
});

// PUT actualizar la meta de atención
router.put('/:id', (req, res) => {
  const { meta_atencion } = req.body;
  const { id } = req.params;
  try {
    const stmt = db.prepare('UPDATE vacantes SET meta_atencion = ? WHERE id = ?');
    const result = stmt.run(meta_atencion, id);
    if (result.changes === 0) return res.status(404).json({ error: 'Vacante no encontrada' });
    res.json({ message: 'Meta actualizada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
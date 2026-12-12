// routes/solicitudes.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET todas las solicitudes
router.get('/', (req, res) => {
  const solicitudes = db.prepare('SELECT * FROM solicitudes ORDER BY fecha_solicitud DESC').all();
  res.json(solicitudes);
});

// POST crear una nueva solicitud
router.post('/', (req, res) => {
  const { dni, nombres, apellidos, nivel, grado, apoderado_nombres, apoderado_dni } = req.body;
  try {
    const info = db.prepare(`
      INSERT INTO solicitudes (dni, nombres, apellidos, nivel, grado, apoderado_nombres, apoderado_dni)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(dni, nombres, apellidos, nivel, grado, apoderado_nombres, apoderado_dni);
    res.status(201).json({ message: 'Solicitud registrada', id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH aprobar o rechazar una solicitud
router.patch('/:id', (req, res) => {
  const { estado } = req.body; // 'aprobada' o 'rechazada'
  const { id } = req.params;
  try {
    const stmt = db.prepare('UPDATE solicitudes SET estado = ? WHERE id = ?');
    const result = stmt.run(estado, id);
    if (result.changes === 0) return res.status(404).json({ error: 'Solicitud no encontrada' });
    res.json({ message: `Solicitud ${estado}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
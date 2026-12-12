const express = require('express');
const router = express.Router();
const pool = require('../db');

// Crear un nuevo grado/sección
router.post('/', async (req, res) => {
  const { nivel, grado, seccion, meta_atencion } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO vacantes (nivel, grado, seccion, meta_atencion) VALUES ($1, $2, $3, $4) RETURNING *',
      [nivel, grado, seccion, meta_atencion]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
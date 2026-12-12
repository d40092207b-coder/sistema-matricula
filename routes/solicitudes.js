const express = require('express');
const router = express.Router();
const pool = require('../db');

// Registrar una solicitud (Reserva el cupo)
router.post('/', async (req, res) => {
  const { dni, nombres, apellidos, telefono, nivel, grado, seccion } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Buscar la vacante exacta
    const vacRes = await client.query(
      'SELECT * FROM vacantes WHERE nivel = $1 AND grado = $2 AND seccion = $3 FOR UPDATE',
      [nivel, grado, seccion]
    );
    const vacante = vacRes.rows[0];

    if (!vacante) throw new Error('La sección seleccionada no existe.');
    
    const disponibles = vacante.meta_atencion - vacante.matriculados - vacante.reservados;
    if (disponibles <= 0) throw new Error('No hay vacantes disponibles en esta sección.');

    // 2. Crear la solicitud
    await client.query(
      `INSERT INTO solicitudes (dni, nombres, apellidos, telefono, nivel, grado, seccion) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [dni, nombres, apellidos, telefono, nivel, grado, seccion]
    );

    // 3. Aumentar el contador de reservados
    await client.query(
      'UPDATE vacantes SET reservados = reservados + 1 WHERE id = $1',
      [vacante.id]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Solicitud registrada y cupo reservado' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Obtener lista de reservados
router.get('/reservados', async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM solicitudes WHERE estado = 'Reservado' ORDER BY fecha_solicitud ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
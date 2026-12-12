const express = require('express');
const router = express.Router();
const pool = require('../db');

// Registrar una solicitud (Reserva el cupo sumando todas las secciones del grado)
router.post('/', async (req, res) => {
  const { dni, nombres, apellidos, telefono, nivel, grado } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Verificar si hay cupos en CUALQUIER sección de ese Grado
    const cuposRes = await client.query(
      `SELECT SUM(meta_atencion - matriculados - reservados) as disponibles 
       FROM vacantes WHERE nivel = $1 AND grado = $2`,
      [nivel, grado]
    );
    
    const disponibles = parseInt(cuposRes.rows[0].disponibles) || 0;
    if (disponibles <= 0) throw new Error('No hay vacantes disponibles para este grado.');

    // 2. Crear la solicitud (sin sección, se elegirá al matricular)
    await client.query(
      `INSERT INTO solicitudes (dni, nombres, apellidos, telefono, nivel, grado, estado) 
       VALUES ($1, $2, $3, $4, $5, $6, 'Reservado')`,
      [dni, nombres, apellidos, telefono, nivel, grado]
    );

    // 3. Sumar 1 a "reservados" en la primera sección que tenga cupo
    // (Para llevar un control, aunque la reserva es a nivel de grado)
    const vacanteRes = await client.query(
      `SELECT id FROM vacantes WHERE nivel = $1 AND grado = $2 AND (meta_atencion - matriculados - reservados) > 0 LIMIT 1`,
      [nivel, grado]
    );
    await client.query('UPDATE vacantes SET reservados = reservados + 1 WHERE id = $1', [vacanteRes.rows[0].id]);

    await client.query('COMMIT');
    res.status(201).json({ message: 'Solicitud registrada. Cupo reservado.' });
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
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
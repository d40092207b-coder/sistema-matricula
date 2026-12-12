const express = require('express');
const router = express.Router();
const pool = require('../db');

// Aprobar o Rechazar una solicitud
router.patch('/:id', async (req, res) => {
  const { accion, seccion } = req.body; // 'aprobar' (requiere seccion) o 'rechazar'
  const { id } = req.params;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const solRes = await client.query('SELECT * FROM solicitudes WHERE id = $1', [id]);
    const solicitud = solRes.rows[0];
    if (!solicitud) throw new Error('Solicitud no encontrada');

    if (accion === 'aprobar') {
      if (!seccion) throw new Error('Debe seleccionar una sección para matricular.');
      
      // Actualizar solicitud a Matriculado y asignar sección
      await client.query("UPDATE solicitudes SET estado = 'Matriculado', seccion = $1 WHERE id = $2", [seccion, id]);
      
      // Quitar de reservados y sumar a matriculados en la sección exacta
      await client.query(
        'UPDATE vacantes SET reservados = reservados - 1, matriculados = matriculados + 1 WHERE nivel = $1 AND grado = $2 AND seccion = $3',
        [solicitud.nivel, solicitud.grado, seccion]
      );
    } else if (accion === 'rechazar') {
      // Cambiar a Rechazado y devolver el cupo
      await client.query("UPDATE solicitudes SET estado = 'Rechazado' WHERE id = $1", [id]);
      
      // Buscar en qué sección se había reservado para devolverlo
      const vacanteRes = await client.query(
        `SELECT id FROM vacantes WHERE nivel = $1 AND grado = $2 AND reservados > 0 LIMIT 1`,
        [solicitud.nivel, solicitud.grado]
      );
      if (vacanteRes.rows.length > 0) {
        await client.query('UPDATE vacantes SET reservados = reservados - 1 WHERE id = $1', [vacanteRes.rows[0].id]);
      }
    }

    await client.query('COMMIT');
    res.json({ message: `Solicitud ${accion === 'aprobar' ? 'matriculada' : 'rechazada'} correctamente` });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Lista de matriculados oficiales (Lista de registrados)
router.get('/registrados', async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT dni, nombres, apellidos, nivel, grado, seccion, telefono, fecha_solicitud FROM solicitudes WHERE estado = 'Matriculado' ORDER BY apellidos"
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
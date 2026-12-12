const express = require('express');
const router = express.Router();
const pool = require('../db');

// Aprobar o Rechazar una solicitud
router.patch('/:id', async (req, res) => {
  const { accion } = req.body; // 'aprobar' o 'rechazar'
  const { id } = req.params;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    
    const solicitudRes = await client.query('SELECT * FROM solicitudes WHERE id = $1', [id]);
    const solicitud = solicitudRes.rows[0];
    if (!solicitud) throw new Error('Solicitud no encontrada');

    if (accion === 'aprobar') {
      // Cambiar estado a Matriculado
      await client.query("UPDATE solicitudes SET estado = 'Matriculado' WHERE id = $1", [id]);
      // Mover el cupo de reservado a matriculado
      await client.query(
        'UPDATE vacantes SET reservados = reservados - 1, matriculados = matriculados + 1 WHERE nivel = $1 AND grado = $2 AND seccion = $3',
        [solicitud.nivel, solicitud.grado, solicitud.seccion]
      );
    } else if (accion === 'rechazar') {
      // Cambiar estado a Rechazado
      await client.query("UPDATE solicitudes SET estado = 'Rechazado' WHERE id = $1", [id]);
      // Devolver el cupo (quitar de reservados)
      await client.query(
        'UPDATE vacantes SET reservados = reservados - 1 WHERE nivel = $1 AND grado = $2 AND seccion = $3',
        [solicitud.nivel, solicitud.grado, solicitud.seccion]
      );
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

// Lista de matriculados oficiales (Solo Nombres, Apellidos, Nivel, Grado, Teléfono)
router.get('/registrados', async (req, res) => {
  try {
    const result = await pool.query("SELECT nombres, apellidos, nivel, grado, telefono FROM solicitudes WHERE estado = 'Matriculado'");
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
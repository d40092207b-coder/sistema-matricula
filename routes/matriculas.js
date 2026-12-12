const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET lista de matriculados
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT m.id, e.dni, e.nombres, e.apellidos, v.nivel, v.grado, v.seccion, m.fecha_matricula
      FROM matriculas m
      JOIN estudiantes e ON m.estudiante_id = e.id
      JOIN vacantes v ON m.vacante_id = v.id
      ORDER BY m.fecha_matricula DESC
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST registrar matrícula (Usando Transacción)
router.post('/', async (req, res) => {
  const { dni, nombres, apellidos, fecha_nacimiento, sexo, direccion, vacante_id } = req.body;
  const client = await pool.connect(); // Obtenemos un cliente para la transacción

  try {
    await client.query('BEGIN'); // Iniciamos transacción

    // 1. Validar vacante
    const vacRes = await client.query('SELECT * FROM vacantes WHERE id = $1 FOR UPDATE', [vacante_id]);
    const vacante = vacRes.rows[0];
    if (!vacante) throw new Error('La vacante no existe.');
    if (vacante.matriculados >= vacante.meta_atencion) throw new Error('No hay vacantes disponibles en esta sección.');

    // 2. Insertar o actualizar estudiante
    let estudiante_id;
    const estRes = await client.query('SELECT id FROM estudiantes WHERE dni = $1', [dni]);
    if (estRes.rows.length > 0) {
      estudiante_id = estRes.rows[0].id;
    } else {
      const insertEst = await client.query(
        'INSERT INTO estudiantes (dni, nombres, apellidos, fecha_nacimiento, sexo, direccion) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [dni, nombres, apellidos, fecha_nacimiento || null, sexo || null, direccion || null]
      );
      estudiante_id = insertEst.rows[0].id;
    }

    // 3. Insertar matrícula
    await client.query(
      'INSERT INTO matriculas (estudiante_id, vacante_id) VALUES ($1, $2)',
      [estudiante_id, vacante_id]
    );

    // 4. Descontar vacante
    await client.query('UPDATE vacantes SET matriculados = matriculados + 1 WHERE id = $1', [vacante_id]);

    await client.query('COMMIT'); // Confirmamos transacción
    res.status(201).json({ message: 'Matrícula registrada exitosamente' });
  } catch (err) {
    await client.query('ROLLBACK'); // Revertimos si hay error
    res.status(400).json({ error: err.message });
  } finally {
    client.release(); // Liberamos el cliente
  }
});

module.exports = router;
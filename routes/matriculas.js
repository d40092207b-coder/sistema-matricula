// routes/matriculas.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET lista de matriculados (para el módulo "Lista de Registrados")
router.get('/', (req, res) => {
  const query = `
    SELECT m.id, e.dni, e.nombres, e.apellidos, v.nivel, v.grado, v.seccion, m.fecha_matricula
    FROM matriculas m
    JOIN estudiantes e ON m.estudiante_id = e.id
    JOIN vacantes v ON m.vacante_id = v.id
    ORDER BY m.fecha_matricula DESC
  `;
  const matriculas = db.prepare(query).all();
  res.json(matriculas);
});

// POST registrar una nueva matrícula
router.post('/', (req, res) => {
  const { dni, nombres, apellidos, fecha_nacimiento, sexo, direccion, vacante_id } = req.body;

  // 1. Validar que la vacante existe y tiene disponibilidad
  const vacante = db.prepare('SELECT * FROM vacantes WHERE id = ?').get(vacante_id);
  if (!vacante) {
    return res.status(404).json({ error: 'La vacante/sección no existe.' });
  }
  if (vacante.matriculados >= vacante.meta_atencion) {
    return res.status(400).json({ error: 'No hay vacantes disponibles en esta sección.' });
  }

  // 2. Usar una transacción para asegurar que todo se guarde o nada
  const crearMatricula = db.transaction(() => {
    // Insertar o actualizar estudiante
    let estudiante = db.prepare('SELECT id FROM estudiantes WHERE dni = ?').get(dni);
    let estudiante_id;
    if (estudiante) {
      estudiante_id = estudiante.id;
    } else {
      const info = db.prepare('INSERT INTO estudiantes (dni, nombres, apellidos, fecha_nacimiento, sexo, direccion) VALUES (?, ?, ?, ?, ?, ?)')
        .run(dni, nombres, apellidos, fecha_nacimiento || null, sexo || null, direccion || null);
      estudiante_id = info.lastInsertRowid;
    }

    // Insertar la matrícula
    db.prepare('INSERT INTO matriculas (estudiante_id, vacante_id) VALUES (?, ?)').run(estudiante_id, vacante_id);

    // Descontar la vacante (aumentar matriculados)
    db.prepare('UPDATE vacantes SET matriculados = matriculados + 1 WHERE id = ?').run(vacante_id);
  });

  try {
    crearMatricula();
    res.status(201).json({ message: 'Matrícula registrada exitosamente', id: vacante_id });
  } catch (err) {
    res.status(500).json({ error: 'Error al registrar la matrícula: ' + err.message });
  }
});

module.exports = router;
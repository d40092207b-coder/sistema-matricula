// db.js
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'matricula.db'));

// Crear tablas
db.exec(`
  CREATE TABLE IF NOT EXISTS vacantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nivel TEXT NOT NULL,
    grado TEXT NOT NULL,
    seccion TEXT NOT NULL,
    meta_atencion INTEGER NOT NULL DEFAULT 30,
    matriculados INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS estudiantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dni TEXT UNIQUE NOT NULL,
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    fecha_nacimiento TEXT,
    sexo TEXT,
    direccion TEXT
  );

  CREATE TABLE IF NOT EXISTS matriculas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    estudiante_id INTEGER NOT NULL,
    vacante_id INTEGER NOT NULL,
    fecha_matricula TEXT NOT NULL DEFAULT (date('now')),
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id),
    FOREIGN KEY (vacante_id) REFERENCES vacantes(id)
  );

  CREATE TABLE IF NOT EXISTS solicitudes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dni TEXT NOT NULL,
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    nivel TEXT NOT NULL,
    grado TEXT NOT NULL,
    apoderado_nombres TEXT,
    apoderado_dni TEXT,
    estado TEXT DEFAULT 'pendiente',
    fecha_solicitud TEXT NOT NULL DEFAULT (date('now'))
  );
`);

// Insertar algunas vacantes de ejemplo si la tabla está vacía
const count = db.prepare('SELECT COUNT(*) as count FROM vacantes').get();
if (count.count === 0) {
  const insert = db.prepare('INSERT INTO vacantes (nivel, grado, seccion, meta_atencion, matriculados) VALUES (?, ?, ?, ?, ?)');
  const vacantesEjemplo = [
    ['Primaria', '1°', 'A', 30, 18],
    ['Primaria', '1°', 'B', 30, 30],
    ['Primaria', '2°', 'A', 30, 22],
    ['Secundaria', '1°', 'A', 30, 8],
    ['Secundaria', '2°', 'A', 30, 25],
    ['Secundaria', '5°', 'A', 30, 30],
  ];
  const insertMany = db.transaction((vacantes) => {
    for (const v of vacantes) insert.run(...v);
  });
  insertMany(vacantesEjemplo);
  console.log('Datos de ejemplo insertados en vacantes.');
}

module.exports = db;
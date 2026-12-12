// db.js
const { Pool } = require('pg');
require('dotenv').config();

// La cadena de conexión vendrá de una variable de entorno (DATABASE_URL)
// Usamos 'connectionString' y activamos SSL porque Neon lo requiere.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } // Necesario para Neon en producción
});

// Creamos las tablas si no existen
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vacantes (
        id SERIAL PRIMARY KEY,
        nivel TEXT NOT NULL,
        grado TEXT NOT NULL,
        seccion TEXT NOT NULL,
        meta_atencion INTEGER NOT NULL DEFAULT 30,
        matriculados INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS estudiantes (
        id SERIAL PRIMARY KEY,
        dni TEXT UNIQUE NOT NULL,
        nombres TEXT NOT NULL,
        apellidos TEXT NOT NULL,
        fecha_nacimiento TEXT,
        sexo TEXT,
        direccion TEXT
      );

      CREATE TABLE IF NOT EXISTS matriculas (
        id SERIAL PRIMARY KEY,
        estudiante_id INTEGER REFERENCES estudiantes(id),
        vacante_id INTEGER REFERENCES vacantes(id),
        fecha_matricula TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS solicitudes (
        id SERIAL PRIMARY KEY,
        dni TEXT NOT NULL,
        nombres TEXT NOT NULL,
        apellidos TEXT NOT NULL,
        nivel TEXT NOT NULL,
        grado TEXT NOT NULL,
        apoderado_nombres TEXT,
        apoderado_dni TEXT,
        estado TEXT DEFAULT 'pendiente',
        fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Insertar datos de ejemplo si la tabla está vacía
    const res = await pool.query('SELECT COUNT(*) as count FROM vacantes');
    if (res.rows[0].count === '0') {
      await pool.query(`
        INSERT INTO vacantes (nivel, grado, seccion, meta_atencion, matriculados) VALUES
        ('Primaria', '1°', 'A', 30, 18),
        ('Primaria', '1°', 'B', 30, 30),
        ('Primaria', '2°', 'A', 30, 22),
        ('Secundaria', '1°', 'A', 30, 8),
        ('Secundaria', '2°', 'A', 30, 25),
        ('Secundaria', '5°', 'A', 30, 30);
      `);
      console.log('Datos de ejemplo insertados en vacantes.');
    }
    console.log('Base de datos Neon inicializada correctamente.');
  } catch (err) {
    console.error('Error al inicializar la base de datos:', err);
  }
};

initDb();

module.exports = pool;
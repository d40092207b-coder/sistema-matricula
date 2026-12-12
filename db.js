const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vacantes (
        id SERIAL PRIMARY KEY,
        nivel TEXT NOT NULL,
        grado TEXT NOT NULL,
        seccion TEXT NOT NULL,
        meta_atencion INTEGER NOT NULL DEFAULT 30,
        matriculados INTEGER NOT NULL DEFAULT 0,
        reservados INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS solicitudes (
        id SERIAL PRIMARY KEY,
        dni TEXT NOT NULL,
        nombres TEXT NOT NULL,
        apellidos TEXT NOT NULL,
        telefono TEXT NOT NULL,
        nivel TEXT NOT NULL,
        grado TEXT NOT NULL,
        seccion TEXT NOT NULL,
        estado TEXT DEFAULT 'Reservado',
        fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Insertar vacantes de ejemplo si no existen
    const res = await pool.query('SELECT COUNT(*) as count FROM vacantes');
    if (res.rows[0].count === '0') {
      await pool.query(`
        INSERT INTO vacantes (nivel, grado, seccion, meta_atencion, matriculados, reservados) VALUES
        ('Primaria', '1°', 'A', 30, 0, 0),
        ('Primaria', '1°', 'B', 30, 0, 0),
        ('Secundaria', '1°', 'A', 30, 0, 0);
      `);
      console.log('Secciones iniciales creadas.');
    }
    console.log('Base de datos actualizada correctamente.');
  } catch (err) {
    console.error('Error al inicializar la base de datos:', err);
  }
};

initDb();
module.exports = pool;
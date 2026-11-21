const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');
const usuariosRoutes = require('./routes/usuarios');
const authRoutes = require('./routes/auth');
const clientesRoutes = require('./routes/clientes');
const prospectosRoutes = require('./routes/prospectos');
const vehiculosRoutes = require('./routes/vehiculos');
const cotizacionesRoutes = require('./routes/cotizaciones');
const dashboardRoutes = require('./routes/dashboard');
const interaccionesRoutes = require('./routes/interacciones');


const app = express();

// Configuración de Express
app.use(cors());
app.use(express.json());

// Rutas del módulo de usuarios
app.use('/api/usuarios', usuariosRoutes);

// Rutas del módulo de autenticación
app.use('/api/auth', authRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/prospectos', prospectosRoutes);
app.use('/api/vehiculos', vehiculosRoutes);
app.use('/api/cotizaciones', cotizacionesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/interacciones', interaccionesRoutes);
// Ruta principal para comprobar el servidor
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido al CRM AutoVentas GT',
        estado: 'Servidor funcionando correctamente'
    });
});

// Ruta para comprobar la conexión con PostgreSQL
app.get('/api/test-db', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW()');

        res.json({
            mensaje: 'Conexión con PostgreSQL exitosa',
            fechaServidor: resultado.rows[0].now
        });

    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            mensaje: 'Error al conectar con PostgreSQL'
        });
    }
});

// Configuración del puerto
const PORT = process.env.PORT || 3000;

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor CRM ejecutándose en http://localhost:${PORT}`);
});
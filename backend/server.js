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
const ventasRoutes = require('./routes/ventas');

const app = express();

// ==========================================
// CONFIGURACIÓN DE EXPRESS
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// RUTAS DE LA API
// ==========================================

// Gestión de usuarios
app.use('/api/usuarios', usuariosRoutes);

// Autenticación
app.use('/api/auth', authRoutes);

// Gestión de clientes
app.use('/api/clientes', clientesRoutes);

// Gestión de prospectos
app.use('/api/prospectos', prospectosRoutes);

// Inventario de vehículos
app.use('/api/vehiculos', vehiculosRoutes);

// Gestión de cotizaciones
app.use('/api/cotizaciones', cotizacionesRoutes);

// Panel principal
app.use('/api/dashboard', dashboardRoutes);

// Interacciones con clientes
app.use('/api/interacciones', interaccionesRoutes);

// Registro y consulta de ventas
app.use('/api/ventas', ventasRoutes);

// ==========================================
// RUTA PRINCIPAL
// ==========================================

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido al CRM AutoVentas GT',
        estado: 'Servidor funcionando correctamente'
    });
});

// ==========================================
// VERIFICAR CONEXIÓN CON POSTGRESQL
// ==========================================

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

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `Servidor CRM ejecutándose en http://localhost:${PORT}`
    );
});

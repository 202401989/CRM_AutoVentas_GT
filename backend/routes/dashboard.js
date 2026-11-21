const express = require('express');
const router = express.Router();

const pool = require('../db');
const verificarToken = require('../middleware/auth');

// Consultar estadísticas generales del CRM
router.get('/estadisticas', verificarToken, async (req, res) => {

    try {

        const consulta = await pool.query(`
            SELECT
                (SELECT COUNT(*)
                 FROM clientes
                 WHERE estado = TRUE) AS clientes,

                (SELECT COUNT(*)
                 FROM prospectos) AS prospectos,

                (SELECT COUNT(*)
                 FROM vehiculos
                 WHERE estado = 'disponible') AS vehiculos,

                (SELECT COUNT(*)
                 FROM cotizaciones) AS cotizaciones
        `);

        res.json({
            mensaje: 'Estadísticas consultadas correctamente',
            estadisticas: consulta.rows[0]
        });

    } catch (error) {

        console.error('Error al consultar estadísticas:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar las estadísticas del CRM'
        });

    }

});

module.exports = router;
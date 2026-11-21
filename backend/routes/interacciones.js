const express = require('express');
const pool = require('../db');
const verificarToken = require('../middleware/auth');

const router = express.Router();

const tiposPermitidos = [
    'llamada',
    'visita',
    'correo',
    'reunion',
    'mensaje',
    'otro'
];

// ========================================
// REGISTRAR UNA INTERACCIÓN CON UN CLIENTE
// ========================================
router.post('/:id_cliente', verificarToken, async (req, res) => {
    try {
        const { id_cliente } = req.params;
        const { tipo_contacto, descripcion, fecha_interaccion } = req.body;

        if (!/^[1-9]\d*$/.test(id_cliente)) {
            return res.status(400).json({
                mensaje: 'El ID del cliente no es válido'
            });
        }

        if (!tipo_contacto || !tiposPermitidos.includes(tipo_contacto)) {
            return res.status(400).json({
                mensaje: 'Selecciona un tipo de contacto válido'
            });
        }

        if (!descripcion || !descripcion.trim()) {
            return res.status(400).json({
                mensaje: 'La descripción de la interacción es obligatoria'
            });
        }

        // Comprobar que el cliente exista
        const cliente = await pool.query(
            `SELECT id_cliente
             FROM clientes
             WHERE id_cliente = $1`,
            [id_cliente]
        );

        if (cliente.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO interacciones_clientes
            (id_cliente, id_usuario, fecha_interaccion, tipo_contacto, descripcion)
            VALUES ($1, $2, COALESCE($3::timestamp, CURRENT_TIMESTAMP), $4, $5)
            RETURNING *`,
            [
                id_cliente,
                req.usuario.id_usuario,
                fecha_interaccion || null,
                tipo_contacto,
                descripcion.trim()
            ]
        );

        res.status(201).json({
            mensaje: 'Interacción registrada correctamente',
            interaccion: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar interacción:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al registrar la interacción'
        });
    }
});

// ========================================
// CONSULTAR HISTORIAL DE UN CLIENTE
// ========================================
router.get('/:id_cliente', verificarToken, async (req, res) => {
    try {
        const { id_cliente } = req.params;

        if (!/^[1-9]\d*$/.test(id_cliente)) {
            return res.status(400).json({
                mensaje: 'El ID del cliente no es válido'
            });
        }

        const cliente = await pool.query(
            `SELECT id_cliente, nombres, apellidos
             FROM clientes
             WHERE id_cliente = $1`,
            [id_cliente]
        );

        if (cliente.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        const resultado = await pool.query(
            `SELECT
                i.id_interaccion,
                i.id_cliente,
                i.id_usuario,
                i.fecha_interaccion,
                i.tipo_contacto,
                i.descripcion,
                u.nombre AS usuario_nombre
             FROM interacciones_clientes i
             INNER JOIN usuarios u
                ON i.id_usuario = u.id_usuario
             WHERE i.id_cliente = $1
             ORDER BY i.fecha_interaccion DESC`,
            [id_cliente]
        );

        res.json({
            mensaje: 'Historial consultado correctamente',
            cliente: cliente.rows[0],
            interacciones: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar historial:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el historial de interacciones'
        });
    }
});

module.exports = router;
const express = require('express');
const pool = require('../db');
const verificarToken = require('../middleware/auth');

const router = express.Router();

// REGISTRAR UN NUEVO CLIENTE
router.post('/', verificarToken, async (req, res) => {
    try {
        const {
            nombres,
            apellidos,
            nit,
            telefono,
            correo,
            direccion
        } = req.body;

        if (!nombres || !apellidos || !telefono) {
            return res.status(400).json({
                mensaje: 'Nombres, apellidos y teléfono son obligatorios'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO clientes
            (nombres, apellidos, nit, telefono, correo, direccion)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                nombres,
                apellidos,
                nit || null,
                telefono,
                correo || null,
                direccion || null
            ]
        );

        res.status(201).json({
            mensaje: 'Cliente registrado correctamente',
            cliente: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar cliente:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al registrar el cliente'
        });
    }
});

// CONSULTAR TODOS LOS CLIENTES ACTIVOS
router.get('/', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT *
             FROM clientes
             WHERE estado = TRUE
             ORDER BY id_cliente`
        );

        res.json({
            mensaje: 'Clientes consultados correctamente',
            clientes: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar clientes:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los clientes'
        });
    }
});

// CONSULTAR CLIENTES ACTIVOS E INACTIVOS
router.get('/todos', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT *
             FROM clientes
             ORDER BY id_cliente DESC`
        );

        res.json({
            mensaje: 'Clientes consultados correctamente',
            clientes: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar todos los clientes:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los clientes'
        });
    }
});

// CONSULTAR UN CLIENTE POR ID
router.get('/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        const resultado = await pool.query(
            `SELECT *
             FROM clientes
             WHERE id_cliente = $1`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        res.json({
            mensaje: 'Cliente encontrado correctamente',
            cliente: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al consultar cliente:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el cliente'
        });
    }
});

// ACTUALIZAR LOS DATOS DE UN CLIENTE
router.put('/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombres,
            apellidos,
            nit,
            telefono,
            correo,
            direccion
        } = req.body;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        if (!nombres || !apellidos || !telefono) {
            return res.status(400).json({
                mensaje: 'Nombres, apellidos y teléfono son obligatorios'
            });
        }

        const resultado = await pool.query(
            `UPDATE clientes
             SET nombres = $1,
                 apellidos = $2,
                 nit = $3,
                 telefono = $4,
                 correo = $5,
                 direccion = $6
             WHERE id_cliente = $7
             RETURNING *`,
            [
                nombres,
                apellidos,
                nit || null,
                telefono,
                correo || null,
                direccion || null,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        res.json({
            mensaje: 'Cliente actualizado correctamente',
            cliente: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar cliente:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al actualizar el cliente'
        });
    }
});

// DESACTIVAR UN CLIENTE
router.patch('/:id/desactivar', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        const resultado = await pool.query(
            `UPDATE clientes
             SET estado = FALSE
             WHERE id_cliente = $1
             RETURNING *`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        res.json({
            mensaje: 'Cliente desactivado correctamente',
            cliente: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al desactivar cliente:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al desactivar el cliente'
        });
    }
});

// REACTIVAR UN CLIENTE
router.patch('/:id/activar', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        const resultado = await pool.query(
            `UPDATE clientes
             SET estado = TRUE
             WHERE id_cliente = $1 AND estado = FALSE
             RETURNING id_cliente, nombres, apellidos, estado`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'No se encontró un cliente desactivado con ese ID.'
            });
        }

        res.json({
            mensaje: 'Cliente reactivado correctamente.',
            cliente: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al reactivar cliente:', error.message);

        res.status(500).json({
            mensaje: 'Error al reactivar el cliente.'
        });
    }
});

module.exports = router;
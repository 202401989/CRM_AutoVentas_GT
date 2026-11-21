const express = require('express');
const pool = require('../db');
const verificarToken = require('../middleware/auth');

const router = express.Router();

// ========================================
// VALIDACIONES
// ========================================

const idValido = (id) => /^[1-9]\d*$/.test(id);

const numeroValido = (valor) =>
    valor !== null &&
    valor !== undefined &&
    valor !== '' &&
    Number.isFinite(Number(valor));

const validarDatosVehiculo = (datos) => {
    const {
        marca,
        modelo,
        anio,
        kilometraje,
        precio
    } = datos;

    if (
        typeof marca !== 'string' ||
        !marca.trim() ||
        typeof modelo !== 'string' ||
        !modelo.trim()
    ) {
        return 'La marca y el modelo son obligatorios';
    }

    if (!numeroValido(anio) || !Number.isInteger(Number(anio))) {
        return 'El año debe ser un número entero válido';
    }

    if (Number(anio) < 1900 || Number(anio) > 2100) {
        return 'El año debe estar entre 1900 y 2100';
    }

    if (!numeroValido(precio) || Number(precio) < 0) {
        return 'El precio debe ser un número válido mayor o igual a cero';
    }

    if (
        !numeroValido(kilometraje) ||
        !Number.isInteger(Number(kilometraje)) ||
        Number(kilometraje) < 0
    ) {
        return 'El kilometraje debe ser un número entero mayor o igual a cero';
    }

    return null;
};


// ========================================
// REGISTRAR UN VEHÍCULO
// ========================================

router.post('/', verificarToken, async (req, res) => {
    try {
        const {
            marca,
            modelo,
            anio,
            color,
            kilometraje = 0,
            precio,
            descripcion
        } = req.body;

        const errorValidacion = validarDatosVehiculo({
            marca,
            modelo,
            anio,
            kilometraje,
            precio
        });

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const resultado = await pool.query(
            `INSERT INTO vehiculos
                (marca, modelo, anio, color, kilometraje, precio, descripcion)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
                marca.trim(),
                modelo.trim(),
                Number(anio),
                color || null,
                Number(kilometraje),
                Number(precio),
                descripcion || null
            ]
        );

        res.status(201).json({
            mensaje: 'Vehículo registrado correctamente',
            vehiculo: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar vehículo:', error.message);

        res.status(500).json({
            mensaje: 'Error al registrar el vehículo'
        });
    }
});


// ========================================
// CONSULTAR TODOS LOS VEHÍCULOS
// ========================================

router.get('/', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT *
             FROM vehiculos
             ORDER BY id_vehiculo DESC`
        );

        res.json({
            mensaje: 'Vehículos consultados correctamente',
            vehiculos: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar vehículos:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los vehículos'
        });
    }
});


// ========================================
// CONSULTAR VEHÍCULO POR ID
// ========================================

router.get('/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID del vehículo no es válido'
            });
        }

        const resultado = await pool.query(
            `SELECT *
             FROM vehiculos
             WHERE id_vehiculo = $1`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Vehículo no encontrado'
            });
        }

        res.json({
            mensaje: 'Vehículo encontrado correctamente',
            vehiculo: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al consultar vehículo:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el vehículo'
        });
    }
});


// ========================================
// ACTUALIZAR VEHÍCULO
// ========================================

router.put('/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            marca,
            modelo,
            anio,
            color,
            kilometraje = 0,
            precio,
            descripcion
        } = req.body;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID del vehículo no es válido'
            });
        }

        const errorValidacion = validarDatosVehiculo({
            marca,
            modelo,
            anio,
            kilometraje,
            precio
        });

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const resultado = await pool.query(
            `UPDATE vehiculos
             SET marca = $1,
                 modelo = $2,
                 anio = $3,
                 color = $4,
                 kilometraje = $5,
                 precio = $6,
                 descripcion = $7
             WHERE id_vehiculo = $8
             RETURNING *`,
            [
                marca.trim(),
                modelo.trim(),
                Number(anio),
                color || null,
                Number(kilometraje),
                Number(precio),
                descripcion || null,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Vehículo no encontrado'
            });
        }

        res.json({
            mensaje: 'Vehículo actualizado correctamente',
            vehiculo: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar vehículo:', error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar el vehículo'
        });
    }
});


// ========================================
// CAMBIAR ESTADO DEL VEHÍCULO
// ========================================

router.patch('/:id/estado', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        const estadosPermitidos = [
            'disponible',
            'reservado',
            'vendido'
        ];

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID del vehículo no es válido'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado indicado no es válido'
            });
        }

        const resultado = await pool.query(
            `UPDATE vehiculos
             SET estado = $1
             WHERE id_vehiculo = $2
             RETURNING *`,
            [estado, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Vehículo no encontrado'
            });
        }

        res.json({
            mensaje: 'Estado del vehículo actualizado correctamente',
            vehiculo: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al cambiar estado:', error.message);

        res.status(500).json({
            mensaje: 'Error al cambiar el estado del vehículo'
        });
    }
});


module.exports = router;
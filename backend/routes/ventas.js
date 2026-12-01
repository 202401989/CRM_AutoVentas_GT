const express = require('express');
const pool = require('../db');
const verificarToken = require('../middleware/auth');

const router = express.Router();

// Todas las operaciones requieren autenticación.
router.use(verificarToken);

const idValido = (id) => /^[1-9]\d*$/.test(String(id));

// ==========================================
// CONSULTAR LAS VENTAS REGISTRADAS
// ==========================================

router.get('/', async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                v.id_venta,
                v.id_cotizacion,
                v.id_cliente,
                v.id_vehiculo,
                v.id_usuario,
                v.monto_total,
                v.fecha_venta,
                v.observaciones,
                cl.nombres AS nombres_cliente,
                cl.apellidos AS apellidos_cliente,
                ve.marca,
                ve.modelo,
                ve.anio,
                ve.estado AS estado_vehiculo,
                u.nombre AS nombre_vendedor
            FROM ventas v
            INNER JOIN clientes cl
                ON v.id_cliente = cl.id_cliente
            INNER JOIN vehiculos ve
                ON v.id_vehiculo = ve.id_vehiculo
            INNER JOIN usuarios u
                ON v.id_usuario = u.id_usuario
            ORDER BY v.fecha_venta DESC, v.id_venta DESC
        `);

        res.json({
            mensaje: 'Ventas consultadas correctamente',
            cantidad: resultado.rows.length,
            ventas: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar ventas:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al consultar las ventas'
        });
    }
});

// ==========================================
// REGISTRAR VENTA DESDE UNA COTIZACIÓN
// ==========================================

router.post('/', async (req, res) => {
    let client;

    try {
        const {
            id_cotizacion,
            observaciones
        } = req.body;

        // Validar el identificador recibido.
        if (!idValido(id_cotizacion)) {
            return res.status(400).json({
                mensaje: 'El ID de la cotización no es válido'
            });
        }

        // Validar las observaciones opcionales.
        if (
            observaciones !== undefined &&
            observaciones !== null &&
            typeof observaciones !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Las observaciones deben ser texto'
            });
        }

        client = await pool.connect();
        await client.query('BEGIN');

        // Bloquear la cotización para evitar
        // registros simultáneos de la misma venta.
        const resultadoCotizacion = await client.query(`
            SELECT
                id_cotizacion,
                id_cliente,
                id_vehiculo,
                id_usuario,
                total,
                estado
            FROM cotizaciones
            WHERE id_cotizacion = $1
            FOR UPDATE
        `, [id_cotizacion]);

        if (resultadoCotizacion.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                mensaje: 'La cotización no existe'
            });
        }

        const cotizacion = resultadoCotizacion.rows[0];

        // Solo las cotizaciones aprobadas
        // pueden convertirse en ventas.
        if (cotizacion.estado !== 'aprobada') {
            await client.query('ROLLBACK');

            return res.status(400).json({
                mensaje: 'Solo se pueden registrar ventas de cotizaciones aprobadas'
            });
        }

        // Comprobar que la cotización no haya
        // sido utilizada para otra venta.
        const ventaExistente = await client.query(`
            SELECT id_venta
            FROM ventas
            WHERE id_cotizacion = $1
               OR id_vehiculo = $2
            LIMIT 1
        `, [
            cotizacion.id_cotizacion,
            cotizacion.id_vehiculo
        ]);

        if (ventaExistente.rows.length > 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'La cotización o el vehículo ya tiene una venta registrada'
            });
        }

        // El vehículo debe encontrarse reservado.
        // Si se cumple, pasa a estado vendido.
        const vehiculoActualizado = await client.query(`
            UPDATE vehiculos
            SET estado = 'vendido'
            WHERE id_vehiculo = $1
              AND estado = 'reservado'
            RETURNING id_vehiculo
        `, [cotizacion.id_vehiculo]);

        if (vehiculoActualizado.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                mensaje: 'El vehículo no se encuentra reservado y no puede venderse'
            });
        }

        // Registrar la operación conservando
        // los datos comerciales de la cotización.
        const resultadoVenta = await client.query(`
            INSERT INTO ventas (
                id_cotizacion,
                id_cliente,
                id_vehiculo,
                id_usuario,
                monto_total,
                observaciones
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [
            cotizacion.id_cotizacion,
            cotizacion.id_cliente,
            cotizacion.id_vehiculo,
            cotizacion.id_usuario,
            cotizacion.total,
            observaciones?.trim() || null
        ]);

        // Confirmar todos los cambios conjuntamente.
        await client.query('COMMIT');

        res.status(201).json({
            mensaje: 'Venta registrada correctamente',
            venta: resultadoVenta.rows[0]
        });

    } catch (error) {
        if (client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error(
                    'Error al revertir la transacción:',
                    rollbackError.message
                );
            }
        }

        console.error('Error al registrar venta:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'Ya existe una venta asociada a esta cotización o vehículo'
            });
        }

        res.status(500).json({
            mensaje: 'Error interno al registrar la venta'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

module.exports = router;

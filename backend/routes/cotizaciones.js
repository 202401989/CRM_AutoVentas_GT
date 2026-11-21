const express = require('express');
const pool = require('../db');
const verificarToken = require('../middleware/auth');

const router = express.Router();

// ========================================
// ACTUALIZAR COTIZACIONES VENCIDAS
// ========================================
const actualizarCotizacionesVencidas = async () => {
    await pool.query(`
        UPDATE cotizaciones
        SET estado = 'vencida'
        WHERE estado = 'pendiente'
          AND fecha_vencimiento IS NOT NULL
          AND fecha_vencimiento < CURRENT_DATE
    `);
};

// Todas las rutas requieren autenticación
router.use(verificarToken);


// ==========================================
// VALIDACIONES
// ==========================================

const idValido = (id) => /^[1-9]\d*$/.test(String(id));

const fechaValida = (fecha) => {
    if (fecha === null || fecha === undefined || fecha === '') {
        return true;
    }

    if (typeof fecha !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return false;
    }

    const fechaConvertida = new Date(`${fecha}T00:00:00.000Z`);

    return !Number.isNaN(fechaConvertida.getTime()) &&
        fechaConvertida.toISOString().slice(0, 10) === fecha;
};

const descuentoValido = (descuento) => {
    return descuento !== null &&
        descuento !== undefined &&
        descuento !== '' &&
        Number.isFinite(Number(descuento)) &&
        Number(descuento) >= 0;
};


// ==========================================
// 1. REGISTRAR UNA COTIZACIÓN
// ==========================================

router.post('/', async (req, res) => {

    let client;
    let transaccionIniciada = false;

    try {
        const {
            id_cliente,
            id_vehiculo,
            descuento = 0,
            fecha_vencimiento,
            observaciones
        } = req.body;

        if (!idValido(id_cliente) || !idValido(id_vehiculo)) {
            return res.status(400).json({
                mensaje: 'El cliente y el vehículo deben tener identificadores válidos'
            });
        }

        if (!descuentoValido(descuento)) {
            return res.status(400).json({
                mensaje: 'El descuento debe ser un número válido mayor o igual a cero'
            });
        }

        if (!fechaValida(fecha_vencimiento)) {
            return res.status(400).json({
                mensaje: 'La fecha de vencimiento no es válida'
            });
        }

        client = await pool.connect();

        await client.query('BEGIN');
        transaccionIniciada = true;

        // Verificar que el cliente exista y esté activo
        const cliente = await client.query(
            `SELECT id_cliente
             FROM clientes
             WHERE id_cliente = $1
             AND estado = TRUE`,
            [id_cliente]
        );

        if (cliente.rows.length === 0) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'El cliente no existe o se encuentra desactivado'
            });
        }

        // Verificar que el vehículo exista y esté disponible
        const vehiculo = await client.query(
            `SELECT id_vehiculo, precio
             FROM vehiculos
             WHERE id_vehiculo = $1
             AND estado = 'disponible'
             FOR UPDATE`,
            [id_vehiculo]
        );

        if (vehiculo.rows.length === 0) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'El vehículo no existe o no está disponible'
            });
        }

        // Obtener el precio directamente de PostgreSQL
        const precio = Number(vehiculo.rows[0].precio);
        const descuentoNumerico = Number(descuento);

        if (
            !Number.isFinite(precio) ||
            descuentoNumerico > precio
        ) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'El descuento no puede superar el precio del vehículo'
            });
        }

        // Comprobar el usuario autenticado
        const usuario = await client.query(
            `SELECT id_usuario
             FROM usuarios
             WHERE id_usuario = $1
             AND estado = TRUE`,
            [req.usuario.id_usuario]
        );

        if (usuario.rows.length === 0) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(403).json({
                mensaje: 'El usuario no existe o se encuentra desactivado'
            });
        }

        // Calcular el total
        const total = precio - descuentoNumerico;

        // Insertar la cotización
        const resultado = await client.query(
            `INSERT INTO cotizaciones (
                id_cliente,
                id_vehiculo,
                id_usuario,
                fecha_vencimiento,
                precio_vehiculo,
                descuento,
                total,
                observaciones
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [
                id_cliente,
                id_vehiculo,
                req.usuario.id_usuario,
                fecha_vencimiento || null,
                precio,
                descuentoNumerico,
                total,
                observaciones || null
            ]
        );

        await client.query('COMMIT');
        transaccionIniciada = false;

        res.status(201).json({
            mensaje: 'Cotización registrada correctamente',
            cotizacion: resultado.rows[0]
        });

    } catch (error) {

        if (client && transaccionIniciada) {
            try {
                await client.query('ROLLBACK');
            } catch (errorRollback) {
                console.error('Error al revertir la transacción:', errorRollback.message);
            }
        }

        console.error('Error al registrar cotización:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al registrar la cotización'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});


// ==========================================
// 2. CONSULTAR TODAS LAS COTIZACIONES
// ==========================================

router.get('/', async (req, res) => {
    try {
        await actualizarCotizacionesVencidas();
        const resultado = await pool.query(
            `SELECT
                c.*,
                cl.nombres AS nombres_cliente,
                cl.apellidos AS apellidos_cliente,
                v.marca,
                v.modelo,
                v.anio,
                u.nombre AS nombre_usuario
             FROM cotizaciones c
             INNER JOIN clientes cl
                ON c.id_cliente = cl.id_cliente
             INNER JOIN vehiculos v
                ON c.id_vehiculo = v.id_vehiculo
             INNER JOIN usuarios u
                ON c.id_usuario = u.id_usuario
             ORDER BY c.id_cotizacion DESC`
        );

        res.json({
            mensaje: 'Cotizaciones consultadas correctamente',
            cantidad: resultado.rows.length,
            cotizaciones: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar cotizaciones:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar las cotizaciones'
        });
    }
});


// ==========================================
// 3. CONSULTAR UNA COTIZACIÓN POR ID
// ==========================================

router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID de la cotización no es válido'
            });
        }

        const resultado = await pool.query(
            `SELECT
                c.*,
                cl.nombres AS nombres_cliente,
                cl.apellidos AS apellidos_cliente,
                v.marca,
                v.modelo,
                v.anio,
                u.nombre AS nombre_usuario
             FROM cotizaciones c
             INNER JOIN clientes cl
                ON c.id_cliente = cl.id_cliente
             INNER JOIN vehiculos v
                ON c.id_vehiculo = v.id_vehiculo
             INNER JOIN usuarios u
                ON c.id_usuario = u.id_usuario
             WHERE c.id_cotizacion = $1`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cotización no encontrada'
            });
        }

        res.json({
            mensaje: 'Cotización encontrada',
            cotizacion: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al consultar cotización:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar la cotización'
        });
    }
});


// ==========================================
// 4. ACTUALIZAR UNA COTIZACIÓN
// ==========================================

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            descuento,
            fecha_vencimiento,
            observaciones
        } = req.body;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID de la cotización no es válido'
            });
        }

        const cotizacion = await pool.query(
            `SELECT *
             FROM cotizaciones
             WHERE id_cotizacion = $1`,
            [id]
        );

        if (cotizacion.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cotización no encontrada'
            });
        }

        const actual = cotizacion.rows[0];

        if (actual.estado !== 'pendiente') {
            return res.status(400).json({
                mensaje: 'Solo se pueden modificar cotizaciones pendientes'
            });
        }

        const nuevoDescuento = descuento === undefined
            ? Number(actual.descuento)
            : Number(descuento);

        if (
            descuento !== undefined &&
            !descuentoValido(descuento)
        ) {
            return res.status(400).json({
                mensaje: 'El descuento no es válido'
            });
        }

        const precio = Number(actual.precio_vehiculo);

        if (
            !Number.isFinite(nuevoDescuento) ||
            nuevoDescuento < 0 ||
            nuevoDescuento > precio
        ) {
            return res.status(400).json({
                mensaje: 'El descuento no es válido o supera el precio del vehículo'
            });
        }

        if (
            fecha_vencimiento !== undefined &&
            !fechaValida(fecha_vencimiento)
        ) {
            return res.status(400).json({
                mensaje: 'La fecha de vencimiento no es válida'
            });
        }

        const nuevoTotal = precio - nuevoDescuento;

        const resultado = await pool.query(
            `UPDATE cotizaciones
             SET descuento = $1,
                 total = $2,
                 fecha_vencimiento = $3,
                 observaciones = $4
             WHERE id_cotizacion = $5
             AND estado = 'pendiente'
             RETURNING *`,
            [
                nuevoDescuento,
                nuevoTotal,
                fecha_vencimiento === undefined
                    ? actual.fecha_vencimiento
                    : fecha_vencimiento || null,
                observaciones === undefined
                    ? actual.observaciones
                    : observaciones || null,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(409).json({
                mensaje: 'La cotización ya no está pendiente y no puede modificarse'
            });
        }

        res.json({
            mensaje: 'Cotización actualizada correctamente',
            cotizacion: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar cotización:', error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar la cotización'
        });
    }
});


// ==========================================
// 5. CAMBIAR EL ESTADO DE UNA COTIZACIÓN
// ==========================================

router.patch('/:id/estado', async (req, res) => {

    let client;
    let transaccionIniciada = false;

    try {
        const { id } = req.params;
        const { estado } = req.body;

        const estadosPermitidos = [
            'aprobada',
            'rechazada',
            'vencida'
        ];

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID de la cotización no es válido'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado no válido'
            });
        }

        client = await pool.connect();

        await client.query('BEGIN');
        transaccionIniciada = true;

        // Consultar y bloquear la cotización
        const cotizacion = await client.query(
            `SELECT *
             FROM cotizaciones
             WHERE id_cotizacion = $1
             FOR UPDATE`,
            [id]
        );

        if (cotizacion.rows.length === 0) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'Cotización no encontrada'
            });
        }

        if (cotizacion.rows[0].estado !== 'pendiente') {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'Solo se pueden cambiar cotizaciones pendientes'
            });
        }

        // Si se aprueba, reservar el vehículo
        if (estado === 'aprobada') {

            const vehiculo = await client.query(
                `UPDATE vehiculos
                 SET estado = 'reservado'
                 WHERE id_vehiculo = $1
                 AND estado = 'disponible'
                 RETURNING id_vehiculo`,
                [cotizacion.rows[0].id_vehiculo]
            );

            if (vehiculo.rows.length === 0) {
                await client.query('ROLLBACK');
                transaccionIniciada = false;

                return res.status(400).json({
                    mensaje: 'No se puede aprobar la cotización porque el vehículo ya no está disponible'
                });
            }
        }

        // Actualizar estado de la cotización
        const resultado = await client.query(
            `UPDATE cotizaciones
             SET estado = $1
             WHERE id_cotizacion = $2
             RETURNING *`,
            [estado, id]
        );

        await client.query('COMMIT');
        transaccionIniciada = false;

        res.json({
            mensaje: 'Estado de la cotización actualizado correctamente',
            cotizacion: resultado.rows[0]
        });

    } catch (error) {

        if (client && transaccionIniciada) {
            try {
                await client.query('ROLLBACK');
            } catch (errorRollback) {
                console.error('Error al revertir la transacción:', errorRollback.message);
            }
        }

        console.error('Error al cambiar estado:', error.message);

        res.status(500).json({
            mensaje: 'Error al cambiar el estado de la cotización'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});


module.exports = router;
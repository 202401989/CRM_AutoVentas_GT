const express = require('express');
const pool = require('../db');
const verificarToken = require('../middleware/auth');

const router = express.Router();

// ESTADOS PERMITIDOS
const estadosPermitidos = [
    'nuevo',
    'contactado',
    'interesado',
    'negociacion',
    'convertido',
    'perdido'
];

// VALIDAR ID POSITIVO
const idValido = (id) => /^[1-9]\d*$/.test(id);

// VERIFICAR SI EL USUARIO PUEDE ASIGNAR PROSPECTOS
const puedeAsignar = (rol) => {
    return ['administrador', 'gerente_comercial'].includes(rol);
};


// ========================================
// REGISTRAR UN NUEVO PROSPECTO
// ========================================
router.post('/', verificarToken, async (req, res) => {
    try {
        const {
            nombres,
            apellidos,
            telefono,
            correo,
            fuente,
            estado,
            observaciones,
            fecha_seguimiento
        } = req.body;

        if (!nombres || !apellidos || !telefono) {
            return res.status(400).json({
                mensaje: 'Nombres, apellidos y teléfono son obligatorios'
            });
        }

        const estadoProspecto = estado || 'nuevo';

        if (!estadosPermitidos.includes(estadoProspecto)) {
            return res.status(400).json({
                mensaje: 'El estado del prospecto no es válido'
            });
        }

        if (estadoProspecto === 'convertido') {
            return res.status(400).json({
                mensaje: 'Para convertir un prospecto debe utilizar la opción de conversión'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO prospectos
            (
                nombres,
                apellidos,
                telefono,
                correo,
                fuente,
                estado,
                observaciones,
                id_usuario,
                id_cliente,
                fecha_seguimiento
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL, $9)
            RETURNING *`,
            [
                nombres,
                apellidos,
                telefono,
                correo || null,
                fuente || null,
                estadoProspecto,
                observaciones || null,
                req.usuario.id_usuario,
                fecha_seguimiento || null
            ]
        );

        res.status(201).json({
            mensaje: 'Prospecto registrado correctamente',
            prospecto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar prospecto:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al registrar el prospecto'
        });
    }
});


// ========================================
// CONSULTAR VENDEDORES ACTIVOS
// ========================================
router.get('/vendedores', verificarToken, async (req, res) => {
    try {
        if (!puedeAsignar(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para consultar vendedores'
            });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, nombre, correo
             FROM usuarios
             WHERE rol = 'vendedor'
               AND estado = TRUE
             ORDER BY nombre`
        );

        res.json({
            mensaje: 'Vendedores consultados correctamente',
            vendedores: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar vendedores:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los vendedores'
        });
    }
});


// ========================================
// CONSULTAR TODOS LOS PROSPECTOS
// ========================================
router.get('/', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT
                p.*,
                u.nombre AS vendedor_nombre
             FROM prospectos p
             LEFT JOIN usuarios u
                ON p.id_usuario = u.id_usuario
             ORDER BY p.id_prospecto`
        );

        res.json({
            mensaje: 'Prospectos consultados correctamente',
            prospectos: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar prospectos:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los prospectos'
        });
    }
});


// ========================================
// CONSULTAR UN PROSPECTO POR SU ID
// ========================================
router.get('/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        const resultado = await pool.query(
            `SELECT
                p.*,
                u.nombre AS vendedor_nombre
             FROM prospectos p
             LEFT JOIN usuarios u
                ON p.id_usuario = u.id_usuario
             WHERE p.id_prospecto = $1`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Prospecto no encontrado'
            });
        }

        res.json({
            mensaje: 'Prospecto encontrado correctamente',
            prospecto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al consultar prospecto:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el prospecto'
        });
    }
});


// ========================================
// ASIGNAR PROSPECTO A UN VENDEDOR
// ========================================
router.patch('/:id/asignar', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { id_usuario } = req.body;

        if (!puedeAsignar(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para asignar prospectos'
            });
        }

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID del prospecto no es válido'
            });
        }

        if (!id_usuario || !idValido(String(id_usuario))) {
            return res.status(400).json({
                mensaje: 'Debes seleccionar un vendedor válido'
            });
        }

        // Verificar que el usuario exista, esté activo y sea vendedor
        const vendedor = await pool.query(
            `SELECT id_usuario
             FROM usuarios
             WHERE id_usuario = $1
               AND rol = 'vendedor'
               AND estado = TRUE`,
            [id_usuario]
        );

        if (vendedor.rows.length === 0) {
            return res.status(400).json({
                mensaje: 'El vendedor seleccionado no existe o está inactivo'
            });
        }

        // Asignar solamente si el prospecto todavía no fue convertido
        const resultado = await pool.query(
            `UPDATE prospectos
             SET id_usuario = $1
             WHERE id_prospecto = $2
               AND id_cliente IS NULL
               AND estado <> 'convertido'
             RETURNING *`,
            [id_usuario, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Prospecto no encontrado o ya convertido en cliente'
            });
        }

        res.json({
            mensaje: 'Prospecto asignado correctamente',
            prospecto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al asignar prospecto:', error.message);

        res.status(500).json({
            mensaje: 'Error al asignar el prospecto'
        });
    }
});


// ========================================
// ACTUALIZAR LOS DATOS DE UN PROSPECTO
// ========================================
router.put('/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombres,
            apellidos,
            telefono,
            correo,
            fuente,
            estado,
            observaciones,
            fecha_seguimiento
        } = req.body;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        if (!nombres || !apellidos || !telefono) {
            return res.status(400).json({
                mensaje: 'Nombres, apellidos y teléfono son obligatorios'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado del prospecto no es válido'
            });
        }

        if (estado === 'convertido') {
            return res.status(400).json({
                mensaje: 'Para convertir un prospecto debe utilizar la opción de conversión'
            });
        }

        const resultado = await pool.query(
            `UPDATE prospectos
             SET nombres = $1,
                 apellidos = $2,
                 telefono = $3,
                 correo = $4,
                 fuente = $5,
                 estado = $6,
                 observaciones = $7,
                 fecha_seguimiento = $8
             WHERE id_prospecto = $9
               AND id_cliente IS NULL
             RETURNING *`,
            [
                nombres,
                apellidos,
                telefono,
                correo || null,
                fuente || null,
                estado,
                observaciones || null,
                fecha_seguimiento || null,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Prospecto no encontrado o ya convertido en cliente'
            });
        }

        res.json({
            mensaje: 'Prospecto actualizado correctamente',
            prospecto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar prospecto:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al actualizar el prospecto'
        });
    }
});


// ========================================
// CAMBIAR ESTADO DE UN PROSPECTO
// ========================================
router.patch('/:id/estado', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID del prospecto no es válido'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado indicado no es válido'
            });
        }

        if (estado === 'convertido') {
            return res.status(400).json({
                mensaje: 'Para convertir un prospecto debe utilizar la opción de conversión'
            });
        }

        const resultado = await pool.query(
            `UPDATE prospectos
             SET estado = $1
             WHERE id_prospecto = $2
               AND id_cliente IS NULL
             RETURNING *`,
            [estado, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Prospecto no encontrado o ya convertido en cliente'
            });
        }

        res.json({
            mensaje: 'Estado del prospecto actualizado correctamente',
            prospecto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al cambiar estado:', error.message);

        res.status(500).json({
            mensaje: 'Error al cambiar el estado del prospecto'
        });
    }
});


// ========================================
// CONVERTIR UN PROSPECTO EN CLIENTE
// ========================================
router.post('/:id/convertir', verificarToken, async (req, res) => {

    let client;
    let transaccionIniciada = false;

    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID del prospecto no es válido'
            });
        }

        client = await pool.connect();

        await client.query('BEGIN');
        transaccionIniciada = true;

        const resultado = await client.query(
            `SELECT *
             FROM prospectos
             WHERE id_prospecto = $1
             FOR UPDATE`,
            [id]
        );

        if (resultado.rows.length === 0) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(404).json({
                mensaje: 'Prospecto no encontrado'
            });
        }

        const prospecto = resultado.rows[0];

        if (prospecto.id_cliente !== null) {
            await client.query('ROLLBACK');
            transaccionIniciada = false;

            return res.status(400).json({
                mensaje: 'Este prospecto ya fue convertido en cliente',
                id_cliente: prospecto.id_cliente
            });
        }

        const nuevoCliente = await client.query(
            `INSERT INTO clientes
                (nombres, apellidos, telefono, correo)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                prospecto.nombres,
                prospecto.apellidos,
                prospecto.telefono,
                prospecto.correo
            ]
        );

        const cliente = nuevoCliente.rows[0];

        await client.query(
            `UPDATE prospectos
             SET id_cliente = $1,
                 estado = 'convertido'
             WHERE id_prospecto = $2`,
            [cliente.id_cliente, id]
        );

        await client.query('COMMIT');
        transaccionIniciada = false;

        res.status(201).json({
            mensaje: 'Prospecto convertido en cliente correctamente',
            cliente: cliente,
            id_prospecto: Number(id),
            estado_prospecto: 'convertido'
        });

    } catch (error) {

        if (client && transaccionIniciada) {
            try {
                await client.query('ROLLBACK');
            } catch (errorRollback) {
                console.error('Error al revertir la transacción:', errorRollback.message);
            }
        }

        console.error('Error al convertir prospecto:', error.message);

        res.status(500).json({
            mensaje: 'Error al convertir el prospecto en cliente'
        });

    } finally {

        if (client) {
            client.release();
        }
    }
});


module.exports = router;
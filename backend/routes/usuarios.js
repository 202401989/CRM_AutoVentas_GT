const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db');
const verificarToken = require('../middleware/auth');
const verificarAdministrador = require('../middleware/soloAdministrador');

const router = express.Router();

const rolesPermitidos = [
    'administrador',
    'gerente_comercial',
    'vendedor'
];

const idValido = (id) => /^[1-9]\d*$/.test(id);

// ========================================
// REGISTRAR UN NUEVO USUARIO
// SOLO ADMINISTRADORES
// ========================================
router.post('/', verificarToken, verificarAdministrador, async (req, res) => {
    try {
        const { nombre, correo, password, rol } = req.body;

        if (!nombre?.trim() || !correo?.trim() || !password || !rol) {
            return res.status(400).json({
                mensaje: 'Nombre, correo, contraseña y rol son obligatorios'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        if (!rolesPermitidos.includes(rol)) {
            return res.status(400).json({
                mensaje: 'El rol seleccionado no es válido'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const usuarioExistente = await pool.query(
            'SELECT id_usuario FROM usuarios WHERE correo = $1',
            [correoNormalizado]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const resultado = await pool.query(
            `INSERT INTO usuarios
            (nombre, correo, password_hash, rol)
            VALUES ($1, $2, $3, $4)
            RETURNING id_usuario, nombre, correo, rol, estado, fecha_creacion`,
            [nombre.trim(), correoNormalizado, passwordHash, rol]
        );

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al registrar el usuario'
        });
    }
});

// ========================================
// CONSULTAR TODOS LOS USUARIOS
// SOLO ADMINISTRADORES
// ========================================
router.get('/', verificarToken, verificarAdministrador, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT id_usuario, nombre, correo, rol, estado, fecha_creacion
             FROM usuarios
             ORDER BY id_usuario`
        );

        res.json({
            mensaje: 'Usuarios consultados correctamente',
            usuarios: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar usuarios:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los usuarios'
        });
    }
});

// ========================================
// CONSULTAR UN USUARIO POR SU ID
// SOLO ADMINISTRADORES
// ========================================
router.get('/:id', verificarToken, verificarAdministrador, async (req, res) => {
    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, nombre, correo, rol, estado, fecha_creacion
             FROM usuarios
             WHERE id_usuario = $1`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario encontrado correctamente',
            usuario: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al consultar usuario:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar el usuario'
        });
    }
});

// ========================================
// ACTUALIZAR INFORMACIÓN DE UN USUARIO
// SOLO ADMINISTRADORES
// ========================================
router.put('/:id', verificarToken, verificarAdministrador, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, rol } = req.body;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        if (!nombre?.trim() || !correo?.trim() || !rol) {
            return res.status(400).json({
                mensaje: 'El nombre, correo y rol son obligatorios'
            });
        }

        if (!rolesPermitidos.includes(rol)) {
            return res.status(400).json({
                mensaje: 'El rol seleccionado no es válido'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const correoExistente = await pool.query(
            `SELECT id_usuario FROM usuarios
             WHERE correo = $1 AND id_usuario <> $2`,
            [correoNormalizado, id]
        );

        if (correoExistente.rows.length > 0) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado'
            });
        }

        const resultado = await pool.query(
            `UPDATE usuarios
             SET nombre = $1, correo = $2, rol = $3
             WHERE id_usuario = $4
             RETURNING id_usuario, nombre, correo, rol, estado, fecha_creacion`,
            [nombre.trim(), correoNormalizado, rol, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario actualizado correctamente',
            usuario: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar usuario:', error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar el usuario'
        });
    }
});

// ========================================
// DESACTIVAR UN USUARIO
// SOLO ADMINISTRADORES
// ========================================
router.patch('/:id/desactivar', verificarToken, verificarAdministrador, async (req, res) => {
    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        if (Number(id) === Number(req.usuario.id_usuario)) {
            return res.status(400).json({
                mensaje: 'No puedes desactivar tu propia cuenta'
            });
        }

        const resultado = await pool.query(
            `UPDATE usuarios
             SET estado = FALSE
             WHERE id_usuario = $1
             RETURNING id_usuario, nombre, correo, rol, estado`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario desactivado correctamente',
            usuario: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al desactivar el usuario:', error.message);

        res.status(500).json({
            mensaje: 'Error al desactivar el usuario'
        });
    }
});

// ========================================
// REACTIVAR UN USUARIO
// SOLO ADMINISTRADORES
// ========================================
router.patch('/:id/activar', verificarToken, verificarAdministrador, async (req, res) => {
    try {
        const { id } = req.params;

        if (!idValido(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número válido'
            });
        }

        const resultado = await pool.query(
            `UPDATE usuarios
             SET estado = TRUE
             WHERE id_usuario = $1
             RETURNING id_usuario, nombre, correo, rol, estado`,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario reactivado correctamente',
            usuario: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al reactivar el usuario:', error.message);

        res.status(500).json({
            mensaje: 'Error al reactivar el usuario'
        });
    }
});

module.exports = router;
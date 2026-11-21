const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const router = express.Router();

// ========================================
// INICIAR SESIÓN
// ========================================
router.post('/login', async (req, res) => {
    try {
        const { correo, password } = req.body;

        // Validar campos obligatorios
        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        // Buscar usuario por correo
        const resultado = await pool.query(
            `SELECT id_usuario, nombre, correo, password_hash, rol, estado
             FROM usuarios
             WHERE correo = $1`,
            [correo]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensaje: 'Credenciales incorrectas'
            });
        }

        const usuario = resultado.rows[0];

        // Comprobar si la cuenta está activa
        if (!usuario.estado) {
            return res.status(403).json({
                mensaje: 'La cuenta se encuentra desactivada'
            });
        }

        // Comparar contraseña con el hash almacenado
        const passwordValida = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'Credenciales incorrectas'
            });
        }

        // Generar token de autenticación
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                correo: usuario.correo,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '8h'
            }
        );

        // Responder con los datos del usuario y el token
        res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error.message);

        res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
});

module.exports = router;
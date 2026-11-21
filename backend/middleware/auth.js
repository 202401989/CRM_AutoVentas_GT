const jwt = require('jsonwebtoken');
const pool = require('../db');

// ========================================
// VERIFICAR TOKEN Y ESTADO DEL USUARIO
// ========================================
const verificarToken = async (req, res, next) => {

    // Obtener el encabezado de autorización
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Acceso denegado. Se requiere un token de autenticación'
        });
    }

    // Extraer el token
    const token = authHeader.split(' ')[1];

    try {

        // Verificar que el token sea válido
        const datosUsuario = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Consultar el estado actual del usuario en PostgreSQL
        const resultado = await pool.query(
            `SELECT id_usuario, nombre, correo, rol, estado
             FROM usuarios
             WHERE id_usuario = $1`,
            [datosUsuario.id_usuario]
        );

        // Comprobar que el usuario exista
        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensaje: 'La cuenta de usuario no existe'
            });
        }

        const usuario = resultado.rows[0];

        // Comprobar que la cuenta esté activa
        if (!usuario.estado) {
            return res.status(403).json({
                mensaje: 'Acceso denegado. Tu cuenta está desactivada'
            });
        }

        // Actualizar los datos del usuario con información actual
        req.usuario = {
            id_usuario: usuario.id_usuario,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        // Permitir continuar
        next();

    } catch (error) {

        if (error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError') {

            return res.status(401).json({
                mensaje: 'Token inválido o expirado'
            });
        }

        console.error('Error al verificar autenticación:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al verificar la autenticación'
        });
    }
};

module.exports = verificarToken;
// ========================================
// VERIFICAR PERMISOS DE ADMINISTRADOR
// ========================================

const verificarAdministrador = (req, res, next) => {

    // Comprobar que exista un usuario autenticado
    if (!req.usuario) {
        return res.status(401).json({
            mensaje: 'Se requiere autenticación'
        });
    }

    // Comprobar que el usuario tenga rol administrador
    if (req.usuario.rol !== 'administrador') {
        return res.status(403).json({
            mensaje: 'Acceso denegado. Se requieren permisos de administrador'
        });
    }

    // Permitir continuar
    next();
};

module.exports = verificarAdministrador;
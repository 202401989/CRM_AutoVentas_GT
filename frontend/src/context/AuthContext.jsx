import { createContext, useContext, useState } from 'react';
import api from '../services/api';

// Crear el contexto de autenticación
const AuthContext = createContext();

// Proveedor de autenticación
export const AuthProvider = ({ children }) => {

    // Recuperar el token guardado
    const [token, setToken] = useState(
        localStorage.getItem('token')
    );

    // Recuperar los datos del usuario
    const [usuario, setUsuario] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('usuario')) || null;
        } catch {
            return null;
        }
    });

    // Función para iniciar sesión
    const login = async (correo, password) => {

        const respuesta = await api.post('/auth/login', {
            correo,
            password
        });

        const nuevoToken = respuesta.data.token;
        const nuevoUsuario = respuesta.data.usuario;

        localStorage.setItem('token', nuevoToken);
        localStorage.setItem('usuario', JSON.stringify(nuevoUsuario));

        setToken(nuevoToken);
        setUsuario(nuevoUsuario);

        return nuevoUsuario;
    };

    // Función para cerrar sesión
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        setToken(null);
        setUsuario(null);
    };

    // Verificar si existe una sesión
    const autenticado = Boolean(token);

    return (
        <AuthContext.Provider
            value={{
                token,
                usuario,
                autenticado,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Hook para utilizar la autenticación
export const useAuth = () => {
    return useContext(AuthContext);
};
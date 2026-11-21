import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const manejarLogin = async (e) => {
        e.preventDefault();
        setError('');
        setCargando(true);

        try {
            await login(correo, password);
            navigate('/');
        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                'No fue posible iniciar sesión. Verifica tus credenciales.'
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>AutoVentas GT</h1>
                <p>Sistema de gestión de ventas de vehículos</p>

                <h2>Iniciar sesión</h2>

                <form onSubmit={manejarLogin}>
                    <label>Correo electrónico</label>
                    <input
                        type="email"
                        placeholder="Ingresa tu correo"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                    />

                    <label>Contraseña</label>
                    <input
                        type="password"
                        placeholder="Ingresa tu contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && <div className="login-error">{error}</div>}

                    <button type="submit" disabled={cargando}>
                        {cargando ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </form>

                <footer>© 2026 AutoVentas GT, S.A.</footer>
            </div>
        </div>
    );
}

export default Login;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CarFront,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff
} from 'lucide-react';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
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
    <main className="login-container">

      {/* Elementos decorativos */}
      <div className="login-ambient login-ambient-left" aria-hidden="true" />
      <div className="login-ambient login-ambient-right" aria-hidden="true" />

      <section className="login-shell">

        {/* Identidad del CRM */}
        <header className="login-brand">
          <div className="login-brand-icon">
            <CarFront size={29} strokeWidth={1.8} />
          </div>

          <h1>
            AutoVentas <span>GT</span>
          </h1>

          <p>GESTIÓN COMERCIAL AUTOMOTRIZ</p>
        </header>

        {/* Formulario */}
        <div className="login-card">

          <div className="login-card-accent" />

          <span className="login-eyebrow">
            ACCESO A LA PLATAFORMA
          </span>

          <h2>Bienvenido de nuevo</h2>

          <p className="login-subtitle">
            Ingresa tus credenciales para continuar.
          </p>

          <form onSubmit={manejarLogin}>

            <label htmlFor="login-correo">
              Correo electrónico
            </label>

            <div className="login-input-wrap">
              <Mail size={18} aria-hidden="true" />

              <input
                id="login-correo"
                type="email"
                placeholder="tu@correo.com"
                autoComplete="username"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
            </div>

            <label htmlFor="login-password">
              Contraseña
            </label>

            <div className="login-input-wrap">
              <LockKeyhole size={18} aria-hidden="true" />

              <input
                id="login-password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                className="login-password-toggle"
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                aria-label={
                  mostrarPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
                aria-pressed={mostrarPassword}
              >
                {mostrarPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />
                }
              </button>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={cargando}
            >
              {cargando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>

          </form>

          <p className="login-card-note">
            Acceso exclusivo para personal autorizado
          </p>

        </div>

        <footer className="login-footer">
          © 2026 AutoVentas GT, S.A. · Sistema CRM
        </footer>

      </section>
    </main>
  );
}

export default Login;

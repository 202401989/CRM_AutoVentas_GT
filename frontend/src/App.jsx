import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import {
    AuthProvider,
    useAuth
} from './context/AuthContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Prospectos from './pages/Prospectos';
import Vehiculos from './pages/Vehiculos';
import Cotizaciones from './pages/Cotizaciones';
import Ventas from './pages/Ventas';
import Reportes from './pages/Reportes';
import Estadisticas from './pages/Estadisticas';
import Usuarios from './pages/Usuarios';

// ==========================================
// RUTAS PRIVADAS
// ==========================================

const RutaProtegida = ({ children }) => {
    const { autenticado } = useAuth();

    if (!autenticado) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

// ==========================================
// RUTA PÚBLICA DE LOGIN
// ==========================================

const RutaPublica = ({ children }) => {
    const { autenticado } = useAuth();

    if (autenticado) {
        return <Navigate to="/" replace />;
    }

    return children;
};

// ==========================================
// RUTAS DEL CRM
// ==========================================

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    <Route
                        path="/login"
                        element={
                            <RutaPublica>
                                <Login />
                            </RutaPublica>
                        }
                    />

                    <Route
                        path="/"
                        element={
                            <RutaProtegida>
                                <Dashboard />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/clientes"
                        element={
                            <RutaProtegida>
                                <Clientes />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/prospectos"
                        element={
                            <RutaProtegida>
                                <Prospectos />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/vehiculos"
                        element={
                            <RutaProtegida>
                                <Vehiculos />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/cotizaciones"
                        element={
                            <RutaProtegida>
                                <Cotizaciones />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/ventas"
                        element={
                            <RutaProtegida>
                                <Ventas />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/reportes"
                        element={
                            <RutaProtegida>
                                <Reportes />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/estadisticas"
                        element={
                            <RutaProtegida>
                                <Estadisticas />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/usuarios"
                        element={
                            <RutaProtegida>
                                <Usuarios />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="*"
                        element={
                            <Navigate to="/" replace />
                        }
                    />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
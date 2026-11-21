import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Prospectos from './pages/Prospectos';
import Vehiculos from './pages/Vehiculos';
import Cotizaciones from './pages/Cotizaciones';
import Usuarios from './pages/Usuarios';

// Protección de rutas privadas
const RutaProtegida = ({ children }) => {
    const { autenticado } = useAuth();

    if (!autenticado) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

// Protección de la pantalla de login
const RutaPublica = ({ children }) => {
    const { autenticado } = useAuth();

    if (autenticado) {
        return <Navigate to="/" replace />;
    }

    return children;
};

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
                        path="/usuarios"
                        element={
                            <RutaProtegida>
                                <Usuarios />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
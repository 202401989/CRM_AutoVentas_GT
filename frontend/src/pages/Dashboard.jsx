import { useEffect, useState } from 'react';

import {
    Users,
    UserRoundSearch,
    CarFront,
    FileText
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Dashboard() {

    // Guardar las estadísticas recibidas del backend
    const [estadisticas, setEstadisticas] = useState({
        clientes: 0,
        prospectos: 0,
        vehiculos: 0,
        cotizaciones: 0
    });

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // Consultar las estadísticas al cargar el panel
    useEffect(() => {

        const cargarEstadisticas = async () => {

            try {

                const respuesta = await api.get('/dashboard/estadisticas');

                setEstadisticas(respuesta.data.estadisticas);

            } catch (error) {

                console.error('Error al cargar estadísticas:', error);

                setError('No fue posible cargar las estadísticas.');

            } finally {

                setCargando(false);

            }

        };

        cargarEstadisticas();

    }, []);

    // Tarjetas del panel principal
    const tarjetas = [
        {
            titulo: 'Clientes',
            cantidad: estadisticas.clientes,
            descripcion: 'Clientes registrados',
            icono: Users
        },
        {
            titulo: 'Prospectos',
            cantidad: estadisticas.prospectos,
            descripcion: 'Oportunidades de venta',
            icono: UserRoundSearch
        },
        {
            titulo: 'Vehículos',
            cantidad: estadisticas.vehiculos,
            descripcion: 'Vehículos disponibles',
            icono: CarFront
        },
        {
            titulo: 'Cotizaciones',
            cantidad: estadisticas.cotizaciones,
            descripcion: 'Cotizaciones registradas',
            icono: FileText
        }
    ];

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                {/* Encabezado del panel */}
                <header className="dashboard-header">
                    <div>
                        <h1>Panel principal</h1>
                        <p>
                            Bienvenido al sistema CRM AutoVentas GT.
                        </p>
                    </div>
                </header>

                {/* Banner automotriz */}
                <section className="dashboard-welcome">

                    <div className="dashboard-welcome-content">

                        <span className="welcome-eyebrow">
                            SISTEMA DE GESTIÓN COMERCIAL
                        </span>

                        <h2>
                            Bienvenido a{' '}
                            <span>AutoVentas GT</span>
                        </h2>

                        <p>
                            Cada vehículo representa una oportunidad.
                            Cada gestión, un paso hacia una nueva venta.
                        </p>

                    </div>

                </section>

                {/* Mensaje de error */}
                {error && (
                    <p className="login-error" role="alert">
                        {error}
                    </p>
                )}

                {/* Indicadores principales */}
                <section className="dashboard-cards">

                    {tarjetas.map((tarjeta) => {

                        const Icono = tarjeta.icono;

                        return (

                            <div
                                className="dashboard-card"
                                key={tarjeta.titulo}
                            >

                                <div className="card-icon">
                                    <Icono size={26} />
                                </div>

                                <div>
                                    <h3>{tarjeta.titulo}</h3>

                                    <strong>
                                        {cargando
                                            ? '...'
                                            : tarjeta.cantidad}
                                    </strong>

                                    <p>{tarjeta.descripcion}</p>
                                </div>

                            </div>

                        );

                    })}

                </section>

                {/* Información general del CRM */}
                <section className="dashboard-info">

                    <h2>CRM AutoVentas GT</h2>

                    <p>
                        Plataforma de gestión comercial para organizar
                        la información de clientes, dar seguimiento a
                        prospectos, administrar vehículos y controlar
                        las cotizaciones de venta.
                    </p>

                </section>

            </main>

        </div>
    );
}

export default Dashboard;

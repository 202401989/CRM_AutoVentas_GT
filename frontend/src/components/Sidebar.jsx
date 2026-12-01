import { NavLink, useNavigate } from 'react-router-dom';

import {
    LayoutDashboard,
    Users,
    UserRoundSearch,
    CarFront,
    FileText,
    BadgeDollarSign,
    ChartColumnIncreasing,
    ChartNoAxesCombined,
    Settings,
    LogOut
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function Sidebar() {

    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    // ==========================================
    // CERRAR SESIÓN
    // ==========================================

    const cerrarSesion = () => {
        logout();
        navigate('/login');
    };

    // ==========================================
    // ENLACES DEL MENÚ
    // ==========================================

    const enlaces = [
        {
            nombre: 'Panel principal',
            ruta: '/',
            icono: LayoutDashboard
        },
        {
            nombre: 'Clientes',
            ruta: '/clientes',
            icono: Users
        },
        {
            nombre: 'Prospectos',
            ruta: '/prospectos',
            icono: UserRoundSearch
        },
        {
            nombre: 'Vehículos',
            ruta: '/vehiculos',
            icono: CarFront
        },
        {
            nombre: 'Cotizaciones',
            ruta: '/cotizaciones',
            icono: FileText
        },
        {
            nombre: 'Ventas',
            ruta: '/ventas',
            icono: BadgeDollarSign
        },
        {
            nombre: 'Reportes',
            ruta: '/reportes',
            icono: ChartColumnIncreasing
        },
        {
            nombre: 'Estadísticas',
            ruta: '/estadisticas',
            icono: ChartNoAxesCombined
        }
    ];

    // Usuarios: solo visible para administradores.
    if (usuario?.rol === 'administrador') {
        enlaces.push({
            nombre: 'Usuarios',
            ruta: '/usuarios',
            icono: Settings
        });
    }

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <CarFront size={32} />

                <div>
                    <h2>AutoVentas GT</h2>
                    <span>Sistema CRM</span>
                </div>
            </div>

            <div className="sidebar-user">

                <div className="user-avatar">
                    {usuario?.nombre?.charAt(0).toUpperCase() || 'U'}
                </div>

                <div>
                    <strong>
                        {usuario?.nombre || 'Usuario'}
                    </strong>

                    <span>
                        {usuario?.rol || 'Vendedor'}
                    </span>
                </div>

            </div>

            <nav className="sidebar-nav">

                <span className="nav-title">
                    MENÚ PRINCIPAL
                </span>

                {enlaces.map((enlace) => {

                    const Icono = enlace.icono;

                    return (
                        <NavLink
                            key={enlace.ruta}
                            to={enlace.ruta}
                            end={enlace.ruta === '/'}
                            className={({ isActive }) =>
                                isActive
                                    ? 'nav-link active'
                                    : 'nav-link'
                            }
                        >
                            <Icono size={20} />

                            <span>
                                {enlace.nombre}
                            </span>
                        </NavLink>
                    );

                })}

            </nav>

            <button
                type="button"
                className="logout-button"
                onClick={cerrarSesion}
            >
                <LogOut size={20} />
                <span>Cerrar sesión</span>
            </button>

        </aside>
    );
}

export default Sidebar;

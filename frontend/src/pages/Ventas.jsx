import { useEffect, useState } from 'react';

import {
    BadgeDollarSign,
    CheckCircle,
    ClipboardCheck,
    RefreshCw,
    Save,
    Search,
    ShoppingCart
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Ventas() {

    // ==========================================
    // ESTADOS
    // ==========================================

    const [ventas, setVentas] = useState([]);
    const [cotizaciones, setCotizaciones] = useState([]);

    const [idCotizacion, setIdCotizacion] = useState('');
    const [observaciones, setObservaciones] = useState('');
    const [busqueda, setBusqueda] = useState('');

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const [cargando, setCargando] = useState(false);
    const [guardando, setGuardando] = useState(false);

    // ==========================================
    // FORMATO DE MONEDA
    // ==========================================

    const formatoMoneda = (valor) => {
        return Number(valor || 0).toLocaleString('es-GT', {
            style: 'currency',
            currency: 'GTQ'
        });
    };

    // ==========================================
    // FORMATO DE FECHA
    // ==========================================

    const formatoFecha = (fecha) => {
        if (!fecha) return 'Sin fecha';

        const valor = String(fecha);

        const partes = valor.slice(0, 10).split('-');

        if (partes.length !== 3) {
            return valor;
        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    };

    // ==========================================
    // CARGAR DATOS
    // ==========================================

    const cargarDatos = async () => {
        setCargando(true);
        setError('');

        try {
            const [respuestaVentas, respuestaCotizaciones] =
                await Promise.all([
                    api.get('/ventas'),
                    api.get('/cotizaciones')
                ]);

            setVentas(respuestaVentas.data.ventas || []);

            setCotizaciones(
                respuestaCotizaciones.data.cotizaciones || []
            );

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'Error al cargar la información de ventas'
            );

        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    // ==========================================
    // COTIZACIONES DISPONIBLES PARA VENTA
    // ==========================================

    const cotizacionesDisponibles = cotizaciones.filter((c) => {

        if (c.estado !== 'aprobada') {
            return false;
        }

        const yaVendida = ventas.some(
            (v) =>
                Number(v.id_cotizacion) ===
                Number(c.id_cotizacion)
        );

        return !yaVendida;
    });

    // ==========================================
    // COTIZACIÓN SELECCIONADA
    // ==========================================

    const cotizacionSeleccionada =
        cotizacionesDisponibles.find(
            (c) =>
                Number(c.id_cotizacion) ===
                Number(idCotizacion)
        );

    // ==========================================
    // RESUMEN GENERAL
    // ==========================================

    const ingresosTotales = ventas.reduce(
        (acumulado, venta) =>
            acumulado + Number(venta.monto_total || 0),
        0
    );

    // ==========================================
    // REGISTRAR VENTA
    // ==========================================

    const guardarVenta = async (e) => {
        e.preventDefault();

        setMensaje('');
        setError('');

        if (!cotizacionSeleccionada) {
            setError('Selecciona una cotización aprobada');
            return;
        }

        const confirmar = window.confirm(
            `¿Deseas registrar la venta de ` +
            `${cotizacionSeleccionada.marca} ` +
            `${cotizacionSeleccionada.modelo} por ` +
            `${formatoMoneda(cotizacionSeleccionada.total)}? ` +
            `El vehículo cambiará a estado vendido.`
        );

        if (!confirmar) return;

        setGuardando(true);

        try {
            await api.post('/ventas', {
                id_cotizacion: Number(idCotizacion),
                observaciones: observaciones.trim()
            });

            setIdCotizacion('');
            setObservaciones('');

            await cargarDatos();

            setMensaje('Venta registrada correctamente');

        } catch (err) {

            setError(
                err.response?.data?.mensaje ||
                'Error al registrar la venta'
            );

        } finally {
            setGuardando(false);
        }
    };

    // ==========================================
    // BUSCADOR DE VENTAS
    // ==========================================

    const ventasFiltradas = ventas.filter((v) => {

        const texto = busqueda.trim().toLowerCase();

        const cliente =
            `${v.nombres_cliente || ''} ` +
            `${v.apellidos_cliente || ''}`;

        const vehiculo =
            `${v.marca || ''} ` +
            `${v.modelo || ''} ` +
            `${v.anio || ''}`;

        const vendedor = v.nombre_vendedor || '';

        return (
            String(v.id_venta).includes(texto) ||
            String(v.id_cotizacion).includes(texto) ||
            cliente.toLowerCase().includes(texto) ||
            vehiculo.toLowerCase().includes(texto) ||
            vendedor.toLowerCase().includes(texto)
        );
    });

    // ==========================================
    // INTERFAZ
    // ==========================================

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <div className="contenido-pagina">

                    {/* ENCABEZADO */}

                    <div className="encabezado-pagina">
                        <h1>Gestión de Ventas</h1>
                        <p>
                            Registra y consulta las ventas
                            realizadas a partir de cotizaciones
                            aprobadas en AutoVentas GT.
                        </p>
                    </div>

                    {/* TARJETAS DE RESUMEN */}

                    <div className="cotizaciones-resumen">

                        <div className="tarjeta-resumen">
                            <ShoppingCart />

                            <div>
                                <span>Ventas registradas</span>
                                <h2>{ventas.length}</h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <BadgeDollarSign />

                            <div>
                                <span>Ingresos por ventas</span>
                                <h2>
                                    {formatoMoneda(ingresosTotales)}
                                </h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <ClipboardCheck />

                            <div>
                                <span>Cotizaciones por vender</span>
                                <h2>
                                    {cotizacionesDisponibles.length}
                                </h2>
                            </div>
                        </div>

                    </div>

                    {/* FORMULARIO DE VENTA */}

                    <div className="clientes-formulario ventas-formulario">

                        <h2>Registrar nueva venta</h2>

                        <p className="ventas-descripcion">
                            Selecciona una cotización aprobada
                            para completar la operación comercial.
                        </p>

                        <form onSubmit={guardarVenta}>

                            <div className="formulario-grid">

                                <div className="campo campo-completo">

                                    <label>
                                        Cotización aprobada *
                                    </label>

                                    <select
                                        value={idCotizacion}
                                        onChange={(e) =>
                                            setIdCotizacion(e.target.value)
                                        }
                                        required
                                        disabled={
                                            guardando || cargando
                                        }
                                    >
                                        <option value="">
                                            Seleccionar cotización
                                        </option>

                                        {cotizacionesDisponibles.map((c) => (
                                            <option
                                                key={c.id_cotizacion}
                                                value={c.id_cotizacion}
                                            >
                                                #{c.id_cotizacion} - {' '}
                                                {c.nombres_cliente} {' '}
                                                {c.apellidos_cliente} - {' '}
                                                {c.marca} {c.modelo}
                                            </option>
                                        ))}

                                    </select>

                                </div>

                            </div>

                            {/* DETALLES DE LA COTIZACIÓN */}

                            {cotizacionSeleccionada && (

                                <div className="ventas-detalle">

                                    <div className="ventas-detalle-titulo">
                                        <CheckCircle size={20} />
                                        <strong>
                                            Cotización aprobada
                                        </strong>
                                    </div>

                                    <div className="ventas-detalle-grid">

                                        <div>
                                            <span>Cliente</span>
                                            <strong>
                                                {cotizacionSeleccionada.nombres_cliente}
                                                {' '}
                                                {cotizacionSeleccionada.apellidos_cliente}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Vehículo</span>
                                            <strong>
                                                {cotizacionSeleccionada.marca}
                                                {' '}
                                                {cotizacionSeleccionada.modelo}
                                                {' '}
                                                ({cotizacionSeleccionada.anio})
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Vendedor</span>
                                            <strong>
                                                {cotizacionSeleccionada.nombre_usuario}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Precio del vehículo</span>
                                            <strong>
                                                {formatoMoneda(
                                                    cotizacionSeleccionada.precio_vehiculo
                                                )}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Descuento aplicado</span>
                                            <strong>
                                                {formatoMoneda(
                                                    cotizacionSeleccionada.descuento
                                                )}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Total de venta</span>
                                            <strong>
                                                {formatoMoneda(
                                                    cotizacionSeleccionada.total
                                                )}
                                            </strong>
                                        </div>

                                    </div>

                                </div>
                            )}

                            <div className="formulario-grid">

                                <div className="campo campo-completo">

                                    <label>
                                        Observaciones de la venta
                                    </label>

                                    <textarea
                                        value={observaciones}
                                        onChange={(e) =>
                                            setObservaciones(e.target.value)
                                        }
                                        rows="3"
                                        placeholder="Detalles adicionales de la operación comercial..."
                                        disabled={guardando}
                                    />

                                </div>

                            </div>

                            <div className="acciones-formulario">

                                <button
                                    type="submit"
                                    className="boton-guardar"
                                    disabled={
                                        guardando ||
                                        cargando ||
                                        !cotizacionSeleccionada
                                    }
                                >
                                    <Save size={18} />

                                    {guardando
                                        ? 'Registrando venta...'
                                        : 'Registrar venta'}
                                </button>

                            </div>

                        </form>

                        {cotizacionesDisponibles.length === 0 &&
                            !cargando && !error && (

                            <p className="ventas-aviso">
                                No hay cotizaciones aprobadas
                                pendientes de registrar como venta.
                            </p>

                        )}

                    </div>

                    {/* LISTADO DE VENTAS */}

                    <div className="clientes-listado">

                        <h2>Historial de ventas</h2>

                        <div className="buscador-clientes">

                            <Search size={20} />

                            <input
                                type="text"
                                placeholder="Buscar por ID, cliente, vehículo o vendedor..."
                                value={busqueda}
                                onChange={(e) =>
                                    setBusqueda(e.target.value)
                                }
                            />

                        </div>

                        {mensaje && (
                            <div className="mensaje-exito">
                                {mensaje}
                            </div>
                        )}

                        {error && (
                            <div className="mensaje-error">
                                {error}
                            </div>
                        )}

                        <div className="tabla-contenedor">

                            <table className="tabla-clientes">

                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Cotización</th>
                                        <th>Cliente</th>
                                        <th>Vehículo</th>
                                        <th>Vendedor</th>
                                        <th>Total</th>
                                        <th>Fecha de venta</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {ventasFiltradas.map((v) => (

                                        <tr key={v.id_venta}>

                                            <td>{v.id_venta}</td>

                                            <td>
                                                #{v.id_cotizacion}
                                            </td>

                                            <td>
                                                {v.nombres_cliente}
                                                {' '}
                                                {v.apellidos_cliente}
                                            </td>

                                            <td>
                                                {v.marca}
                                                {' '}
                                                {v.modelo}
                                                {' '}
                                                ({v.anio})
                                            </td>

                                            <td>
                                                {v.nombre_vendedor}
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatoMoneda(
                                                        v.monto_total
                                                    )}
                                                </strong>
                                            </td>

                                            <td>
                                                {formatoFecha(
                                                    v.fecha_venta
                                                )}
                                            </td>

                                            <td>
                                                <span className="ventas-estado">
                                                    <CheckCircle size={14} />
                                                    Registrada
                                                </span>
                                            </td>

                                        </tr>

                                    ))}

                                    {ventasFiltradas.length === 0 && (

                                        <tr>
                                            <td colSpan="8">
                                                {cargando
                                                    ? 'Cargando ventas...'
                                                    : 'No se encontraron ventas.'}
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                        <button
                            type="button"
                            className="boton-actualizar"
                            onClick={cargarDatos}
                            disabled={cargando || guardando}
                        >
                            <RefreshCw size={17} />
                            Actualizar listado
                        </button>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default Ventas;

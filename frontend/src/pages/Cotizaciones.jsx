import { useEffect, useState } from 'react';

import {
    FileText,
    Search,
    Pencil,
    Save,
    X,
    CheckCircle,
    XCircle,
    Clock,
    RefreshCw
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Cotizaciones() {

    const [cotizaciones, setCotizaciones] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);

    const [busqueda, setBusqueda] = useState('');
    const [editando, setEditando] = useState(null);

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const inicial = {
        id_cliente: '',
        id_vehiculo: '',
        descuento: 0,
        fecha_vencimiento: '',
        observaciones: ''
    };

    const [formulario, setFormulario] = useState(inicial);

    // ==========================================
    // CARGAR COTIZACIONES
    // ==========================================

    const cargarCotizaciones = async () => {
        try {
            const respuesta = await api.get('/cotizaciones');
            setCotizaciones(respuesta.data.cotizaciones || []);
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'Error al cargar cotizaciones'
            );
        }
    };

    // ==========================================
    // CARGAR CLIENTES ACTIVOS
    // ==========================================

    const cargarClientes = async () => {
        try {
            const respuesta = await api.get('/clientes');
            setClientes(respuesta.data.clientes || []);
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'Error al cargar clientes'
            );
        }
    };

    // ==========================================
    // CARGAR VEHÍCULOS DISPONIBLES
    // ==========================================

    const cargarVehiculos = async () => {
        try {
            const respuesta = await api.get('/vehiculos');

            const lista = respuesta.data.vehiculos || [];

            setVehiculos(
                lista.filter((v) => v.estado === 'disponible')
            );
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'Error al cargar vehículos'
            );
        }
    };

    // ==========================================
    // CARGAR DATOS AL ABRIR LA PANTALLA
    // ==========================================

    useEffect(() => {
        cargarCotizaciones();
        cargarClientes();
        cargarVehiculos();
    }, []);

    // ==========================================
    // MANEJAR CAMBIOS DEL FORMULARIO
    // ==========================================

    const manejarCambio = (e) => {
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        });
    };

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    const limpiarFormulario = () => {
        setFormulario(inicial);
        setEditando(null);
        setMensaje('');
        setError('');
    };

    // ==========================================
    // CALCULAR PRECIO Y TOTAL
    // ==========================================

    const vehiculoSeleccionado = vehiculos.find(
        (v) => Number(v.id_vehiculo) === Number(formulario.id_vehiculo)
    );

    const cotizacionEditada = cotizaciones.find(
        (c) => Number(c.id_cotizacion) === Number(editando)
    );

    const precioVehiculo = editando
        ? Number(cotizacionEditada?.precio_vehiculo || 0)
        : Number(vehiculoSeleccionado?.precio || 0);

    const descuento = Number(formulario.descuento || 0);

    const total = Math.max(0, precioVehiculo - descuento);

    // ==========================================
    // REGISTRAR O ACTUALIZAR COTIZACIÓN
    // ==========================================

    const guardarCotizacion = async (e) => {
        e.preventDefault();

        setMensaje('');
        setError('');
        setCargando(true);

        const estabaEditando = Boolean(editando);

        try {
            const datos = {
                descuento: Number(formulario.descuento),
                fecha_vencimiento: formulario.fecha_vencimiento || null,
                observaciones: formulario.observaciones
            };

            if (estabaEditando) {

                await api.put(
                    `/cotizaciones/${editando}`,
                    datos
                );

            } else {

                await api.post('/cotizaciones', {
                    ...datos,
                    id_cliente: Number(formulario.id_cliente),
                    id_vehiculo: Number(formulario.id_vehiculo)
                });

            }

            limpiarFormulario();

            setMensaje(
                estabaEditando
                    ? 'Cotización actualizada correctamente'
                    : 'Cotización registrada correctamente'
            );

            await cargarCotizaciones();
            await cargarVehiculos();

        } catch (err) {

            setError(
                err.response?.data?.mensaje ||
                'Error al guardar la cotización'
            );

        } finally {
            setCargando(false);
        }
    };

    // ==========================================
    // EDITAR COTIZACIÓN
    // ==========================================

    const editarCotizacion = (c) => {

        if (c.estado !== 'pendiente') {
            setError('Solo se pueden editar cotizaciones pendientes');
            return;
        }

        setFormulario({
            id_cliente: String(c.id_cliente),
            id_vehiculo: String(c.id_vehiculo),
            descuento: Number(c.descuento),
            fecha_vencimiento: c.fecha_vencimiento
                ? String(c.fecha_vencimiento).slice(0, 10)
                : '',
            observaciones: c.observaciones || ''
        });

        setEditando(c.id_cotizacion);
        setMensaje('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // ==========================================
    // CAMBIAR ESTADO DE COTIZACIÓN
    // ==========================================

    const cambiarEstado = async (id, estado) => {

        const confirmar = window.confirm(
            `¿Estás seguro de cambiar el estado de esta cotización a "${estado}"?`
        );

        if (!confirmar) return;

        setMensaje('');
        setError('');

        try {

            await api.patch(
                `/cotizaciones/${id}/estado`,
                { estado }
            );

            setMensaje(
                `Cotización ${estado} correctamente`
            );

            await cargarCotizaciones();
            await cargarVehiculos();

        } catch (err) {

            setError(
                err.response?.data?.mensaje ||
                'Error al cambiar el estado de la cotización'
            );
        }
    };

    // ==========================================
    // BUSCADOR
    // ==========================================

    const filtradas = cotizaciones.filter((c) => {

        const texto = busqueda.toLowerCase();

        const nombreCliente =
            `${c.nombres_cliente || ''} ${c.apellidos_cliente || ''}`.toLowerCase();

        const vehiculo =
            `${c.marca || ''} ${c.modelo || ''} ${c.anio || ''}`.toLowerCase();

        return (
            String(c.id_cotizacion).includes(texto) ||
            nombreCliente.includes(texto) ||
            vehiculo.includes(texto) ||
            (c.estado || '').toLowerCase().includes(texto)
        );
    });

    // ==========================================
    // CONTADORES
    // ==========================================

    const pendientes = cotizaciones.filter(
        (c) => c.estado === 'pendiente'
    ).length;

    const aprobadas = cotizaciones.filter(
        (c) => c.estado === 'aprobada'
    ).length;

    const rechazadas = cotizaciones.filter(
        (c) => c.estado === 'rechazada'
    ).length;

    const vencidas = cotizaciones.filter(
        (c) => c.estado === 'vencida'
    ).length;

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
    // INTERFAZ
    // ==========================================

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <div className="contenido-pagina">

                    <div className="encabezado-pagina">
                        <h1>Gestión de Cotizaciones</h1>
                        <p>
                            Administra las cotizaciones de vehículos
                            de AutoVentas GT.
                        </p>
                    </div>

                    {/* RESUMEN */}

                    <div className="cotizaciones-resumen">

                        <div className="tarjeta-resumen">
                            <FileText />
                            <div>
                                <span>Total cotizaciones</span>
                                <h2>{cotizaciones.length}</h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <Clock />
                            <div>
                                <span>Pendientes</span>
                                <h2>{pendientes}</h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <CheckCircle />
                            <div>
                                <span>Aprobadas</span>
                                <h2>{aprobadas}</h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <XCircle />
                            <div>
                                <span>Rechazadas</span>
                                <h2>{rechazadas}</h2>
                            </div>
                        </div>

                    </div>

                    {/* FORMULARIO */}

                    <div className="clientes-formulario">

                        <h2>
                            {editando
                                ? 'Actualizar cotización'
                                : 'Registrar nueva cotización'}
                        </h2>

                        <form onSubmit={guardarCotizacion}>

                            <div className="formulario-grid">

                                <div className="campo">
                                    <label>Cliente *</label>

                                    <select
                                        name="id_cliente"
                                        value={formulario.id_cliente}
                                        onChange={manejarCambio}
                                        required
                                        disabled={Boolean(editando)}
                                    >
                                        <option value="">
                                            Seleccionar cliente
                                        </option>

                                        {clientes.map((c) => (
                                            <option
                                                key={c.id_cliente}
                                                value={c.id_cliente}
                                            >
                                                {c.nombres} {c.apellidos}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="campo">
                                    <label>Vehículo *</label>

                                    <select
                                        name="id_vehiculo"
                                        value={formulario.id_vehiculo}
                                        onChange={manejarCambio}
                                        required
                                        disabled={Boolean(editando)}
                                    >
                                        <option value="">
                                            Seleccionar vehículo
                                        </option>

                                        {vehiculos.map((v) => (
                                            <option
                                                key={v.id_vehiculo}
                                                value={v.id_vehiculo}
                                            >
                                                {v.marca} {v.modelo} ({v.anio})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="campo">
                                    <label>Descuento (Q)</label>

                                    <input
                                        type="number"
                                        name="descuento"
                                        value={formulario.descuento}
                                        onChange={manejarCambio}
                                        min="0"
                                        max={precioVehiculo}
                                        step="0.01"
                                    />
                                </div>

                                <div className="campo">
                                    <label>Fecha de vencimiento</label>

                                    <input
                                        type="date"
                                        name="fecha_vencimiento"
                                        value={formulario.fecha_vencimiento}
                                        onChange={manejarCambio}
                                    />
                                </div>

                                <div className="campo campo-completo">
                                    <label>Observaciones</label>

                                    <textarea
                                        name="observaciones"
                                        value={formulario.observaciones}
                                        onChange={manejarCambio}
                                        rows="3"
                                        placeholder="Detalles adicionales de la cotización..."
                                    />
                                </div>

                            </div>

                            {/* RESUMEN ECONÓMICO */}

                            <div className="cotizacion-resumen">

                                <div>
                                    <span>Precio del vehículo</span>
                                    <strong>
                                        {formatoMoneda(precioVehiculo)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Descuento</span>
                                    <strong>
                                        {formatoMoneda(descuento)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Total de cotización</span>
                                    <strong>
                                        {formatoMoneda(total)}
                                    </strong>
                                </div>

                            </div>

                            <div className="acciones-formulario">

                                <button
                                    type="submit"
                                    className="boton-guardar"
                                    disabled={
                                        cargando ||
                                        (!editando && (
                                            !formulario.id_cliente ||
                                            !formulario.id_vehiculo
                                        )) ||
                                        descuento < 0 ||
                                        descuento > precioVehiculo
                                    }
                                >
                                    <Save size={18} />

                                    {cargando
                                        ? 'Guardando...'
                                        : editando
                                            ? 'Actualizar cotización'
                                            : 'Guardar cotización'}
                                </button>

                                {editando && (
                                    <button
                                        type="button"
                                        className="boton-cancelar"
                                        onClick={limpiarFormulario}
                                    >
                                        <X size={18} />
                                        Cancelar
                                    </button>
                                )}

                            </div>

                        </form>

                    </div>

                    {/* LISTADO */}

                    <div className="clientes-listado">

                        <h2 style={{ marginBottom: '22px' }}>
                            Listado de cotizaciones
                            </h2>

                        <div className="buscador-clientes">
                            <Search size={20} />

                            <input
                                type="text"
                                placeholder="Buscar por ID, cliente, vehículo o estado..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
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
                                        <th>Cliente</th>
                                        <th>Vehículo</th>
                                        <th>Vendedor</th>
                                        <th>Precio</th>
                                        <th>Descuento</th>
                                        <th>Total</th>
                                        <th>Vencimiento</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filtradas.map((c) => (

                                        <tr key={c.id_cotizacion}>

                                            <td>{c.id_cotizacion}</td>

                                            <td>
                                                {c.nombres_cliente}{' '}
                                                {c.apellidos_cliente}
                                            </td>

                                            <td>
                                                {c.marca} {c.modelo} ({c.anio})
                                            </td>

                                            <td>{c.nombre_usuario}</td>

                                            <td>
                                                {formatoMoneda(c.precio_vehiculo)}
                                            </td>

                                            <td>
                                                {formatoMoneda(c.descuento)}
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatoMoneda(c.total)}
                                                </strong>
                                            </td>

                                            <td>
                                                {c.fecha_vencimiento
                                                    ? String(c.fecha_vencimiento).slice(0, 10)
                                                    : 'Sin fecha'}
                                            </td>

                                            <td>
                                                <span className={`estado-cotizacion estado-${c.estado}`}>
                                                    {c.estado
                                                        ? c.estado.charAt(0).toUpperCase() + c.estado.slice(1)
                                                        : 'Sin estado'}
                                                </span>
                                            </td>

                                            <td>

                                                <div className="acciones-tabla">

                                                    {c.estado === 'pendiente' && (
                                                        <>
                                                            <button
                                                                className="boton-editar"
                                                                title="Editar cotización"
                                                                onClick={() => editarCotizacion(c)}
                                                            >
                                                                <Pencil size={17} />
                                                            </button>

                                                            <button
                                                                className="boton-aprobar"
                                                                title="Aprobar cotización"
                                                                onClick={() => cambiarEstado(
                                                                    c.id_cotizacion,
                                                                    'aprobada'
                                                                )}
                                                            >
                                                                <CheckCircle size={17} />
                                                            </button>

                                                            <button
                                                                className="boton-rechazar"
                                                                title="Rechazar cotización"
                                                                onClick={() => cambiarEstado(
                                                                    c.id_cotizacion,
                                                                    'rechazada'
                                                                )}
                                                            >
                                                                <XCircle size={17} />
                                                            </button>

                                                            <button
                                                                className="boton-vencer"
                                                                title="Marcar como vencida"
                                                                onClick={() => cambiarEstado(
                                                                    c.id_cotizacion,
                                                                    'vencida'
                                                                )}
                                                            >
                                                                <Clock size={17} />
                                                            </button>
                                                        </>
                                                    )}

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                    {filtradas.length === 0 && (
                                        <tr>
                                            <td colSpan="10">
                                                No se encontraron cotizaciones.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>

                        <button
                            className="boton-actualizar"
                            onClick={() => {
                                cargarCotizaciones();
                                cargarClientes();
                                cargarVehiculos();
                            }}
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

export default Cotizaciones;
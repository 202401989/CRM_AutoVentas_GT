import { useEffect, useState } from 'react';

import {
    Users,
    Search,
    Pencil,
    UserX,
    UserCheck,
    X,
    Save,
    History,
    Plus,
    Phone,
    Calendar,
    MessageSquare,
    Mail
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Clientes() {

    const [clientes, setClientes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [editando, setEditando] = useState(false);
    const [idEditar, setIdEditar] = useState(null);
    const [mostrarInactivos, setMostrarInactivos] = useState(false);

    // Estados del historial
    const [mostrarHistorial, setMostrarHistorial] = useState(false);
    const [clienteHistorial, setClienteHistorial] = useState(null);
    const [interacciones, setInteracciones] = useState([]);
    const [cargandoHistorial, setCargandoHistorial] = useState(false);
    const [guardandoInteraccion, setGuardandoInteraccion] = useState(false);
    const [errorHistorial, setErrorHistorial] = useState('');
    const [mensajeHistorial, setMensajeHistorial] = useState('');

    const obtenerFechaActual = () => {
        const fecha = new Date();
        const zona = fecha.getTimezoneOffset() * 60000;
        return new Date(fecha.getTime() - zona).toISOString().slice(0, 16);
    };

    const formularioInicial = {
        nombres: '',
        apellidos: '',
        nit: '',
        telefono: '',
        correo: '',
        direccion: ''
    };

    const formularioInteraccionInicial = {
        tipo_contacto: 'llamada',
        fecha_interaccion: obtenerFechaActual(),
        descripcion: ''
    };

    const [formulario, setFormulario] = useState(formularioInicial);
    const [formularioInteraccion, setFormularioInteraccion] = useState(
        formularioInteraccionInicial
    );

    // Consultar todos los clientes
    const cargarClientes = async () => {
        try {
            setCargando(true);

            const respuesta = await api.get('/clientes/todos');

            setClientes(respuesta.data.clientes || []);
            setError('');

        } catch (error) {
            console.error('Error al consultar clientes:', error);
            setError('No fue posible consultar los clientes.');

        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarClientes();
    }, []);

    // Actualizar campos del formulario de clientes
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    // Registrar o actualizar cliente
    const guardarCliente = async (e) => {
        e.preventDefault();

        setError('');
        setMensaje('');

        try {
            if (editando) {
                await api.put(`/clientes/${idEditar}`, formulario);
                setMensaje('Cliente actualizado correctamente.');
            } else {
                await api.post('/clientes', formulario);
                setMensaje('Cliente registrado correctamente.');
            }

            setFormulario(formularioInicial);
            setEditando(false);
            setIdEditar(null);

            await cargarClientes();

        } catch (error) {
            console.error('Error al guardar cliente:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible guardar la información del cliente.'
            );
        }
    };

    // Preparar edición
    const prepararEdicion = (cliente) => {
        setFormulario({
            nombres: cliente.nombres || '',
            apellidos: cliente.apellidos || '',
            nit: cliente.nit || '',
            telefono: cliente.telefono || '',
            correo: cliente.correo || '',
            direccion: cliente.direccion || ''
        });

        setIdEditar(cliente.id_cliente);
        setEditando(true);
        setMensaje('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Cancelar edición
    const cancelarEdicion = () => {
        setFormulario(formularioInicial);
        setEditando(false);
        setIdEditar(null);
        setError('');
        setMensaje('');
    };

    // Desactivar cliente
    const desactivarCliente = async (id) => {
        const confirmar = window.confirm(
            '¿Estás seguro de que deseas desactivar este cliente?'
        );

        if (!confirmar) return;

        try {
            await api.patch(`/clientes/${id}/desactivar`);

            setMensaje('Cliente desactivado correctamente.');

            await cargarClientes();

        } catch (error) {
            console.error('Error al desactivar cliente:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible desactivar el cliente.'
            );
        }
    };

    // Reactivar cliente
    const activarCliente = async (id) => {
        const confirmar = window.confirm(
            '¿Deseas volver a activar este cliente?'
        );

        if (!confirmar) return;

        try {
            await api.patch(`/clientes/${id}/activar`);

            setMensaje('Cliente reactivado correctamente.');

            await cargarClientes();

        } catch (error) {
            console.error('Error al reactivar cliente:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible reactivar el cliente.'
            );
        }
    };

    // Consultar historial de un cliente
    const abrirHistorial = async (cliente) => {
        setClienteHistorial(cliente);
        setMostrarHistorial(true);
        setInteracciones([]);
        setErrorHistorial('');
        setMensajeHistorial('');
        setCargandoHistorial(true);

        try {
            const respuesta = await api.get(
                `/interacciones/${cliente.id_cliente}`
            );

            setInteracciones(respuesta.data.interacciones || []);

        } catch (error) {
            console.error('Error al consultar historial:', error);

            setErrorHistorial(
                error.response?.data?.mensaje ||
                'No fue posible consultar el historial.'
            );

        } finally {
            setCargandoHistorial(false);
        }
    };

    // Actualizar formulario de interacción
    const manejarCambioInteraccion = (e) => {
        const { name, value } = e.target;

        setFormularioInteraccion({
            ...formularioInteraccion,
            [name]: value
        });
    };

    // Registrar una nueva interacción
    const guardarInteraccion = async (e) => {
        e.preventDefault();

        if (!clienteHistorial) return;

        setGuardandoInteraccion(true);
        setErrorHistorial('');
        setMensajeHistorial('');

        try {
            await api.post(
                `/interacciones/${clienteHistorial.id_cliente}`,
                formularioInteraccion
            );

            setMensajeHistorial('Interacción registrada correctamente.');

            setFormularioInteraccion({
                ...formularioInteraccionInicial,
                fecha_interaccion: obtenerFechaActual()
            });

            const respuesta = await api.get(
                `/interacciones/${clienteHistorial.id_cliente}`
            );

            setInteracciones(respuesta.data.interacciones || []);

        } catch (error) {
            console.error('Error al registrar interacción:', error);

            setErrorHistorial(
                error.response?.data?.mensaje ||
                'No fue posible registrar la interacción.'
            );

        } finally {
            setGuardandoInteraccion(false);
        }
    };

    // Cerrar historial
    const cerrarHistorial = () => {
        setMostrarHistorial(false);
        setClienteHistorial(null);
        setInteracciones([]);
        setErrorHistorial('');
        setMensajeHistorial('');
        setFormularioInteraccion(formularioInteraccionInicial);
    };

    // Formatear fecha
    const formatearFecha = (fecha) => {
        if (!fecha) return 'Sin fecha';

        return new Date(fecha).toLocaleString('es-GT', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    // Filtrar clientes por estado y búsqueda
    const clientesFiltrados = clientes.filter((cliente) => {
        const texto = busqueda.toLowerCase();

        const coincideBusqueda =
            cliente.nombres?.toLowerCase().includes(texto) ||
            cliente.apellidos?.toLowerCase().includes(texto) ||
            cliente.nit?.toLowerCase().includes(texto) ||
            cliente.telefono?.toLowerCase().includes(texto) ||
            cliente.correo?.toLowerCase().includes(texto);

        const coincideEstado = mostrarInactivos
            ? cliente.estado === false
            : cliente.estado === true;

        return coincideBusqueda && coincideEstado;
    });

    const totalActivos = clientes.filter(
        (cliente) => cliente.estado === true
    ).length;

    const totalInactivos = clientes.filter(
        (cliente) => cliente.estado === false
    ).length;

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Gestión de clientes</h1>
                        <p>Registra y administra la información de tus clientes.</p>
                    </div>
                </header>

                <section className="clientes-resumen">

                    <div className="clientes-resumen-icono">
                        <Users size={30} />
                    </div>

                    <div>
                        <h3>Clientes {mostrarInactivos ? 'inactivos' : 'activos'}</h3>
                        <strong>
                            {mostrarInactivos ? totalInactivos : totalActivos}
                        </strong>
                    </div>

                </section>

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

                <section className="clientes-formulario">

                    <div className="clientes-titulo">
                        <h2>
                            {editando ? 'Editar cliente' : 'Registrar nuevo cliente'}
                        </h2>

                        {editando && (
                            <button
                                className="boton-cancelar"
                                onClick={cancelarEdicion}
                            >
                                <X size={18} />
                                Cancelar
                            </button>
                        )}
                    </div>

                    <form onSubmit={guardarCliente}>

                        <div className="formulario-grid">

                            <div className="campo">
                                <label>Nombres *</label>
                                <input
                                    type="text"
                                    name="nombres"
                                    value={formulario.nombres}
                                    onChange={manejarCambio}
                                    placeholder="Nombres del cliente"
                                    required
                                />
                            </div>

                            <div className="campo">
                                <label>Apellidos *</label>
                                <input
                                    type="text"
                                    name="apellidos"
                                    value={formulario.apellidos}
                                    onChange={manejarCambio}
                                    placeholder="Apellidos del cliente"
                                    required
                                />
                            </div>

                            <div className="campo">
                                <label>NIT</label>
                                <input
                                    type="text"
                                    name="nit"
                                    value={formulario.nit}
                                    onChange={manejarCambio}
                                    placeholder="Número de identificación"
                                />
                            </div>

                            <div className="campo">
                                <label>Teléfono *</label>
                                <input
                                    type="tel"
                                    name="telefono"
                                    value={formulario.telefono}
                                    onChange={manejarCambio}
                                    placeholder="Número de teléfono"
                                    required
                                />
                            </div>

                            <div className="campo">
                                <label>Correo electrónico</label>
                                <input
                                    type="email"
                                    name="correo"
                                    value={formulario.correo}
                                    onChange={manejarCambio}
                                    placeholder="correo@ejemplo.com"
                                />
                            </div>

                            <div className="campo">
                                <label>Dirección</label>
                                <input
                                    type="text"
                                    name="direccion"
                                    value={formulario.direccion}
                                    onChange={manejarCambio}
                                    placeholder="Dirección del cliente"
                                />
                            </div>

                        </div>

                        <button className="boton-guardar" type="submit">
                            <Save size={18} />
                            {editando ? 'Guardar cambios' : 'Registrar cliente'}
                        </button>

                    </form>

                </section>

                <section className="clientes-listado">

                    <div className="clientes-listado-header">

                        <div>
                            <h2 style={{ marginBottom: '22px' }}>
                                Listado de clientes
                                </h2>
                            <p>Consulta y administra tus clientes registrados.</p>
                        </div>

                        <div className="buscador-clientes">
                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Buscar cliente..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>

                    </div>

                    <div className="clientes-filtros">

                        <button
                            className={!mostrarInactivos ? 'filtro-activo' : 'filtro-inactivo'}
                            onClick={() => setMostrarInactivos(false)}
                        >
                            Activos ({totalActivos})
                        </button>

                        <button
                            className={mostrarInactivos ? 'filtro-activo' : 'filtro-inactivo'}
                            onClick={() => setMostrarInactivos(true)}
                        >
                            Inactivos ({totalInactivos})
                        </button>

                    </div>

                    {cargando ? (

                        <p className="estado-listado">Cargando clientes...</p>

                    ) : clientesFiltrados.length === 0 ? (

                        <p className="estado-listado">
                            No se encontraron clientes {mostrarInactivos ? 'inactivos' : 'activos'}.
                        </p>

                    ) : (

                        <div className="tabla-contenedor">

                            <table className="tabla-clientes">

                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nombre completo</th>
                                        <th>NIT</th>
                                        <th>Teléfono</th>
                                        <th>Correo</th>
                                        <th>Dirección</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {clientesFiltrados.map((cliente) => (

                                        <tr key={cliente.id_cliente}>

                                            <td>#{cliente.id_cliente}</td>

                                            <td>
                                                <strong>
                                                    {cliente.nombres} {cliente.apellidos}
                                                </strong>
                                            </td>

                                            <td>{cliente.nit || '—'}</td>
                                            <td>{cliente.telefono}</td>
                                            <td>{cliente.correo || '—'}</td>
                                            <td>{cliente.direccion || '—'}</td>

                                            <td>
                                                <div className="acciones-cliente">

                                                    <button
                                                        className="boton-editar"
                                                        title="Consultar historial"
                                                        onClick={() => abrirHistorial(cliente)}
                                                    >
                                                        <History size={17} />
                                                    </button>

                                                    {!mostrarInactivos ? (
                                                        <>
                                                            <button
                                                                className="boton-editar"
                                                                title="Editar cliente"
                                                                onClick={() => prepararEdicion(cliente)}
                                                            >
                                                                <Pencil size={17} />
                                                            </button>

                                                            <button
                                                                className="boton-desactivar"
                                                                title="Desactivar cliente"
                                                                onClick={() => desactivarCliente(cliente.id_cliente)}
                                                            >
                                                                <UserX size={17} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <button
                                                            className="boton-activar"
                                                            title="Reactivar cliente"
                                                            onClick={() => activarCliente(cliente.id_cliente)}
                                                        >
                                                            <UserCheck size={17} />
                                                            Activar
                                                        </button>
                                                    )}

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            {/* VENTANA DEL HISTORIAL DE INTERACCIONES */}
            {mostrarHistorial && clienteHistorial && (

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.55)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 2000,
                        padding: '20px',
                        overflowY: 'auto'
                    }}
                >

                    <div
                        style={{
                            backgroundColor: '#fff',
                            borderRadius: '12px',
                            padding: '25px',
                            width: '100%',
                            maxWidth: '850px',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            boxShadow: '0 10px 35px rgba(0,0,0,0.2)'
                        }}
                    >

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '15px',
                            marginBottom: '20px'
                        }}>
                            <div>
                                <h2 style={{ margin: 0 }}>
                                    Historial de interacciones
                                </h2>

                                <p style={{ margin: '6px 0 0', color: '#64748b' }}>
                                    {clienteHistorial.nombres} {clienteHistorial.apellidos}
                                </p>
                            </div>

                            <button
                                onClick={cerrarHistorial}
                                title="Cerrar historial"
                                style={{
                                    border: 'none',
                                    background: '#f1f5f9',
                                    borderRadius: '8px',
                                    padding: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {mensajeHistorial && (
                            <div className="mensaje-exito">
                                {mensajeHistorial}
                            </div>
                        )}

                        {errorHistorial && (
                            <div className="mensaje-error">
                                {errorHistorial}
                            </div>
                        )}

                        {/* FORMULARIO PARA REGISTRAR INTERACCIONES */}
                        <div style={{
                            backgroundColor: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '10px',
                            padding: '20px',
                            marginBottom: '25px'
                        }}>

                            <h3 style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                marginTop: 0
                            }}>
                                <Plus size={20} />
                                Registrar nueva interacción
                            </h3>

                            <form onSubmit={guardarInteraccion}>

                                <div className="formulario-grid">

                                    <div className="campo">
                                        <label>Tipo de contacto *</label>

                                        <select
                                            name="tipo_contacto"
                                            value={formularioInteraccion.tipo_contacto}
                                            onChange={manejarCambioInteraccion}
                                            required
                                        >
                                            <option value="llamada">Llamada</option>
                                            <option value="visita">Visita</option>
                                            <option value="correo">Correo electrónico</option>
                                            <option value="reunion">Reunión</option>
                                            <option value="mensaje">Mensaje</option>
                                            <option value="otro">Otro</option>
                                        </select>
                                    </div>

                                    <div className="campo">
                                        <label>Fecha y hora *</label>

                                        <input
                                            type="datetime-local"
                                            name="fecha_interaccion"
                                            value={formularioInteraccion.fecha_interaccion}
                                            onChange={manejarCambioInteraccion}
                                            required
                                        />
                                    </div>

                                    <div
                                        className="campo"
                                        style={{ gridColumn: '1 / -1' }}
                                    >
                                        <label>Descripción de la interacción *</label>

                                        <textarea
                                            name="descripcion"
                                            value={formularioInteraccion.descripcion}
                                            onChange={manejarCambioInteraccion}
                                            placeholder="Describe brevemente lo conversado con el cliente..."
                                            rows="3"
                                            required
                                            style={{
                                                width: '100%',
                                                resize: 'vertical',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                    </div>

                                </div>

                                <button
                                    className="boton-guardar"
                                    type="submit"
                                    disabled={guardandoInteraccion}
                                >
                                    <Save size={18} />
                                    {guardandoInteraccion
                                        ? 'Guardando...'
                                        : 'Guardar interacción'}
                                </button>

                            </form>

                        </div>

                        {/* LISTADO DEL HISTORIAL */}
                        <div>

                            <h3 style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <History size={20} />
                                Interacciones registradas ({interacciones.length})
                            </h3>

                            {cargandoHistorial ? (

                                <p className="estado-listado">
                                    Cargando historial...
                                </p>

                            ) : interacciones.length === 0 ? (

                                <p className="estado-listado">
                                    Este cliente todavía no tiene interacciones registradas.
                                </p>

                            ) : (

                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '12px'
                                }}>

                                    {interacciones.map((interaccion) => (

                                        <div
                                            key={interaccion.id_interaccion}
                                            style={{
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '10px',
                                                padding: '15px',
                                                backgroundColor: '#fff'
                                            }}
                                        >

                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                flexWrap: 'wrap',
                                                gap: '10px',
                                                marginBottom: '10px'
                                            }}>

                                                <strong style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    textTransform: 'capitalize'
                                                }}>
                                                    {interaccion.tipo_contacto === 'llamada'
                                                        ? <Phone size={17} />
                                                        : interaccion.tipo_contacto === 'correo'
                                                            ? <Mail size={17} />
                                                            : interaccion.tipo_contacto === 'mensaje'
                                                                ? <MessageSquare size={17} />
                                                                : <History size={17} />
                                                    }

                                                    {interaccion.tipo_contacto}
                                                </strong>

                                                <span style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    color: '#64748b',
                                                    fontSize: '13px'
                                                }}>
                                                    <Calendar size={15} />
                                                    {formatearFecha(interaccion.fecha_interaccion)}
                                                </span>

                                            </div>

                                            <p style={{
                                                margin: '10px 0',
                                                lineHeight: '1.5',
                                                whiteSpace: 'pre-wrap'
                                            }}>
                                                {interaccion.descripcion}
                                            </p>

                                            <small style={{ color: '#64748b' }}>
                                                Registrado por: {interaccion.usuario_nombre}
                                            </small>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginTop: '20px'
                        }}>
                            <button
                                className="boton-cancelar"
                                onClick={cerrarHistorial}
                            >
                                Cerrar
                            </button>
                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Clientes;
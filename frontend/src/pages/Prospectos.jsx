import { useEffect, useState } from 'react';

import {
    UserPlus,
    Search,
    Pencil,
    X,
    Save,
    Users,
    RefreshCw,
    UserCheck
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Prospectos() {

    const [prospectos, setProspectos] = useState([]);
    const [vendedores, setVendedores] = useState([]);
    const [puedeAsignar, setPuedeAsignar] = useState(false);

    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [editando, setEditando] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const formularioInicial = {
        nombres: '',
        apellidos: '',
        telefono: '',
        correo: '',
        fuente: '',
        estado: 'nuevo',
        observaciones: '',
        fecha_seguimiento: ''
    };

    const [formulario, setFormulario] = useState(formularioInicial);

    // CARGAR PROSPECTOS
    const cargarProspectos = async () => {
        try {
            setCargando(true);

            const respuesta = await api.get('/prospectos');

            setProspectos(respuesta.data.prospectos || []);
            setError('');

        } catch (err) {
            setError('No fue posible cargar los prospectos.');
        } finally {
            setCargando(false);
        }
    };

    // CARGAR VENDEDORES ACTIVOS
    const cargarVendedores = async () => {
        try {
            const respuesta = await api.get('/prospectos/vendedores');

            setVendedores(respuesta.data.vendedores || []);
            setPuedeAsignar(true);

        } catch (err) {
            setVendedores([]);
            setPuedeAsignar(false);
        }
    };

    useEffect(() => {
        cargarProspectos();
        cargarVendedores();
    }, []);

    // CONTROLAR LOS CAMPOS DEL FORMULARIO
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    // LIMPIAR FORMULARIO
    const limpiarFormulario = () => {
        setFormulario(formularioInicial);
        setEditando(null);
    };

    // REGISTRAR O ACTUALIZAR PROSPECTO
    const guardarProspecto = async (e) => {
        e.preventDefault();

        setMensaje('');
        setError('');

        try {
            const datos = {
                ...formulario,
                fecha_seguimiento: formulario.fecha_seguimiento || null
            };

            if (editando) {
                await api.put(`/prospectos/${editando}`, datos);
                setMensaje('Prospecto actualizado correctamente.');
            } else {
                await api.post('/prospectos', datos);
                setMensaje('Prospecto registrado correctamente.');
            }

            limpiarFormulario();
            await cargarProspectos();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No fue posible guardar el prospecto.'
            );
        }
    };

    // PREPARAR EDICIÓN
    const editarProspecto = (prospecto) => {
        setEditando(prospecto.id_prospecto);

        setFormulario({
            nombres: prospecto.nombres || '',
            apellidos: prospecto.apellidos || '',
            telefono: prospecto.telefono || '',
            correo: prospecto.correo || '',
            fuente: prospecto.fuente || '',
            estado: prospecto.estado || 'nuevo',
            observaciones: prospecto.observaciones || '',
            fecha_seguimiento: prospecto.fecha_seguimiento
                ? String(prospecto.fecha_seguimiento).substring(0, 10)
                : ''
        });

        setMensaje('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // CAMBIAR ESTADO
    const cambiarEstado = async (id, estado) => {
        setMensaje('');
        setError('');

        try {
            await api.patch(`/prospectos/${id}/estado`, { estado });

            setMensaje('Estado del prospecto actualizado correctamente.');

            await cargarProspectos();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No fue posible actualizar el estado.'
            );
        }
    };

    // ASIGNAR PROSPECTO A UN VENDEDOR
    const asignarVendedor = async (idProspecto, idUsuario) => {

        if (!idUsuario) return;

        setMensaje('');
        setError('');

        try {
            await api.patch(`/prospectos/${idProspecto}/asignar`, {
                id_usuario: idUsuario
            });

            setMensaje('Prospecto asignado correctamente.');

            await cargarProspectos();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No fue posible asignar el prospecto.'
            );
        }
    };

    // CONVERTIR PROSPECTO EN CLIENTE
    const convertirCliente = async (prospecto) => {
        const confirmar = window.confirm(
            `¿Deseas convertir a ${prospecto.nombres} ${prospecto.apellidos} en cliente?`
        );

        if (!confirmar) return;

        setMensaje('');
        setError('');

        try {
            await api.post(`/prospectos/${prospecto.id_prospecto}/convertir`);

            setMensaje('El prospecto se convirtió en cliente correctamente.');

            await cargarProspectos();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No fue posible convertir el prospecto.'
            );
        }
    };

    // BUSCADOR
    const prospectosFiltrados = prospectos.filter((prospecto) => {
        const texto = busqueda.toLowerCase();

        return (
            (prospecto.nombres || '').toLowerCase().includes(texto) ||
            (prospecto.apellidos || '').toLowerCase().includes(texto) ||
            (prospecto.telefono || '').toLowerCase().includes(texto) ||
            (prospecto.correo || '').toLowerCase().includes(texto) ||
            (prospecto.fuente || '').toLowerCase().includes(texto) ||
            (prospecto.vendedor_nombre || '').toLowerCase().includes(texto)
        );
    });

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                {/* ENCABEZADO */}
                <header className="dashboard-header">
                    <div>
                        <h1>Gestión de Prospectos</h1>
                        <p>
                            Administra y da seguimiento a tus posibles clientes.
                        </p>
                    </div>
                </header>

                {/* RESUMEN */}
                <section className="prospectos-resumen">

                    <div className="tarjeta-resumen">
                        <Users size={28} />
                        <div>
                            <span>Total de prospectos</span>
                            <h2>{prospectos.length}</h2>
                        </div>
                    </div>

                    <div className="tarjeta-resumen">
                        <UserPlus size={28} />
                        <div>
                            <span>Prospectos nuevos</span>
                            <h2>
                                {prospectos.filter(
                                    p => p.estado === 'nuevo'
                                ).length}
                            </h2>
                        </div>
                    </div>

                    <div className="tarjeta-resumen">
                        <UserCheck size={28} />
                        <div>
                            <span>Convertidos</span>
                            <h2>
                                {prospectos.filter(
                                    p => p.estado === 'convertido'
                                ).length}
                            </h2>
                        </div>
                    </div>

                </section>

                {/* MENSAJES */}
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

                {/* FORMULARIO */}
                <section className="clientes-formulario">

                    <h2>
                        {editando
                            ? 'Editar prospecto'
                            : 'Registrar nuevo prospecto'}
                    </h2>

                    <form onSubmit={guardarProspecto}>

                        <div className="formulario-grid">

                            <div className="campo">
                                <label>Nombres *</label>
                                <input
                                    type="text"
                                    name="nombres"
                                    value={formulario.nombres}
                                    onChange={manejarCambio}
                                    placeholder="Ingrese los nombres"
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
                                    placeholder="Ingrese los apellidos"
                                    required
                                />
                            </div>

                            <div className="campo">
                                <label>Teléfono *</label>
                                <input
                                    type="tel"
                                    name="telefono"
                                    value={formulario.telefono}
                                    onChange={manejarCambio}
                                    placeholder="Ingrese el teléfono"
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
                                <label>Fuente del prospecto</label>
                                <select
                                    name="fuente"
                                    value={formulario.fuente}
                                    onChange={manejarCambio}
                                >
                                    <option value="">Seleccione una fuente</option>
                                    <option value="Facebook">Facebook</option>
                                    <option value="Instagram">Instagram</option>
                                    <option value="WhatsApp">WhatsApp</option>
                                    <option value="Página web">Página web</option>
                                    <option value="Referido">Referido</option>
                                    <option value="Visita presencial">Visita presencial</option>
                                    <option value="Otro">Otro</option>
                                </select>
                            </div>

                            <div className="campo">
                                <label>Estado</label>
                                <select
                                    name="estado"
                                    value={formulario.estado}
                                    onChange={manejarCambio}
                                >
                                    <option value="nuevo">Nuevo</option>
                                    <option value="contactado">Contactado</option>
                                    <option value="interesado">Interesado</option>
                                    <option value="negociacion">Negociación</option>
                                    <option value="perdido">Perdido</option>
                                </select>
                            </div>

                            <div className="campo">
                                <label>Fecha de seguimiento</label>
                                <input
                                    type="date"
                                    name="fecha_seguimiento"
                                    value={formulario.fecha_seguimiento}
                                    onChange={manejarCambio}
                                />
                            </div>

                            <div className="campo campo-completo">
                                <label>Observaciones</label>
                                <textarea
                                    name="observaciones"
                                    value={formulario.observaciones}
                                    onChange={manejarCambio}
                                    placeholder="Escriba información adicional del prospecto..."
                                    rows="3"
                                />
                            </div>

                        </div>

                        <div className="acciones-formulario">

                            <button
                                type="submit"
                                className="boton-guardar"
                            >
                                <Save size={18} />
                                {editando
                                    ? 'Actualizar prospecto'
                                    : 'Registrar prospecto'}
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

                </section>

                {/* LISTADO */}
                <section className="clientes-listado">

                    <div className="clientes-listado-header">

                        <div>
                            <h2 style={{ marginBottom: '22px' }}>
                                Listado de prospectos
                                </h2>
                            <p>
                                Consulta y administra los prospectos registrados.
                            </p>
                        </div>

                        <button
                            className="boton-actualizar"
                            onClick={() => {
                                cargarProspectos();
                                cargarVendedores();
                            }}
                            title="Actualizar listado"
                        >
                            <RefreshCw size={18} />
                        </button>

                    </div>

                    {/* BUSCADOR */}
                    <div className="buscador-clientes">
                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Buscar por nombre, teléfono, correo, fuente o vendedor..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

                    {cargando ? (

                        <p className="estado-listado">
                            Cargando prospectos...
                        </p>

                    ) : prospectosFiltrados.length === 0 ? (

                        <p className="estado-listado">
                            No se encontraron prospectos.
                        </p>

                    ) : (

                        <div className="tabla-contenedor">

                            <table className="tabla-clientes">

                                <thead>
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Teléfono</th>
                                        <th>Correo</th>
                                        <th>Fuente</th>
                                        <th>Estado</th>
                                        <th>Responsable</th>
                                        <th>Seguimiento</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {prospectosFiltrados.map((prospecto) => (

                                        <tr key={prospecto.id_prospecto}>

                                            <td>
                                                {prospecto.nombres} {prospecto.apellidos}
                                            </td>

                                            <td>{prospecto.telefono}</td>

                                            <td>
                                                {prospecto.correo || 'No registrado'}
                                            </td>

                                            <td>
                                                {prospecto.fuente || 'No especificada'}
                                            </td>

                                            <td>
                                                <select
                                                    className="selector-estado-prospecto"
                                                    value={prospecto.estado}
                                                    onChange={(e) =>
                                                        cambiarEstado(
                                                            prospecto.id_prospecto,
                                                            e.target.value
                                                        )
                                                    }
                                                    disabled={prospecto.id_cliente !== null}
                                                >
                                                    <option value="nuevo">Nuevo</option>
                                                    <option value="contactado">Contactado</option>
                                                    <option value="interesado">Interesado</option>
                                                    <option value="negociacion">Negociación</option>
                                                    <option value="convertido">Convertido</option>
                                                    <option value="perdido">Perdido</option>
                                                </select>
                                            </td>

                                            <td>
                                                {puedeAsignar && prospecto.id_cliente === null ? (

                                                    vendedores.length > 0 ? (

                                                        <select
                                                            className="selector-estado-prospecto"
                                                            value={
                                                                vendedores.some(
                                                                    v => String(v.id_usuario) === String(prospecto.id_usuario)
                                                                )
                                                                    ? prospecto.id_usuario
                                                                    : ''
                                                            }
                                                            onChange={(e) =>
                                                                asignarVendedor(
                                                                    prospecto.id_prospecto,
                                                                    e.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="">
                                                                Seleccionar vendedor
                                                            </option>

                                                            {vendedores.map((vendedor) => (
                                                                <option
                                                                    key={vendedor.id_usuario}
                                                                    value={vendedor.id_usuario}
                                                                >
                                                                    {vendedor.nombre}
                                                                </option>
                                                            ))}
                                                        </select>

                                                    ) : (

                                                        <span>No hay vendedores activos</span>

                                                    )

                                                ) : (

                                                    prospecto.vendedor_nombre || 'Sin responsable'

                                                )}
                                            </td>

                                            <td>
                                                {prospecto.fecha_seguimiento
                                                    ? String(prospecto.fecha_seguimiento).substring(0, 10)
                                                    : 'Sin fecha'}
                                            </td>

                                            <td>
                                                <div className="acciones-cliente">

                                                    <button
                                                        className="boton-editar"
                                                        onClick={() => editarProspecto(prospecto)}
                                                        title="Editar prospecto"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    {prospecto.id_cliente === null &&
                                                        prospecto.estado !== 'convertido' && (
                                                            <button
                                                                className="boton-convertir"
                                                                onClick={() => convertirCliente(prospecto)}
                                                                title="Convertir en cliente"
                                                            >
                                                                <UserCheck size={16} />
                                                                Convertir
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

        </div>
    );
}

export default Prospectos;
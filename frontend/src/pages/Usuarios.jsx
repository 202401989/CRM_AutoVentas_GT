import { useEffect, useState } from 'react';

import {
    Users,
    Search,
    Pencil,
    UserX,
    UserCheck,
    X,
    Save,
    ShieldCheck,
    User,
    BriefcaseBusiness
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Usuarios() {

    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [editando, setEditando] = useState(false);
    const [idEditar, setIdEditar] = useState(null);
    const [mostrarInactivos, setMostrarInactivos] = useState(false);

    const formularioInicial = {
        nombre: '',
        correo: '',
        password: '',
        rol: 'vendedor'
    };

    const [formulario, setFormulario] = useState(formularioInicial);

    const nombreRol = (rol) => {
        const nombres = {
            administrador: 'Administrador',
            gerente_comercial: 'Gerente comercial',
            vendedor: 'Vendedor'
        };

        return nombres[rol] || rol;
    };

    // ========================================
    // CONSULTAR USUARIOS
    // ========================================
    const cargarUsuarios = async () => {
        try {
            setCargando(true);

            const respuesta = await api.get('/usuarios');

            setUsuarios(respuesta.data.usuarios || []);
            setError('');

        } catch (error) {
            console.error('Error al consultar usuarios:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible consultar los usuarios.'
            );

        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarUsuarios();
    }, []);

    // ========================================
    // ACTUALIZAR CAMPOS
    // ========================================
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    // ========================================
    // REGISTRAR O ACTUALIZAR USUARIO
    // ========================================
    const guardarUsuario = async (e) => {
        e.preventDefault();

        setError('');
        setMensaje('');

        try {

            if (editando) {

                await api.put(`/usuarios/${idEditar}`, {
                    nombre: formulario.nombre,
                    correo: formulario.correo,
                    rol: formulario.rol
                });

                setMensaje('Usuario actualizado correctamente.');

            } else {

                await api.post('/usuarios', formulario);

                setMensaje('Usuario registrado correctamente.');

            }

            setFormulario(formularioInicial);
            setEditando(false);
            setIdEditar(null);

            await cargarUsuarios();

        } catch (error) {

            console.error('Error al guardar usuario:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible guardar la información del usuario.'
            );

        }
    };

    // ========================================
    // PREPARAR EDICIÓN
    // ========================================
    const prepararEdicion = (usuario) => {

        setFormulario({
            nombre: usuario.nombre || '',
            correo: usuario.correo || '',
            password: '',
            rol: usuario.rol || 'vendedor'
        });

        setIdEditar(usuario.id_usuario);
        setEditando(true);
        setMensaje('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // ========================================
    // CANCELAR EDICIÓN
    // ========================================
    const cancelarEdicion = () => {

        setFormulario(formularioInicial);
        setEditando(false);
        setIdEditar(null);
        setError('');
        setMensaje('');

    };

    // ========================================
    // DESACTIVAR USUARIO
    // ========================================
    const desactivarUsuario = async (id) => {

        const confirmar = window.confirm(
            '¿Estás seguro de que deseas desactivar este usuario?'
        );

        if (!confirmar) return;

        setError('');
        setMensaje('');

        try {

            await api.patch(`/usuarios/${id}/desactivar`);

            setMensaje('Usuario desactivado correctamente.');

            await cargarUsuarios();

        } catch (error) {

            console.error('Error al desactivar usuario:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible desactivar el usuario.'
            );

        }
    };

    // ========================================
    // REACTIVAR USUARIO
    // ========================================
    const activarUsuario = async (id) => {

        const confirmar = window.confirm(
            '¿Estás seguro de que deseas reactivar este usuario?'
        );

        if (!confirmar) return;

        setError('');
        setMensaje('');

        try {

            await api.patch(`/usuarios/${id}/activar`);

            setMensaje('Usuario reactivado correctamente.');

            await cargarUsuarios();

        } catch (error) {

            console.error('Error al reactivar usuario:', error);

            setError(
                error.response?.data?.mensaje ||
                'No fue posible reactivar el usuario.'
            );

        }
    };

    // ========================================
    // FILTRAR USUARIOS
    // ========================================
    const usuariosFiltrados = usuarios.filter((usuario) => {

        const texto = busqueda.toLowerCase();

        const coincideBusqueda =
            usuario.nombre?.toLowerCase().includes(texto) ||
            usuario.correo?.toLowerCase().includes(texto) ||
            nombreRol(usuario.rol)?.toLowerCase().includes(texto);

        const coincideEstado = mostrarInactivos
            ? usuario.estado === false
            : usuario.estado === true;

        return coincideBusqueda && coincideEstado;

    });

    const totalActivos = usuarios.filter(
        usuario => usuario.estado === true
    ).length;

    const totalInactivos = usuarios.filter(
        usuario => usuario.estado === false
    ).length;

    const totalAdministradores = usuarios.filter(
        usuario => usuario.rol === 'administrador'
    ).length;

    const totalGerentes = usuarios.filter(
        usuario => usuario.rol === 'gerente_comercial'
    ).length;

    const totalVendedores = usuarios.filter(
        usuario => usuario.rol === 'vendedor'
    ).length;

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Gestión de usuarios</h1>
                        <p>Administra las cuentas y los accesos del sistema.</p>
                    </div>
                </header>

                {/* RESUMEN */}
                <section className="usuarios-resumen">

                    <div className="usuario-tarjeta-resumen">
                        <Users size={28} />
                        <div>
                            <span>Total de usuarios</span>
                            <strong>{usuarios.length}</strong>
                        </div>
                    </div>

                    <div className="usuario-tarjeta-resumen">
                        <User size={28} />
                        <div>
                            <span>Usuarios activos</span>
                            <strong>{totalActivos}</strong>
                        </div>
                    </div>

                    <div className="usuario-tarjeta-resumen">
                        <UserX size={28} />
                        <div>
                            <span>Usuarios inactivos</span>
                            <strong>{totalInactivos}</strong>
                        </div>
                    </div>

                    <div className="usuario-tarjeta-resumen">
                        <ShieldCheck size={28} />
                        <div>
                            <span>Administradores</span>
                            <strong>{totalAdministradores}</strong>
                        </div>
                    </div>

                    <div className="usuario-tarjeta-resumen">
                        <BriefcaseBusiness size={28} />
                        <div>
                            <span>Gerentes comerciales</span>
                            <strong>{totalGerentes}</strong>
                        </div>
                    </div>

                    <div className="usuario-tarjeta-resumen">
                        <User size={28} />
                        <div>
                            <span>Vendedores</span>
                            <strong>{totalVendedores}</strong>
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

                    <div className="clientes-titulo">

                        <h2>
                            {editando
                                ? 'Editar usuario'
                                : 'Registrar nuevo usuario'}
                        </h2>

                        {editando && (
                            <button
                                type="button"
                                className="boton-cancelar"
                                onClick={cancelarEdicion}
                            >
                                <X size={18} />
                                Cancelar
                            </button>
                        )}

                    </div>

                    <form onSubmit={guardarUsuario}>

                        <div className="formulario-grid">

                            <div className="campo">
                                <label>Nombre completo *</label>

                                <input
                                    type="text"
                                    name="nombre"
                                    value={formulario.nombre}
                                    onChange={manejarCambio}
                                    placeholder="Nombre del usuario"
                                    required
                                />
                            </div>

                            <div className="campo">
                                <label>Correo electrónico *</label>

                                <input
                                    type="email"
                                    name="correo"
                                    value={formulario.correo}
                                    onChange={manejarCambio}
                                    placeholder="correo@ejemplo.com"
                                    required
                                />
                            </div>

                            {!editando && (
                                <div className="campo">
                                    <label>Contraseña *</label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={formulario.password}
                                        onChange={manejarCambio}
                                        placeholder="Mínimo 8 caracteres"
                                        minLength="8"
                                        required
                                    />
                                </div>
                            )}

                            <div className="campo">
                                <label>Rol del usuario *</label>

                                <select
                                    name="rol"
                                    value={formulario.rol}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="administrador">
                                        Administrador
                                    </option>

                                    <option value="gerente_comercial">
                                        Gerente comercial
                                    </option>

                                    <option value="vendedor">
                                        Vendedor
                                    </option>
                                </select>
                            </div>

                        </div>

                        <p className="usuarios-ayuda">
                            Selecciona el rol según las responsabilidades
                            y permisos que tendrá cada usuario en el sistema.
                        </p>

                        <button
                            className="boton-guardar"
                            type="submit"
                        >
                            <Save size={18} />

                            {editando
                                ? 'Guardar cambios'
                                : 'Registrar usuario'}
                        </button>

                    </form>

                </section>

                {/* LISTADO */}
                <section className="clientes-listado">

                    <div className="clientes-listado-header">

                        <div>
                            <h2 style={{ marginBottom: '22px' }}>
                                Listado de usuarios
                                </h2>
                            <p>Consulta y administra las cuentas registradas.</p>
                        </div>

                        <div className="buscador-clientes">
                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Buscar usuario..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>

                    </div>

                    {/* FILTROS */}
                    <div className="clientes-filtros">

                        <button
                            type="button"
                            className={!mostrarInactivos
                                ? 'filtro-activo'
                                : 'filtro-inactivo'}
                            onClick={() => setMostrarInactivos(false)}
                        >
                            Activos ({totalActivos})
                        </button>

                        <button
                            type="button"
                            className={mostrarInactivos
                                ? 'filtro-activo'
                                : 'filtro-inactivo'}
                            onClick={() => setMostrarInactivos(true)}
                        >
                            Inactivos ({totalInactivos})
                        </button>

                    </div>

                    {/* TABLA */}
                    {cargando ? (

                        <p className="estado-listado">
                            Cargando usuarios...
                        </p>

                    ) : usuariosFiltrados.length === 0 ? (

                        <p className="estado-listado">
                            No se encontraron usuarios {mostrarInactivos
                                ? 'inactivos'
                                : 'activos'}.
                        </p>

                    ) : (

                        <div className="tabla-contenedor">

                            <table className="tabla-clientes">

                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nombre</th>
                                        <th>Correo electrónico</th>
                                        <th>Rol</th>
                                        <th>Fecha de creación</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {usuariosFiltrados.map((usuario) => (

                                        <tr key={usuario.id_usuario}>

                                            <td>#{usuario.id_usuario}</td>

                                            <td>
                                                <strong>{usuario.nombre}</strong>
                                            </td>

                                            <td>{usuario.correo}</td>

                                            <td>
                                                <span className={`estado-usuario estado-usuario-${usuario.rol}`}>
                                                    {nombreRol(usuario.rol)}
                                                </span>
                                            </td>

                                            <td>
                                                {usuario.fecha_creacion
                                                    ? new Date(usuario.fecha_creacion).toLocaleDateString('es-GT')
                                                    : '—'}
                                            </td>

                                            <td>

                                                <div className="acciones-cliente">

                                                    {!mostrarInactivos ? (

                                                        <>
                                                            <button
                                                                type="button"
                                                                className="boton-editar"
                                                                title="Editar usuario"
                                                                onClick={() => prepararEdicion(usuario)}
                                                            >
                                                                <Pencil size={17} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="boton-desactivar"
                                                                title="Desactivar usuario"
                                                                onClick={() => desactivarUsuario(usuario.id_usuario)}
                                                            >
                                                                <UserX size={17} />
                                                            </button>
                                                        </>

                                                    ) : (

                                                        <button
                                                            type="button"
                                                            className="boton-activar"
                                                            title="Reactivar usuario"
                                                            onClick={() => activarUsuario(usuario.id_usuario)}
                                                        >
                                                            <UserCheck size={17} />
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

export default Usuarios;
import { useEffect, useState } from 'react';
import { CarFront, Search, Pencil, Save, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Vehiculos() {
    const [vehiculos, setVehiculos] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [editando, setEditando] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const inicial = {
        marca: '',
        modelo: '',
        anio: '',
        color: '',
        kilometraje: 0,
        precio: '',
        descripcion: ''
    };

    const [formulario, setFormulario] = useState(inicial);

    const cargarVehiculos = async () => {
        try {
            const respuesta = await api.get('/vehiculos');
            setVehiculos(respuesta.data.vehiculos);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al cargar vehículos');
        }
    };

    useEffect(() => {
        cargarVehiculos();
    }, []);

    const manejarCambio = (e) => {
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        });
    };

    const limpiarFormulario = () => {
        setFormulario(inicial);
        setEditando(null);
    };

    const guardarVehiculo = async (e) => {
        e.preventDefault();
        setMensaje('');
        setError('');

        try {
            const datos = {
                ...formulario,
                anio: Number(formulario.anio),
                kilometraje: Number(formulario.kilometraje),
                precio: Number(formulario.precio)
            };

            if (editando) {
                await api.put(`/vehiculos/${editando}`, datos);
                setMensaje('Vehículo actualizado correctamente');
            } else {
                await api.post('/vehiculos', datos);
                setMensaje('Vehículo registrado correctamente');
            }

            limpiarFormulario();
            await cargarVehiculos();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al guardar vehículo');
        }
    };

    const editarVehiculo = (v) => {
        setFormulario({
            marca: v.marca,
            modelo: v.modelo,
            anio: v.anio,
            color: v.color || '',
            kilometraje: v.kilometraje ?? 0,
            precio: v.precio,
            descripcion: v.descripcion || ''
        });

        setEditando(v.id_vehiculo);
        setMensaje('');
        setError('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cambiarEstado = async (id, estado) => {
        setMensaje('');
        setError('');

        try {
            await api.patch(`/vehiculos/${id}/estado`, { estado });
            setMensaje('Estado actualizado correctamente');
            await cargarVehiculos();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al cambiar estado');
        }
    };

    const filtrados = vehiculos.filter((v) => {
        const texto = busqueda.toLowerCase();

        return (
            v.marca?.toLowerCase().includes(texto) ||
            v.modelo?.toLowerCase().includes(texto) ||
            String(v.anio).includes(texto) ||
            String(v.id_vehiculo).includes(texto)
        );
    });

    const disponibles = vehiculos.filter(v => v.estado === 'disponible').length;
    const reservados = vehiculos.filter(v => v.estado === 'reservado').length;
    const vendidos = vehiculos.filter(v => v.estado === 'vendido').length;

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Gestión de Vehículos</h1>
                        <p>Administra el inventario de AutoVentas GT.</p>
                    </div>
                </header>

                <section className="vehiculos-resumen">

                    <div className="tarjeta-resumen">
                        <CarFront size={30} />
                        <div>
                            <span>Total vehículos</span>
                            <h2>{vehiculos.length}</h2>
                        </div>
                    </div>

                    <div className="tarjeta-resumen">
                        <CarFront size={30} />
                        <div>
                            <span>Disponibles</span>
                            <h2>{disponibles}</h2>
                        </div>
                    </div>

                    <div className="tarjeta-resumen">
                        <CarFront size={30} />
                        <div>
                            <span>Reservados</span>
                            <h2>{reservados}</h2>
                        </div>
                    </div>

                    <div className="tarjeta-resumen">
                        <CarFront size={30} />
                        <div>
                            <span>Vendidos</span>
                            <h2>{vendidos}</h2>
                        </div>
                    </div>

                </section>

                {mensaje && <div className="mensaje-exito">{mensaje}</div>}
                {error && <div className="mensaje-error">{error}</div>}

                <section className="clientes-formulario">

                    <h2>{editando ? 'Actualizar vehículo' : 'Registrar vehículo'}</h2>

                    <form onSubmit={guardarVehiculo}>

                        <div className="formulario-grid">

                            <div className="campo">
                                <label>Marca *</label>
                                <input name="marca" value={formulario.marca} onChange={manejarCambio} required />
                            </div>

                            <div className="campo">
                                <label>Modelo *</label>
                                <input name="modelo" value={formulario.modelo} onChange={manejarCambio} required />
                            </div>

                            <div className="campo">
                                <label>Año *</label>
                                <input type="number" name="anio" value={formulario.anio} onChange={manejarCambio} min="1900" max="2100" required />
                            </div>

                            <div className="campo">
                                <label>Color</label>
                                <input name="color" value={formulario.color} onChange={manejarCambio} />
                            </div>

                            <div className="campo">
                                <label>Kilometraje</label>
                                <input type="number" name="kilometraje" value={formulario.kilometraje} onChange={manejarCambio} min="0" />
                            </div>

                            <div className="campo">
                                <label>Precio (Q) *</label>
                                <input type="number" name="precio" value={formulario.precio} onChange={manejarCambio} min="0" step="0.01" required />
                            </div>

                            <div className="campo campo-completo">
                                <label>Descripción</label>
                                <textarea name="descripcion" value={formulario.descripcion} onChange={manejarCambio} rows="3" />
                            </div>

                        </div>

                        <div className="acciones-formulario">

                            <button type="submit" className="boton-guardar">
                                <Save size={18} />
                                {editando ? 'Actualizar vehículo' : 'Guardar vehículo'}
                            </button>

                            {editando && (
                                <button type="button" className="boton-cancelar" onClick={limpiarFormulario}>
                                    <X size={18} /> Cancelar
                                </button>
                            )}

                        </div>

                    </form>

                </section>

                <section className="clientes-listado">

                    <h2 style={{ marginBottom: '22px' }}>
                        Inventario de vehículos
                        </h2>

                    <div className="buscador-clientes">
                        <Search size={20} />
                        <input
                            placeholder="Buscar por marca, modelo, año o ID..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="tabla-contenedor">

                        <table className="tabla-clientes">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Marca</th>
                                    <th>Modelo</th>
                                    <th>Año</th>
                                    <th>Color</th>
                                    <th>Kilometraje</th>
                                    <th>Precio</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrados.map(v => (
                                    <tr key={v.id_vehiculo}>
                                        <td>{v.id_vehiculo}</td>
                                        <td>{v.marca}</td>
                                        <td>{v.modelo}</td>
                                        <td>{v.anio}</td>
                                        <td>{v.color || 'No especificado'}</td>
                                        <td>{Number(v.kilometraje).toLocaleString('es-GT')} km</td>
                                        <td>Q{Number(v.precio).toLocaleString('es-GT', { minimumFractionDigits: 2 })}</td>
                                        <td>
                                            <select
                                                value={v.estado}
                                                onChange={(e) => cambiarEstado(v.id_vehiculo, e.target.value)}
                                            >
                                                <option value="disponible">Disponible</option>
                                                <option value="reservado">Reservado</option>
                                                <option value="vendido">Vendido</option>
                                            </select>
                                        </td>
                                        <td>
                                            <button className="boton-editar" onClick={() => editarVehiculo(v)}>
                                                <Pencil size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {filtrados.length === 0 && (
                                    <tr>
                                        <td colSpan="9">No se encontraron vehículos.</td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default Vehiculos;
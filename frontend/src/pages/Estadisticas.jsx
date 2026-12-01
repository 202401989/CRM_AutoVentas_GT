import { useEffect, useState } from 'react';

import {
    ChartNoAxesCombined,
    Users,
    ShoppingCart,
    BadgeDollarSign,
    RefreshCw,
    CarFront
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

const etapas = [
    { clave: 'nuevo', nombre: 'Nuevos' },
    { clave: 'contactado', nombre: 'Contactados' },
    { clave: 'interesado', nombre: 'Interesados' },
    { clave: 'negociacion', nombre: 'En negociación' },
    { clave: 'convertido', nombre: 'Convertidos' },
    { clave: 'perdido', nombre: 'Perdidos' }
];

const normalizar = (valor) =>
    String(valor || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const formatoMoneda = (valor) =>
    Number(valor || 0).toLocaleString('es-GT', {
        style: 'currency',
        currency: 'GTQ'
    });

function Estadisticas() {

    const [prospectos, setProspectos] = useState([]);
    const [ventas, setVentas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // CONSULTAR INFORMACIÓN
    // ==========================================

    const cargarEstadisticas = async () => {
        setCargando(true);
        setError('');

        try {
            const [respuestaProspectos, respuestaVentas] =
                await Promise.all([
                    api.get('/prospectos'),
                    api.get('/ventas')
                ]);

            setProspectos(
                respuestaProspectos.data.prospectos || []
            );

            setVentas(
                respuestaVentas.data.ventas || []
            );

        } catch (err) {
            setProspectos([]);
            setVentas([]);

            setError(
                err.response?.data?.mensaje ||
                'No fue posible cargar las estadísticas comerciales.'
            );

        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarEstadisticas();
    }, []);

    // ==========================================
    // RESUMEN COMERCIAL
    // ==========================================

    const totalProspectos = prospectos.length;
    const totalVentas = ventas.length;

    const totalVendido = ventas.reduce(
        (acumulado, venta) =>
            acumulado + Number(venta.monto_total || 0),
        0
    );

    // ==========================================
    // DISTRIBUCIÓN DE PROSPECTOS
    // ==========================================

    const distribucion = etapas.map((etapa) => ({
        ...etapa,
        cantidad: prospectos.filter(
            (prospecto) =>
                normalizar(prospecto.estado) === etapa.clave
        ).length
    }));

    const otrasEtapas = prospectos.filter(
        (prospecto) =>
            !etapas.some(
                (etapa) =>
                    etapa.clave ===
                    normalizar(prospecto.estado)
            )
    ).length;

    if (otrasEtapas > 0) {
        distribucion.push({
            clave: 'otros',
            nombre: 'Otros estados',
            cantidad: otrasEtapas
        });
    }

    const maximoProspectos = Math.max(
        1,
        ...distribucion.map((etapa) => etapa.cantidad)
    );

    // ==========================================
    // VEHÍCULOS MÁS VENDIDOS
    // ==========================================

    const ventasPorModelo = ventas.reduce(
        (acumulado, venta) => {

            const nombre =
                `${venta.marca || ''} ${venta.modelo || ''}`.trim()
                || 'Modelo no identificado';

            acumulado[nombre] =
                (acumulado[nombre] || 0) + 1;

            return acumulado;
        },
        {}
    );

    const modelosVendidos = Object.entries(ventasPorModelo)
        .map(([nombre, cantidad]) => ({
            nombre,
            cantidad
        }))
        .sort((a, b) =>
            b.cantidad - a.cantidad ||
            a.nombre.localeCompare(b.nombre)
        )
        .slice(0, 5);

    const maximoVentas = Math.max(
        1,
        ...modelosVendidos.map(
            (modelo) => modelo.cantidad
        )
    );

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
                        <h1>Estadísticas comerciales</h1>

                        <p>
                            Consulta el comportamiento de los
                            prospectos y las ventas registradas
                            en AutoVentas GT.
                        </p>
                    </div>

                    {error && (
                        <div
                            className="estadisticas-error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {/* INDICADORES */}

                    <div className="cotizaciones-resumen">

                        <div className="tarjeta-resumen">
                            <Users />

                            <div>
                                <span>Prospectos registrados</span>
                                <h2>
                                    {cargando || error
                                        ? '—'
                                        : totalProspectos}
                                </h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <ShoppingCart />

                            <div>
                                <span>Ventas realizadas</span>
                                <h2>
                                    {cargando || error
                                        ? '—'
                                        : totalVentas}
                                </h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <BadgeDollarSign />

                            <div>
                                <span>Total vendido</span>
                                <h2>
                                    {cargando || error
                                        ? '—'
                                        : formatoMoneda(totalVendido)}
                                </h2>
                            </div>
                        </div>

                    </div>

                    {/* GRÁFICAS */}

                    <div className="estadisticas-grid">

                        {/* ESTADOS DE PROSPECTOS */}

                        <section className="estadisticas-tarjeta">

                            <div className="estadisticas-encabezado">
                                <ChartNoAxesCombined size={22} />

                                <div>
                                    <h2>Embudo de prospectos</h2>
                                    <p>
                                        Distribución por estado comercial
                                    </p>
                                </div>
                            </div>

                            {cargando ? (
                                <p className="estadisticas-vacio">
                                    Cargando prospectos...
                                </p>
                            ) : error ? (
                                <p className="estadisticas-vacio">
                                    Información no disponible.
                                </p>
                            ) : totalProspectos === 0 ? (
                                <p className="estadisticas-vacio">
                                    Todavía no hay prospectos registrados.
                                </p>
                            ) : (

                                <div className="estadisticas-barras">

                                    {distribucion.map((etapa) => (

                                        <div
                                            className="estadisticas-fila"
                                            key={etapa.clave}
                                        >

                                            <div className="estadisticas-etiqueta">
                                                <span>
                                                    {etapa.nombre}
                                                </span>
                                                <strong>
                                                    {etapa.cantidad}
                                                </strong>
                                            </div>

                                            <div className="estadisticas-pista">
                                                <div
                                                    className="estadisticas-barra"
                                                    style={{
                                                        width: `${
                                                            etapa.cantidad /
                                                            maximoProspectos * 100
                                                        }%`
                                                    }}
                                                />
                                            </div>

                                        </div>

                                    ))}

                                </div>
                            )}

                            <p className="estadisticas-nota">
                                Cada barra representa la cantidad de
                                prospectos registrados en una etapa del proceso comercial.
                            </p>

                        </section>

                        {/* MODELOS VENDIDOS */}

                        <section className="estadisticas-tarjeta">

                            <div className="estadisticas-encabezado">
                                <CarFront size={22} />

                                <div>
                                    <h2>Vehículos más vendidos</h2>
                                    <p>
                                        Modelos con más ventas registradas
                                    </p>
                                </div>
                            </div>

                            {cargando ? (
                                <p className="estadisticas-vacio">
                                    Cargando ventas...
                                </p>
                            ) : error ? (
                                <p className="estadisticas-vacio">
                                    Información no disponible.
                                </p>
                            ) : modelosVendidos.length === 0 ? (
                                <p className="estadisticas-vacio">
                                    Todavía no hay vehículos vendidos.
                                </p>
                            ) : (

                                <div className="estadisticas-barras">

                                    {modelosVendidos.map((modelo) => (

                                        <div
                                            className="estadisticas-fila"
                                            key={modelo.nombre}
                                        >

                                            <div className="estadisticas-etiqueta">
                                                <span>
                                                    {modelo.nombre}
                                                </span>

                                                <strong>
                                                    {modelo.cantidad}
                                                    {' '}
                                                    {modelo.cantidad === 1
                                                        ? 'venta'
                                                        : 'ventas'}
                                                </strong>
                                            </div>

                                            <div className="estadisticas-pista">
                                                <div
                                                    className="estadisticas-barra modelo"
                                                    style={{
                                                        width: `${
                                                            modelo.cantidad /
                                                            maximoVentas * 100
                                                        }%`
                                                    }}
                                                />
                                            </div>

                                        </div>

                                    ))}

                                </div>
                            )}

                            <p className="estadisticas-nota">
                                Se contabilizan únicamente los
                                vehículos con una venta registrada.
                            </p>

                        </section>

                    </div>

                    {/* ACTUALIZACIÓN */}

                    <div className="estadisticas-acciones">

                        <button
                            type="button"
                            className="boton-actualizar"
                            onClick={cargarEstadisticas}
                            disabled={cargando}
                        >
                            <RefreshCw size={17} />

                            {cargando
                                ? 'Actualizando...'
                                : 'Actualizar estadísticas'}
                        </button>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default Estadisticas;

import { useEffect, useMemo, useState } from 'react';
import ExcelJS from 'exceljs';

import {
    BarChart3,
    BadgeDollarSign,
    FileDown,
    RefreshCw,
    Search,
    ShoppingCart
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Reportes() {

    // ==========================================
    // ESTADOS
    // ==========================================

    const [ventas, setVentas] = useState([]);
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    const [vendedor, setVendedor] = useState('');
    const [busqueda, setBusqueda] = useState('');

    const [cargando, setCargando] = useState(true);
    const [exportando, setExportando] = useState(false);
    const [error, setError] = useState('');
    const [errorExportacion, setErrorExportacion] = useState('');

    // ==========================================
    // FORMATO DE MONEDA
    // ==========================================

    const moneda = (valor) => {
        return Number(valor || 0).toLocaleString('es-GT', {
            style: 'currency',
            currency: 'GTQ'
        });
    };

    // ==========================================
    // FORMATO DE FECHAS
    // ==========================================

    const fechaLocal = (valor) => {
        if (!valor) return '';

        const fecha = new Date(valor);

        if (Number.isNaN(fecha.getTime())) {
            return String(valor).slice(0, 10);
        }

        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');

        return `${anio}-${mes}-${dia}`;
    };

    const mostrarFecha = (valor) => {
        const fecha = fechaLocal(valor);

        if (!fecha) return 'Sin fecha';

        const [anio, mes, dia] = fecha.split('-');

        return `${dia}/${mes}/${anio}`;
    };

    // ==========================================
    // CONSULTAR VENTAS
    // ==========================================

    const cargarVentas = async () => {
        setCargando(true);
        setError('');

        try {
            const respuesta = await api.get('/ventas');

            setVentas(respuesta.data.ventas || []);

        } catch (err) {
            setVentas([]);

            setError(
                err.response?.data?.mensaje ||
                'No se pudieron consultar las ventas.'
            );

        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarVentas();
    }, []);

    // ==========================================
    // VENDEDORES
    // ==========================================

    const vendedores = useMemo(() => {
        return [
            ...new Set(
                ventas
                    .map((venta) => venta.nombre_vendedor)
                    .filter(Boolean)
            )
        ].sort((a, b) => a.localeCompare(b));
    }, [ventas]);

    // ==========================================
    // VALIDACIÓN Y FILTROS
    // ==========================================

    const fechasInvalidas = Boolean(
        desde && hasta && desde > hasta
    );

    const ventasFiltradas = useMemo(() => {
        if (fechasInvalidas) return [];

        const texto = busqueda.trim().toLowerCase();

        return ventas.filter((venta) => {
            const fecha = fechaLocal(venta.fecha_venta);

            if (desde && fecha < desde) return false;
            if (hasta && fecha > hasta) return false;

            if (
                vendedor &&
                venta.nombre_vendedor !== vendedor
            ) {
                return false;
            }

            const contenido = [
                venta.id_venta,
                venta.id_cotizacion,
                venta.nombres_cliente,
                venta.apellidos_cliente,
                venta.marca,
                venta.modelo,
                venta.anio,
                venta.nombre_vendedor
            ].join(' ').toLowerCase();

            return contenido.includes(texto);
        });

    }, [
        ventas,
        desde,
        hasta,
        vendedor,
        busqueda,
        fechasInvalidas
    ]);

    // ==========================================
    // INDICADORES
    // ==========================================

    const montoTotal = ventasFiltradas.reduce(
        (total, venta) =>
            total + Number(venta.monto_total || 0),
        0
    );

    const promedioVenta = ventasFiltradas.length > 0
        ? montoTotal / ventasFiltradas.length
        : 0;

    // ==========================================
    // EXPORTACIÓN REAL A EXCEL (.XLSX)
    // ==========================================

    const exportarExcel = async () => {

        if (
            cargando ||
            exportando ||
            error ||
            fechasInvalidas ||
            ventasFiltradas.length === 0
        ) {
            return;
        }

        setExportando(true);
        setErrorExportacion('');

        try {
            const libro = new ExcelJS.Workbook();

            libro.creator = 'AutoVentas GT';
            libro.title = 'Reporte de Ventas';
            libro.subject = 'Reporte comercial de ventas';

            const hoja = libro.addWorksheet('Ventas', {
                views: [
                    {
                        state: 'frozen',
                        ySplit: 4
                    }
                ]
            });

            // Configurar columnas.
            hoja.columns = [
                { key: 'id', width: 13 },
                { key: 'cotizacion', width: 18 },
                { key: 'fecha', width: 17 },
                { key: 'cliente', width: 34 },
                { key: 'vehiculo', width: 35 },
                { key: 'vendedor', width: 30 },
                { key: 'total', width: 21 }
            ];

            // Título del reporte.
            hoja.mergeCells('A1:G1');

            const titulo = hoja.getCell('A1');

            titulo.value = 'AUTOVENTAS GT | REPORTE DE VENTAS';
            titulo.font = {
                name: 'Aptos',
                size: 16,
                bold: true,
                color: { argb: 'FFFFFFFF' }
            };

            titulo.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF101827' }
            };

            titulo.alignment = {
                vertical: 'middle',
                horizontal: 'left',
                indent: 1
            };

            hoja.getRow(1).height = 38;

            // Descripción del período.
            hoja.mergeCells('A2:G2');

            const periodo = hoja.getCell('A2');

            const periodoTexto = desde || hasta
                ? `Período: ${desde || 'Sin inicio'} a ${hasta || 'Sin límite'}`
                : 'Período: Todas las fechas';

            periodo.value =
                `${periodoTexto} | Vendedor: ${vendedor || 'Todos'}`;

            periodo.font = {
                name: 'Aptos',
                size: 11,
                color: { argb: 'FF475569' }
            };

            periodo.alignment = {
                vertical: 'middle',
                indent: 1
            };

            hoja.getRow(2).height = 27;
            hoja.getRow(3).height = 12;

            // Encabezados.
            const encabezados = [
                'ID venta',
                'ID cotización',
                'Fecha',
                'Cliente',
                'Vehículo',
                'Vendedor',
                'Total (GTQ)'
            ];

            const filaEncabezados = hoja.getRow(4);

            filaEncabezados.values = encabezados;
            filaEncabezados.height = 30;

            filaEncabezados.eachCell((celda) => {
                celda.font = {
                    name: 'Aptos',
                    bold: true,
                    size: 11,
                    color: { argb: 'FFFFFFFF' }
                };

                celda.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF2563EB' }
                };

                celda.alignment = {
                    vertical: 'middle',
                    horizontal: 'left',
                    indent: 1
                };
            });

            // Agregar operaciones filtradas.
            ventasFiltradas.forEach((venta, indice) => {

                const cliente =
                    `${venta.nombres_cliente || ''} ` +
                    `${venta.apellidos_cliente || ''}`;

                const vehiculo =
                    `${venta.marca || ''} ` +
                    `${venta.modelo || ''} ` +
                    `(${venta.anio || ''})`;

                const fila = hoja.addRow([
                    Number(venta.id_venta),
                    Number(venta.id_cotizacion),
                    mostrarFecha(venta.fecha_venta),
                    cliente.trim(),
                    vehiculo.trim(),
                    venta.nombre_vendedor || '',
                    Number(venta.monto_total || 0)
                ]);

                fila.height = 26;

                fila.eachCell({ includeEmpty: true }, (celda) => {

                    celda.font = {
                        name: 'Aptos',
                        size: 11,
                        color: { argb: 'FF1E293B' }
                    };

                    celda.alignment = {
                        vertical: 'middle',
                        horizontal: 'left',
                        indent: 1
                    };

                    if (indice % 2 !== 0) {
                        celda.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'FFF1F5F9' }
                        };
                    }

                    celda.border = {
                        bottom: {
                            style: 'hair',
                            color: { argb: 'FFE2E8F0' }
                        }
                    };
                });

                // Importe numérico, no texto.
                fila.getCell(7).numFmt = '"Q" #,##0.00';
                fila.getCell(7).alignment = {
                    horizontal: 'right',
                    vertical: 'middle'
                };
            });

            // Fila de total.
            const filaTotal = hoja.addRow([
                '',
                '',
                '',
                '',
                '',
                'TOTAL VENDIDO',
                montoTotal
            ]);

            filaTotal.height = 32;

            filaTotal.eachCell(
                { includeEmpty: true },
                (celda) => {
                    celda.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFDBEAFE' }
                    };

                    celda.font = {
                        name: 'Aptos',
                        size: 11,
                        bold: true,
                        color: { argb: 'FF1E40AF' }
                    };

                    celda.alignment = {
                        vertical: 'middle',
                        indent: 1
                    };
                }
            );

            filaTotal.getCell(7).numFmt = '"Q" #,##0.00';
            filaTotal.getCell(7).alignment = {
                horizontal: 'right',
                vertical: 'middle'
            };

            // Activar filtros en el encabezado.
            hoja.autoFilter = {
                from: 'A4',
                to: `G${4 + ventasFiltradas.length}`
            };

            // Generar el archivo de Excel.
            const buffer = await libro.xlsx.writeBuffer();

            const archivo = new Blob(
                [buffer],
                {
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }
            );

            const url = URL.createObjectURL(archivo);

            const enlace = document.createElement('a');

            enlace.href = url;
            enlace.download = 'Reporte_Ventas_AutoVentas_GT.xlsx';

            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);

        } catch (err) {
            console.error('Error al exportar Excel:', err);

            setErrorExportacion(
                'No se pudo generar el archivo Excel. Intenta nuevamente.'
            );

        } finally {
            setExportando(false);
        }
    };

    // ==========================================
    // LIMPIAR FILTROS
    // ==========================================

    const limpiarFiltros = () => {
        setDesde('');
        setHasta('');
        setVendedor('');
        setBusqueda('');
    };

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
                        <h1>Reportes de Ventas</h1>

                        <p>
                            Consulta las operaciones comerciales,
                            analiza los importes y exporta reportes
                            de ventas de AutoVentas GT.
                        </p>
                    </div>

                    {/* INDICADORES */}

                    <div className="cotizaciones-resumen">

                        <div className="tarjeta-resumen">
                            <ShoppingCart />
                            <div>
                                <span>Ventas del reporte</span>
                                <h2>{ventasFiltradas.length}</h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <BadgeDollarSign />
                            <div>
                                <span>Total vendido</span>
                                <h2>{moneda(montoTotal)}</h2>
                            </div>
                        </div>

                        <div className="tarjeta-resumen">
                            <BarChart3 />
                            <div>
                                <span>Promedio por venta</span>
                                <h2>{moneda(promedioVenta)}</h2>
                            </div>
                        </div>

                    </div>

                    {/* FILTROS */}

                    <div className="clientes-formulario">

                        <h2>Filtros del reporte</h2>

                        <form onSubmit={(e) => e.preventDefault()}>

                            <div className="formulario-grid">

                                <div className="campo">
                                    <label>Fecha desde</label>

                                    <input
                                        type="date"
                                        value={desde}
                                        onChange={(e) =>
                                            setDesde(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="campo">
                                    <label>Fecha hasta</label>

                                    <input
                                        type="date"
                                        value={hasta}
                                        onChange={(e) =>
                                            setHasta(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="campo campo-completo">
                                    <label>Vendedor</label>

                                    <select
                                        value={vendedor}
                                        onChange={(e) =>
                                            setVendedor(e.target.value)
                                        }
                                    >
                                        <option value="">
                                            Todos los vendedores
                                        </option>

                                        {vendedores.map((nombre) => (
                                            <option
                                                key={nombre}
                                                value={nombre}
                                            >
                                                {nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </div>

                            {fechasInvalidas && (
                                <p className="reporte-validacion">
                                    La fecha inicial no puede ser
                                    posterior a la fecha final.
                                </p>
                            )}

                            {errorExportacion && (
                                <p className="reporte-validacion">
                                    {errorExportacion}
                                </p>
                            )}

                            <div className="acciones-formulario">

                                <button
                                    type="button"
                                    className="boton-actualizar"
                                    onClick={limpiarFiltros}
                                >
                                    <RefreshCw size={17} />
                                    Limpiar filtros
                                </button>

                                <button
                                    type="button"
                                    className="boton-guardar"
                                    onClick={exportarExcel}
                                    disabled={
                                        cargando ||
                                        exportando ||
                                        Boolean(error) ||
                                        fechasInvalidas ||
                                        ventasFiltradas.length === 0
                                    }
                                >
                                    <FileDown size={18} />

                                    {exportando
                                        ? 'Generando Excel...'
                                        : 'Exportar Excel'}
                                </button>

                            </div>

                        </form>
                    </div>

                    {/* DETALLE DE VENTAS */}

                    <div className="clientes-listado">

                        <h2>Detalle de ventas</h2>

                        <div className="buscador-clientes">
                            <Search size={20} />

                            <input
                                type="text"
                                placeholder="Buscar por cliente, vehículo, ID o vendedor..."
                                value={busqueda}
                                onChange={(e) =>
                                    setBusqueda(e.target.value)
                                }
                            />
                        </div>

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
                                        <th>Fecha</th>
                                        <th>Cliente</th>
                                        <th>Vehículo</th>
                                        <th>Vendedor</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {!error && ventasFiltradas.map((venta) => (
                                        <tr key={venta.id_venta}>

                                            <td>{venta.id_venta}</td>
                                            <td>#{venta.id_cotizacion}</td>

                                            <td>
                                                {mostrarFecha(
                                                    venta.fecha_venta
                                                )}
                                            </td>

                                            <td>
                                                {venta.nombres_cliente}{' '}
                                                {venta.apellidos_cliente}
                                            </td>

                                            <td>
                                                {venta.marca} {venta.modelo}
                                                {' '}({venta.anio})
                                            </td>

                                            <td>
                                                {venta.nombre_vendedor}
                                            </td>

                                            <td>
                                                <strong>
                                                    {moneda(
                                                        venta.monto_total
                                                    )}
                                                </strong>
                                            </td>

                                        </tr>
                                    ))}

                                    {(
                                        cargando ||
                                        error ||
                                        ventasFiltradas.length === 0
                                    ) && (
                                        <tr>
                                            <td colSpan="7">
                                                {cargando
                                                    ? 'Cargando reporte...'
                                                    : error
                                                        ? 'No se pudieron cargar los datos.'
                                                        : 'No hay ventas que coincidan con los filtros.'}
                                            </td>
                                        </tr>
                                    )}

                                </tbody>
                            </table>
                        </div>

                        <button
                            type="button"
                            className="boton-actualizar"
                            onClick={cargarVentas}
                            disabled={cargando}
                        >
                            <RefreshCw size={17} />
                            Actualizar reporte
                        </button>

                    </div>

                </div>
            </main>
        </div>
    );
}

export default Reportes;
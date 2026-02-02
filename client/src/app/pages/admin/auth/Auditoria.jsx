import { useEffect, useState } from 'react';
import { getAuditoria } from '../../../api/route';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
    FileText,
    Filter,
    Calendar,
    User,
    RefreshCw,
    Download,
    Clock,
    Database,
    Key,
    Activity,
    Search
} from 'lucide-react';

const Auditoria = () => {
    const [logs, setLogs] = useState([]);
    const [accion, setAccion] = useState('');
    const [tabla, setTabla] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [loading, setLoading] = useState(false);
    const [tablasUnicas, setTablasUnicas] = useState([]);
    const [showDetalle, setShowDetalle] = useState(false);
    const [detalleLog, setDetalleLog] = useState(null);

    useEffect(() => {
        cargar();
    }, []);

    useEffect(() => {
        // Extraer tablas únicas de los logs
        const tablas = [...new Set(logs.map(log => log.tabla_afectada))].filter(Boolean);
        setTablasUnicas(tablas);
    }, [logs]);

    const cargar = async () => {
        setLoading(true);
        try {
            const data = await getAuditoria();
            setLogs(data);
        } catch (error) {
            console.error('Error al cargar auditoría:', error);
            alert('Error al cargar auditoría')
        } finally {
            setLoading(false);
        }
    };

    const abrirDetalle = (log) => {
        setDetalleLog(log);
        setShowDetalle(true);
    };

    const cerrarDetalle = () => {
        setDetalleLog(null);
        setShowDetalle(false);
    };

    const filtrarLogs = () => {
        let filtrados = logs;

        if (accion) {
            filtrados = filtrados.filter(log => log.accion === accion);
        }

        if (tabla) {
            filtrados = filtrados.filter(log => log.tabla_afectada === tabla);
        }

        if (fechaInicio) {
            const inicio = new Date(fechaInicio + "T00:00:00");
            filtrados = filtrados.filter(log =>
                new Date(log.fecha_hora) >= inicio
            );
        }

        if (fechaFin) {
            const fin = new Date(fechaFin + "T23:59:59.999");
            filtrados = filtrados.filter(log =>
                new Date(log.fecha_hora) <= fin
            );
        }

        if (busqueda) {
            const termino = busqueda.toLowerCase();
            filtrados = filtrados.filter(log =>
                log.usuario_nombre?.toLowerCase().includes(termino) ||
                log.tabla_afectada?.toLowerCase().includes(termino) ||
                log.id_registro_afectado?.toString().includes(termino) ||
                log.accion?.toLowerCase().includes(termino) ||
                log.detalles?.toLowerCase().includes(termino)
            );
        }

        return filtrados;
    };

    const logsFiltrados = filtrarLogs();

    const getColorAccion = (accion) => {
        switch (accion) {
            case 'CREATE': return 'bg-green-100 text-green-800 border-green-200';
            case 'UPDATE': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'ANULAR': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getIconoAccion = (accion) => {
        switch (accion) {
            case 'CREATE': return '➕';
            case 'UPDATE': return '✏️';
            case 'ANULAR': return '🚫';
            default: return '📝';
        }
    };

    const exportarPDF = () => {
        if (!logsFiltrados.length) return;

        const doc = new jsPDF('l', 'mm', 'a4'); // horizontal

        doc.setFontSize(16);
        doc.text('REPORTE DE AUDITORÍA', 14, 15);

        doc.setFontSize(10);
        doc.text(
            `Generado el: ${new Date().toLocaleString('es-PY')}`,
            14,
            22
        );

        const tableBody = logsFiltrados.map(log => ([
            new Date(log.fecha_hora).toLocaleString('es-PY'),
            log.usuario_nombre || log.uid || 'Sistema',
            log.accion,
            log.tabla_afectada,
            log.id_registro_afectado,
            JSON.stringify(log.valores_anteriores ?? {}),
            JSON.stringify(log.valores_nuevos ?? {})
        ]));

        autoTable(doc, {
            startY: 28,
            head: [[
                'Fecha',
                'Usuario',
                'Acción',
                'Tabla',
                'ID',
                'IP',
                'Valores Anteriores',
                'Valores Nuevos'
            ]],
            body: tableBody,

            theme: 'grid', // 🔥 BORDES DE TABLA

            styles: {
                fontSize: 8,
                cellPadding: 3,
                overflow: 'linebreak',
                valign: 'top'
            },

            headStyles: {
                fillColor: [41, 128, 185],
                textColor: 255,
                halign: 'center'
            },

            columnStyles: {
                0: { cellWidth: 32 }, // fecha
                1: { cellWidth: 30 }, // usuario
                2: { cellWidth: 25 }, // acción
                3: { cellWidth: 25 }, // tabla
                4: { cellWidth: 18 }, // id
                5: { cellWidth: 22 }, // ip
                6: { cellWidth: 55 }, // antes
                7: { cellWidth: 55 }  // después
            },

            didDrawPage: () => {
                doc.setFontSize(9);
                doc.text(
                    `Página ${doc.internal.getNumberOfPages()}`,
                    doc.internal.pageSize.width - 30,
                    doc.internal.pageSize.height - 10
                );
            }
        });

        doc.save(`auditoria_${Date.now()}.pdf`);
    };

    const exportarCSV = () => {
        if (!logsFiltrados.length) return;

        const formatFecha = (fecha) =>
            fecha
                ? new Date(fecha).toLocaleString('es-PY', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                })
                : '';

        const escapeCSV = (value) =>
            `"${String(value ?? '')
                .replace(/"/g, '""')
            }"`;

        const formatJSON = (obj) =>
            obj ? JSON.stringify(obj) : '';

        const headers = [
            'Fecha',
            'Usuario',
            'Acción',
            'Tabla',
            'ID Registro',
            'IP',
            'Valores Anteriores',
            'Valores Nuevos'
        ];

        const rows = logsFiltrados.map(log => [
            escapeCSV(formatFecha(log.fecha_hora)),
            escapeCSV(log.usuario_nombre || log.uid || 'Sistema'),
            escapeCSV(log.accion),
            escapeCSV(log.tabla_afectada),
            escapeCSV(log.id_registro_afectado),
            escapeCSV(log.ip || 'N/A'),
            escapeCSV(formatJSON(log.valores_anteriores)),
            escapeCSV(formatJSON(log.valores_nuevos))
        ].join(','));

        // 🔥 BOM UTF-8 para Excel (tildes OK)
        const csvContent =
            '\uFEFF' +
            [headers.join(','), ...rows].join('\n');

        const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `auditoria_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
            <div className="max-w-7xl mx-auto p-4">
                {/* Header */}
                <div className="mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-5 border border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-800 mb-2">Auditoría del Sistema</h1>
                            <p className="text-slate-600 mt-1">Registro de todas las actividades realizadas</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={cargar}
                                disabled={loading}
                                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition-colors flex items-center gap-2 disabled:opacity-50"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                {loading ? 'Actualizando...' : 'Actualizar'}
                            </button>

                            <button
                                onClick={exportarCSV}
                                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg font-medium hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center gap-2 shadow-md"
                            >
                                <Download className="w-4 h-4" />
                                Exportar CSV
                            </button>
                            <button
                                onClick={exportarPDF}
                                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg font-medium hover:from-purple-600 hover:to-purple-700 transition-all flex items-center gap-2 shadow-md"
                            >
                                <Download className="w-4 h-4" />
                                Exportar PDF
                            </button>
                        </div>
                    </div>
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 font-medium">Total Registros</p>
                                    <p className="text-2xl font-bold text-slate-800 mt-1">{logs.length}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                    <Database className="w-5 h-5 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 font-medium">Creaciones</p>
                                    <p className="text-2xl font-bold text-slate-800 mt-1">
                                        {logs.filter(l => l.accion === 'CREATE').length}
                                    </p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                                    <span className="text-xl">➕</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 border border-yellow-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 font-medium">Actualizaciones</p>
                                    <p className="text-2xl font-bold text-slate-800 mt-1">
                                        {logs.filter(l => l.accion === 'UPDATE').length}
                                    </p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                                    <span className="text-xl">✏️</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 font-medium">Eliminaciones</p>
                                    <p className="text-2xl font-bold text-slate-800 mt-1">
                                        {logs.filter(l => l.accion === 'DELETE' || l.accion === 'ANULAR').length}
                                    </p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                                    <span className="text-xl">🗑️</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filtros */}
                    <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <Filter className="w-5 h-5 text-slate-500" />
                            <h3 className="font-medium text-slate-700">Filtros Avanzados</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                            {/* Búsqueda general */}
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1 truncate">
                                    <Search className="w-4 h-4 inline mr-1" />
                                    Búsqueda
                                </label>
                                <input
                                    type="text"
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                                    placeholder="Buscar en registros..."
                                />
                            </div>

                            {/* Filtro por acción */}
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1 truncate">
                                    <Activity className="w-4 h-4 inline mr-1" />
                                    Acción
                                </label>
                                <select
                                    value={accion}
                                    onChange={(e) => setAccion(e.target.value)}
                                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm bg-white"
                                >
                                    <option value="">Todas las acciones</option>
                                    <option value="CREATE">Crear</option>
                                    <option value="UPDATE">Actualizar</option>
                                    <option value="ANULAR">Anular</option>
                                </select>
                            </div>

                            {/* Filtro por tabla */}
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1 truncate">
                                    <Database className="w-4 h-4 inline mr-1" />
                                    Tabla
                                </label>
                                <select
                                    value={tabla}
                                    onChange={(e) => setTabla(e.target.value)}
                                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm bg-white"
                                >
                                    <option value="">Todas las tablas</option>
                                    {tablasUnicas.map(tabla => (
                                        <option key={tabla} value={tabla}>{tabla}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Filtro por fecha */}
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1 truncate">
                                    <Calendar className="w-4 h-4 inline mr-1" />
                                    Rango de fechas
                                </label>
                                <div className="flex gap-1.5">
                                    <input
                                        type="date"
                                        value={fechaInicio}
                                        onChange={(e) => setFechaInicio(e.target.value)}
                                        className="flex-1 px-2 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                                    />
                                    <input
                                        type="date"
                                        value={fechaFin}
                                        onChange={(e) => setFechaFin(e.target.value)}
                                        className="flex-1 px-2 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contador de resultados */}
                        <div className="mt-4 pt-4 border-t border-slate-200">
                            <p className="text-sm text-slate-600">
                                Mostrando <span className="font-bold">{logsFiltrados.length}</span> de{' '}
                                <span className="font-bold">{logs.length}</span> registros
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tabla de resultados */}
                <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                            <p className="mt-4 text-slate-600">Cargando registros de auditoría...</p>
                        </div>
                    ) : logsFiltrados.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                                <FileText className="w-10 h-10 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-700 mb-2">
                                {logs.length === 0 ? 'No hay registros de auditoría' : 'No se encontraron resultados'}
                            </h3>
                            <p className="text-slate-500">
                                {logs.length === 0
                                    ? 'Aún no se han registrado actividades en el sistema.'
                                    : 'Intenta ajustar los filtros de búsqueda.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Fecha y Hora</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Usuario</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Acción</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Tabla</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">ID Registro</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Ver Detalles</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {logsFiltrados.map(log => (
                                        <tr key={log.aid} className="hover:bg-slate-50 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                                    <div>
                                                        <div className="text-sm font-medium text-slate-800">
                                                            {new Date(log.fecha_hora).toLocaleDateString('es-ES', {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                year: 'numeric'
                                                            })}
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {new Date(log.fecha_hora).toLocaleTimeString('es-ES', {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                        <User className="w-4 h-4 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-slate-800">
                                                            {log.nombre || log.uid || 'Desconocido'}
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            ID: {log.uid || 'N/A'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg">{getIconoAccion(log.accion)}</span>
                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getColorAccion(log.accion)}`}>
                                                        {log.accion}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <Database className="w-4 h-4 text-slate-400" />
                                                    <span className="text-sm font-medium text-slate-800">
                                                        {log.tabla_afectada}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <Key className="w-4 h-4 text-slate-400" />
                                                    <span className="text-sm font-medium text-slate-800 font-mono">
                                                        {log.id_registro_afectado}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => abrirDetalle(log)}
                                                    className="text-blue-600 hover:underline text-sm"
                                                >
                                                    Ver detalle
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {/* Modal de detalle */}
                            {showDetalle && detalleLog && (
                                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                                    <div className="bg-white rounded-xl p-6 max-w-[90vw] max-h-[90vh] overflow-auto shadow-lg relative">
                                        <button
                                            onClick={cerrarDetalle}
                                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 font-bold text-xl"
                                        >
                                            ×
                                        </button>
                                        <h2 className="text-lg font-bold mb-4">Detalle de auditoría</h2>
                                        <p><strong>Acción:</strong> {detalleLog.accion}</p>
                                        <p><strong>Tabla:</strong> {detalleLog.tabla_afectada}</p>
                                        <p><strong>ID:</strong> {detalleLog.id_registro_afectado}</p>

                                        <div className="mt-4">
                                            <h3 className="font-semibold mb-1">Antes:</h3>
                                            <pre className="bg-slate-100 p-3 rounded text-sm overflow-auto">
                                                {JSON.stringify(detalleLog.valores_anteriores || {}, null, 2)}
                                            </pre>
                                        </div>

                                        <div className="mt-4">
                                            <h3 className="font-semibold mb-1">Después:</h3>
                                            <pre className="bg-slate-100 p-3 rounded text-sm overflow-auto">
                                                {JSON.stringify(detalleLog.valores_nuevos || {}, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Paginación y resumen */}
                    {logsFiltrados.length > 0 && (
                        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                            <p className="text-sm text-slate-600">
                                Mostrando <span className="font-medium">{logsFiltrados.length}</span> registros
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={exportarCSV}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                                >
                                    <Download className="w-4 h-4" />
                                    Exportar resultados
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Auditoria;
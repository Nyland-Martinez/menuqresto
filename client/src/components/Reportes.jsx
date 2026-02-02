import { useEffect, useState } from 'react';
import {
    BarChart3,
    Package,
    ShoppingCart,
    AlertTriangle,
    FileText,
    Download,
    Loader2,
    RefreshCw,
    Users,
    AlertCircle,
    Shield
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { userLogout, clearUser } from "../lib/features/users/userSlice.jsx";
import { useAppSelector, useAppDispatch } from "../lib/hooks.jsx";
import { logout } from "../app/api/route";

const API_URL = "http://localhost:3000/api";

const Reports = () => {
    const [tab, setTab] = useState('ventas');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [unauthorized, setUnauthorized] = useState(false);

    // Obtener rol del usuario
    const roleRaw = useAppSelector(state => state.user?.role ?? null);
    const role = roleRaw !== null ? Number(roleRaw) : null;
    const isAdmin = role === 1;
    const isUser = role === 2;

    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [filters, setFilters] = useState({
        fechaInicio: '',
        fechaFin: '',
        producto: '',
        usuario: '',
    });

    // Definir permisos por rol
    const tabsByRole = {
        // Rol 1 (Admin): Todas las pestañas
        1: [
            { id: 'ventas', label: 'Ventas', icon: BarChart3, color: 'bg-blue-500', allowed: true },
            { id: 'productos', label: 'Productos', icon: Package, color: 'bg-emerald-500', allowed: true },
            { id: 'compras', label: 'Compras', icon: ShoppingCart, color: 'bg-amber-500', allowed: true },
            { id: 'stock', label: 'Stock', icon: AlertTriangle, color: 'bg-rose-500', allowed: true },
            { id: 'clientes', label: 'Clientes Frecuentes', icon: Users, color: 'bg-teal-500', allowed: true }
        ],
        // Rol 2 (Usuario): Solo algunas pestañas
        2: [
            { id: 'ventas', label: 'Ventas', icon: BarChart3, color: 'bg-blue-500', allowed: true },
            { id: 'productos', label: 'Productos', icon: Package, color: 'bg-emerald-500', allowed: true },
            { id: 'stock', label: 'Stock', icon: AlertTriangle, color: 'bg-rose-500', allowed: false },
            { id: 'clientes', label: 'Clientes Frecuentes', icon: Users, color: 'bg-teal-500', allowed: true }
        ]
    };

    // Obtener tabs según el rol
    const getAvailableTabs = () => {
        if (role === 1) return tabsByRole[1];
        if (role === 2) return tabsByRole[2];
        return [];
    };

    const tabs = getAvailableTabs();

    // Verificar si el usuario tiene acceso a la pestaña actual
    const canAccessTab = () => {
        if (!role) return false;
        const currentTab = tabs.find(t => t.id === tab);
        return currentTab?.allowed || false;
    };

    useEffect(() => {
        // Si no tiene acceso a la pestaña actual, redirigir a la primera permitida
        if (tabs.length > 0 && !canAccessTab()) {
            const firstAllowedTab = tabs.find(t => t.allowed);
            if (firstAllowedTab) {
                setTab(firstAllowedTab.id);
            }
        } else {
            cargarReporte();
        }
    }, [tab, role]);

    const cargarReporte = async () => {
        // Verificar permisos antes de cargar
        if (!canAccessTab()) {
            setError('No tienes permisos para ver este reporte');
            setData([]);
            return;
        }

        setLoading(true);
        setError(null);
        setUnauthorized(false);

        try {
            let endpoint = '';
            switch (tab) {
                case 'ventas':
                    endpoint = `${API_URL}/reports/sales`;
                    break;
                case 'productos':
                    endpoint = `${API_URL}/reports/products`;
                    break;
                case 'compras':
                    endpoint = `${API_URL}/reports/purchases`;
                    break;
                case 'stock':
                    endpoint = `${API_URL}/reports/stock`;
                    break;
                case 'clientes':
                    endpoint = `${API_URL}/reports/top-customers`;
                    break;
                default:
                    endpoint = '';
            }

            if (!endpoint) {
                setData([]);
                return;
            }

            const response = await fetch(endpoint, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    setUnauthorized(true);
                    throw new Error('No autorizado. Por favor inicia sesión.');
                }
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            setData(result);

        } catch (err) {
            console.error('Error cargando reporte', err);
            setError(err.message);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    const getFechaRow = (row) => {
        return (
            row.fecha_pedido ||
            row.fecha_compra ||
            row.fecha_hora ||
            row.created_at ||
            null
        );
    };

    const filteredData = data.filter(row => {
        const fechaRow = getFechaRow(row);
        if (fechaRow) {
            const fechaRegistro = new Date(fechaRow);
            if (filters.fechaInicio && fechaRegistro < new Date(filters.fechaInicio + 'T00:00:00')) return false;
            if (filters.fechaFin && fechaRegistro > new Date(filters.fechaFin + 'T23:59:59')) return false;
        }

        // Filtro de producto o descripción según pestaña
        if (filters.producto) {
            let valor = '';
            if (tab === 'productos') valor = row.nombre ?? '';
            else if (tab === 'stock') valor = row.descripcion ?? '';

            if (!valor.toString().toLowerCase().includes(filters.producto.toLowerCase())) return false;
        }

        // Filtro de usuario o cliente según pestaña
        if (filters.usuario) {
            let valor = '';
            if (tab === 'clientes') valor = row.nombre ?? '';

            if (!valor.toString().toLowerCase().includes(filters.usuario.toLowerCase())) return false;
        }

        return true;
    });



    const exportarCSV = () => {
        if (!filteredData.length) return;

        const formatFechaCSV = (fecha) => {
            if (!fecha) return '';
            const d = new Date(fecha);
            if (isNaN(d)) return fecha;

            return d.toLocaleDateString('es-PY', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        };

        const headers = Object.keys(filteredData[0]).join(';');

        const rows = filteredData.map(row =>
            Object.values(row)
                .map(val => {
                    let value = val;

                    // Detectar fechas ISO
                    if (typeof val === 'string' && val.match(/^\d{4}-\d{2}-\d{2}/)) {
                        value = formatFechaCSV(val);
                    }

                    return `"${String(value).replace(/"/g, '""')}"`;
                })
                .join(',')
        );

        // 🔥 BOM UTF-8 para Excel
        const csvContent = '\uFEFF' + [headers, ...rows].join('\n');

        const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `reporte_${tab}_${Date.now()}.csv`;
        link.click();
    };

    const exportarPDF = () => {
        if (!filteredData.length) return;

        const doc = new jsPDF();

        doc.setFontSize(14);
        doc.text(`Reporte: ${tabs.find(t => t.id === tab)?.label}`, 14, 15);
        doc.setFontSize(10);
        doc.text(`Fecha: ${new Date().toLocaleString()}`, 14, 22);

        const columns = Object.keys(filteredData[0]).map(key => ({
            header: formatHeader(key),
            dataKey: key
        }));

        const dataPDF = filteredData.map(row => {
            const newRow = { ...row };

            Object.keys(newRow).forEach(key => {
                if (
                    key.includes('fecha_hora') ||
                    key.includes('fecha_pedido') ||
                    key.includes('fecha_compra') ||
                    key.includes('ultima_compra') 
                ) {
                    newRow[key] = formatFecha(newRow[key]);
                }
            });

            return newRow;
        });

        autoTable(doc, {
            startY: 28,
            columns,
            body: dataPDF,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [41, 128, 185] }
        });

        doc.save(`reporte_${tab}_${Date.now()}.pdf`);
    };

    const formatHeader = (text) => {
        return text
            .replace(/_/g, ' ')
            .replace(/\b\w/g, char => char.toUpperCase());
    };

    const formatFecha = (fecha) => {
        if (!fecha) return '';
        return new Date(fecha).toLocaleDateString('es-PY', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Función para manejar reintento
    const handleRetry = () => {
        cargarReporte();
    };

    const handleLogoutClick = async () => {
        try {
            await logout();
            dispatch(userLogout());
            dispatch(clearUser());
            navigate("/login");
        } catch (err) {
            if (err.response) {
                console.log("Error del backend:", err.response.data);
                alert(err.response.data.msg);
            } else {
                // Error de red o de cliente
                console.log("Error:", err.message);
                alert("Error al conectar con el servidor");
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="max-w-7xl mx-auto p-4 md:p-6">
                {/* Header Premium */}
                <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border border-amber-200">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                                Reportes del Sistema
                            </h1>
                            <div className="flex items-center gap-3">
                                <p className="text-slate-600 text-sm">
                                    Visualiza y analiza la información de tu negocio
                                </p>
                                {role && (
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${role === 1 ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                                        {role === 1 ? 'Administrador' : 'Cajero'}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={exportarCSV}
                                disabled={!filteredData.length}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                Exportar CSV
                            </button>
                            <button
                                onClick={exportarPDF}
                                disabled={!filteredData.length}
                                className="bg-purple-500 hover:bg-purple-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabs Premium */}
                <div className="mb-8">
                    <div className="flex flex-wrap gap-2 p-1 bg-white/50 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-inner">
                        {tabs.map(t => {
                            const Icon = t.icon;
                            const isActive = tab === t.id;
                            const isAllowed = t.allowed;

                            return (
                                <button
                                    key={t.id}
                                    onClick={() => isAllowed && setTab(t.id)}
                                    disabled={loading || !isAllowed}
                                    title={!isAllowed ? 'Acceso restringido' : ''}
                                    className={`
                group relative flex-1 min-w-[140px] flex items-center justify-center gap-3 px-4 py-3 rounded-xl
                transition-all duration-300 ease-out
                ${isActive
                                            ? `${t.color} text-white shadow-lg transform scale-[1.02]`
                                            : isAllowed
                                                ? 'bg-white/80 text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-md border border-slate-200'
                                                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                        }
                ${loading ? 'opacity-50 cursor-wait' : ''}
              `}
                                >
                                    {/* Efecto de fondo para activo */}
                                    {isActive && (
                                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/20 to-transparent"></div>
                                    )}

                                    <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'text-white' : isAllowed ? 'text-slate-600 group-hover:text-slate-800' : 'text-slate-400'}`} />
                                    <span className="font-medium text-sm relative z-10">{t.label}</span>

                                    {/* Badge de restricción */}
                                    {!isAllowed && (
                                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-md">
                                            <span className="text-white text-xs font-bold">!</span>
                                        </div>
                                    )}

                                    {/* Tooltip para no permitido */}
                                    {!isAllowed && (
                                        <div className="absolute top-full mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                                            <div className="bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap">
                                                Solo administradores
                                                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-red-500 rotate-45"></div>
                                            </div>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content Card Premium */}
                <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden backdrop-blur-sm">
                    {/* Tab Header con efecto glass */}
                    <div className={`${tabs.find(t => t.id === tab)?.color} px-6 py-5 relative overflow-hidden`}>
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
                        <div className="relative flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                    {(() => {
                                        const Icon = tabs.find(t => t.id === tab)?.icon;
                                        return <Icon className="w-6 h-6 text-white" />;
                                    })()}
                                </div>
                                <div>
                                    <h2 className="text-xl md:text-2xl font-bold text-white">
                                        {tabs.find(t => t.id === tab)?.label}
                                    </h2>
                                    <p className="text-white/90 text-sm mt-1">
                                        {filteredData.length} registros encontrados
                                    </p>
                                </div>
                            </div>

                            {!loading && !error && data.length > 0 && (
                                <button
                                    onClick={handleRetry}
                                    className="group flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg text-white hover:bg-white/30 transition-all"
                                >
                                    <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                                    <span className="text-sm font-medium">Actualizar</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                        {/* Mensaje de acceso denegado */}
                        {!canAccessTab() && (
                            <div className="text-center py-12 px-4">
                                <div className="w-20 h-20 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                                    <Shield className="w-10 h-10 text-red-500" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-3">
                                    Acceso Restringido
                                </h3>
                                <p className="text-slate-600 mb-8 max-w-md mx-auto text-lg">
                                    Tu cuenta no tiene permisos para ver este reporte.
                                    <br />
                                    Contacta al administrador para solicitar acceso.
                                </p>
                                <button
                                    onClick={() => {
                                        const firstAllowedTab = tabs.find(t => t.allowed);
                                        if (firstAllowedTab) setTab(firstAllowedTab.id);
                                    }}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                                >
                                    Ver Reportes Disponibles
                                </button>
                            </div>
                        )}

                        {/* Estado de Error */}
                        {error && canAccessTab() && (
                            <div className="text-center py-12 px-4">
                                <div className="w-20 h-20 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                                    <AlertCircle className="w-10 h-10 text-red-500" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-3">
                                    {unauthorized ? 'Sesión Expirada' : 'Error del Sistema'}
                                </h3>
                                <p className="text-slate-600 mb-8 max-w-md mx-auto text-lg">
                                    {error}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    {unauthorized ? (
                                        <button
                                            onClick={handleLogoutClick}
                                            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all"
                                        >
                                            Iniciar Sesión
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                onClick={handleRetry}
                                                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all"
                                            >
                                                Reintentar
                                            </button>
                                            <button
                                                onClick={() => setError(null)}
                                                className="px-8 py-3 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700 rounded-xl font-semibold hover:from-slate-200 hover:to-slate-300 transition-all"
                                            >
                                                Cancelar
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Estado de Carga */}
                        {loading && canAccessTab() && (
                            <div className="flex flex-col items-center justify-center py-16 px-4">
                                <div className="relative">
                                    <div className="w-20 h-20 border-4 border-slate-200 rounded-full"></div>
                                    <div className="absolute top-0 left-0 w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                                <div className="mt-8 text-center">
                                    <h4 className="text-xl font-semibold text-slate-800 mb-2">
                                        Cargando Reporte
                                    </h4>
                                    <p className="text-slate-600 mb-4">
                                        Procesando datos y generando análisis...
                                    </p>
                                    <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 animate-pulse"></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Estado Sin Datos */}
                        {!loading && !error && data.length === 0 && !unauthorized && canAccessTab() && (
                            <div className="text-center py-16 px-4">
                                <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg">
                                    <FileText className="w-12 h-12 text-slate-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-3">
                                    No Hay Datos Disponibles
                                </h3>
                                <p className="text-slate-600 mb-8 max-w-md mx-auto text-lg">
                                    No se encontraron registros para el periodo seleccionado.
                                    <br />
                                    Intenta cambiar los filtros o verifica la información.
                                </p>
                                <button
                                    onClick={handleRetry}
                                    className="px-8 py-3 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700 rounded-xl font-semibold hover:from-slate-200 hover:to-slate-300 transition-all shadow-md"
                                >
                                    Actualizar Datos
                                </button>
                            </div>
                        )}

                        {/* Filtros Modernos */}
                        {!loading && !error && data.length > 0 && canAccessTab() && (
                            <div className="mb-8">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-slate-800">Filtros Avanzados</h3>
                                    <button
                                        onClick={() => setFilters({ fechaInicio: '', fechaFin: '', producto: '', usuario: '' })}
                                        className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                                    >
                                        <span>Limpiar filtros</span>
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {(tab === 'ventas' || tab === 'compras' || tab === 'productos') && (
                                        <>
                                            <div className="relative">
                                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha Inicio</label>
                                                <input
                                                    type="date"
                                                    value={filters.fechaInicio}
                                                    onChange={e => setFilters({ ...filters, fechaInicio: e.target.value })}
                                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                />
                                            </div>
                                            <div className="relative">
                                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha Fin</label>
                                                <input
                                                    type="date"
                                                    value={filters.fechaFin}
                                                    onChange={e => setFilters({ ...filters, fechaFin: e.target.value })}
                                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                                />
                                            </div>
                                        </>
                                    )}

                                    {(tab === 'productos' || tab === 'stock') && (
                                        <div className="relative">
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Buscar Producto</label>
                                            <input
                                                type="text"
                                                placeholder="Nombre del producto..."
                                                value={filters.producto}
                                                onChange={e => setFilters({ ...filters, producto: e.target.value })}
                                                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    )}
                                    {(tab === 'clientes') && (
                                        <div className="relative">
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Buscar Cliente</label>
                                            <input
                                                type="text"
                                                placeholder="Nombre del cliente..."
                                                value={filters.usuario}
                                                onChange={e => setFilters({ ...filters, usuario: e.target.value })}
                                                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Tabla Premium */}
                        {!loading && !error && filteredData.length > 0 && canAccessTab() && (
                            <>
                                <div className="overflow-hidden rounded-xl border border-slate-200 shadow-lg">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-slate-200">
                                            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                                                <tr>
                                                    {Object.keys(filteredData[0]).map(col => (
                                                        <th
                                                            key={col}
                                                            className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider border-r border-slate-200 last:border-r-0"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span>{formatHeader(col)}</span>
                                                                {col.includes('fecha') && (
                                                                    <span className="text-slate-400">📅</span>
                                                                )}
                                                            </div>
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 bg-white">
                                                {filteredData.map((row, i) => (
                                                    <tr
                                                        key={i}
                                                        className={`
                                                            group transition-all duration-200
                                                            hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-blue-50
                                                            ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                                                            `}
                                                    >
                                                        {Object.values(row).map((val, j) => {
                                                            const isDate = typeof val === 'string' && val.match(/^\d{4}-\d{2}-\d{2}/);
                                                            const isNumber = !isNaN(val) && val !== '';
                                                            const isCurrency = isNumber && tab !== 'stock' && (val.toString().includes('.') || Number(val) > 1000);

                                                            return (
                                                                <td
                                                                    key={j}
                                                                    className="px-6 py-4 text-sm border-r border-slate-100 last:border-r-0 group-hover:border-blue-100"
                                                                >
                                                                    <div className={`
                                                                            ${isDate ? 'text-slate-600' : ''}
                                                                            ${isNumber ? 'font-medium' : ''}
                                                                            ${isCurrency ? 'text-emerald-600' : ''}
                                                                        `}>
                                                                        {isDate ? formatFecha(val) : String(val)}
                                                                        {isCurrency && (
                                                                            <span className="text-xs text-slate-400 ml-1">₲</span>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Footer Stats Premium */}
                                <div className="mt-8 pt-6 border-t border-slate-200">
                                    <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                                                <span className="text-sm text-slate-700">
                                                    <span className="font-bold text-lg">{filteredData.length}</span> registros
                                                </span>
                                            </div>
                                            <div className="hidden md:block w-px h-6 bg-slate-300"></div>
                                            <div className="hidden md:block text-sm text-slate-500">
                                                Filtros aplicados: {
                                                    Object.values(filters).filter(v => v).length
                                                } de 4
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="text-sm text-slate-600 flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                                <span>Actualizado:</span>
                                                <span className="font-semibold text-slate-800">
                                                    {new Date().toLocaleTimeString('es-PY', {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        second: '2-digit'
                                                    })}
                                                </span>
                                            </div>
                                            <button
                                                onClick={exportarCSV}
                                                disabled={!filteredData.length}
                                                className="px-4 py-2 bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:from-slate-200 hover:to-slate-300 transition-all disabled:opacity-50"
                                            >
                                                Exportar Datos
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Helper Footer */}
                <div className="mt-8 text-center">
                    <div className="inline-flex items-center gap-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${role === 1 ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                            <span className="text-sm text-slate-600">
                                Rol: <span className="font-semibold">{role === 1 ? 'Administrador' : 'Usuario'}</span>
                            </span>
                        </div>
                        <div className="hidden md:block w-px h-4 bg-slate-300"></div>
                        <div className="text-sm text-slate-600">
                            {unauthorized
                                ? '⚠️ Sesión expirada • Inicia sesión nuevamente'
                                : '📊 Reportes actualizados cada 5 minutos • Exporta datos en cualquier momento'
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
};

export default Reports;
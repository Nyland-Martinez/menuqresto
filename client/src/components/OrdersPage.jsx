import { useState, useEffect } from 'react';
import {
    Search, Filter, RefreshCw, Eye, CheckCircle,
    Clock, Package, Truck, AlertCircle, Home,
    ArrowUpDown, ChevronLeft, ChevronRight, X, User
} from 'lucide-react';
import { getMenus } from '../app/api/route';

const API_URL = "http://localhost:3000/api";

const OrdersPage = () => {
    // Estados
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [menus, setMenus] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('todos');
    const [filtroMesa, setFiltroMesa] = useState('todos');
    const [paginaActual, setPaginaActual] = useState(1);
    const [itemsPorPagina] = useState(10);
    const [ordenarPor, setOrdenarPor] = useState('fecha');
    const [ordenAscendente, setOrdenAscendente] = useState(false);

    // Estados para modales
    const [pedidoDetalle, setPedidoDetalle] = useState(null);
    const [mostrarDetalle, setMostrarDetalle] = useState(false);
    const [mesas, setMesas] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [estadosPedido, setEstadosPedido] = useState([]);

    // Cargar datos iniciales
    useEffect(() => {
        cargarDatos();
        cargarMesas();
        cargarEstadosPedido();
        cargarClientes();
        cargarMenus();
    }, []);

    const cargarDatos = async () => {
        try {
            setCargando(true);

            const response = await fetch(`${API_URL}/orders`);
            if (!response.ok) throw new Error('Error al cargar pedidos');

            const data = await response.json();
            setPedidos(data);

        } catch (error) {
            console.error('Error al cargar datos:', error);
            alert('Error al cargar los pedidos');
        } finally {
            setCargando(false);
        }
    };

    const cargarMenus = async () => {
        try {
            const res = await getMenus();
            const activos = res.filter((m) => m.estado === 0);
            setMenus(activos);
        } catch (err) {
            console.error('Error al cargar menús:', err);
            alert('Error al cargar menús')
        }
    };

    const cargarMesas = async () => {
        try {
            const response = await fetch(`${API_URL}/tables`);
            if (response.ok) {
                const data = await response.json();
                setMesas(data);
            }
        } catch (error) {
            console.error('Error al cargar mesas:', error);
            alert('Error al cargar mesas')
        }
    };

    const cargarEstadosPedido = async () => {
        try {
            const response = await fetch(`${API_URL}/status`);
            if (response.ok) {
                const dataR = await response.json();
                const data = dataR.filter(s => s.eid != 4 && s.eid != 6)
                setEstadosPedido(data);
            }
        } catch (error) {
            console.error('Error al cargar estados:', error);
            alert('Error al cargar estados')
        }
    };

    const cargarClientes = async () => {
        try {
            const response = await fetch(`${API_URL}/clients`);
            if (response.ok) {
                const data = await response.json();
                setCustomers(data);
            }
        } catch (error) {
            console.error('Error al cargar clientes:', error);
            alert('Error al cargar clientes')
        }
    };

    // Función para cambiar estado del pedido
    const cambiarEstadoPedido = async (pedidoId, nuevoEstadoId) => {
        try {
            const response = await fetch(`${API_URL}/orders/${pedidoId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eid: nuevoEstadoId }),
                credentials: 'include'
            });

            const data = await response.json();

            if (response.ok) {
                // Actualizar estado localmente
                setPedidos(pedidos.map(pedido =>
                    pedido.pedido_id === pedidoId
                        ? { ...pedido, eid: nuevoEstadoId }
                        : pedido
                ));

                alert('Estado del pedido actualizado correctamente');
            } else {
                alert(data.error || data.message || 'Error al actualizar estado');
            }
        } catch (error) {
            console.error('Error al cambiar estado:', error);
            alert('Error al cambiar el estado del pedido');
        }
    };

    // Función para ver detalles del pedido
    const verDetallesPedido = async (pedido) => {
        try {
            // Cargar detalles específicos
            const detallesRes = await fetch(`${API_URL}/orders/${pedido.pedido_id}/details`);
            if (!detallesRes.ok) throw new Error('Error al cargar detalles');

            const detallesData = await detallesRes.json();

            // Asegurarse de que los datos tengan la estructura correcta
            const datosFormateados = {
                ...detallesData,
                pedido_id: pedido.pedido_id,
                detalle_pedido: detallesData.detalle_pedido || detallesData || []
            };

            setPedidoDetalle(datosFormateados);
            setMostrarDetalle(true);

        } catch (error) {
            console.error('Error al cargar detalles:', error);
            alert('Error al cargar los detalles del pedido');
            setPedidoDetalle(null);
        }
    };

    // Filtrar y ordenar pedidos
    const pedidosFiltrados = pedidos.filter(pedido => {
        // Filtro por búsqueda
        const coincideBusqueda =
            !busqueda ||
            pedido.pedido_id.toString().includes(busqueda) ||
            (pedido.cliente_nombre && pedido.cliente_nombre.toLowerCase().includes(busqueda.toLowerCase()))

        // Filtro por estado
        const coincideEstado =
            filtroEstado === 'todos' ||
            pedido.eid === parseInt(filtroEstado);

        // Filtro por mesa
        const coincideMesa =
            filtroMesa === 'todos' ||
            pedido.mid === parseInt(filtroMesa);

        return coincideBusqueda && coincideEstado && coincideMesa;
    });

    // Ordenar pedidos
    const pedidosOrdenados = [...pedidosFiltrados].sort((a, b) => {
        let valorA, valorB;

        switch (ordenarPor) {
            case 'id':
                valorA = a.pedido_id;
                valorB = b.pedido_id;
                break;
            case 'fecha':
                valorA = new Date(a.fecha_hora);
                valorB = new Date(b.fecha_hora);
                break;
            case 'total':
                valorA = a.total;
                valorB = b.total;
                break;
            case 'mesa':
                valorA = a.numero || a.mid;
                valorB = b.numero || b.mid;
                break;
            default:
                valorA = new Date(a.fecha_hora);
                valorB = new Date(b.fecha_hora);
        }

        if (ordenAscendente) {
            return valorA > valorB ? 1 : -1;
        } else {
            return valorA < valorB ? 1 : -1;
        }
    });

    // Paginación
    const indexUltimoItem = paginaActual * itemsPorPagina;
    const indexPrimerItem = indexUltimoItem - itemsPorPagina;
    const pedidosPaginados = pedidosOrdenados.slice(indexPrimerItem, indexUltimoItem);
    const totalPaginas = Math.ceil(pedidosOrdenados.length / itemsPorPagina);

    // Función para obtener icono según estado
    const getEstadoIcon = (estadoId) => {
        switch (estadoId) {
            case 1: // Pendiente
                return <Clock className="w-4 h-4 text-yellow-500" />;
            case 2: // En preparación
                return <Package className="w-4 h-4 text-blue-500" />;
            case 8: // Listo para servir
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 9: // Completado
                return <CheckCircle className="w-4 h-4 text-emerald-500" />;
            default:
                return <AlertCircle className="w-4 h-4 text-gray-500" />;
        }
    };

    // Función para obtener texto según estado
    const getEstadoTexto = (estadoId) => {
        const estado = estadosPedido.find(e => e.eid === estadoId);
        return estado ? estado.descripcion : 'Desconocido';
    };

    // Función para obtener color según estado
    const getEstadoColor = (estadoId) => {
        switch (estadoId) {
            case 1: return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
            case 2: return 'bg-blue-50 text-blue-700 border border-blue-200';
            case 8: return 'bg-green-50 text-green-700 border border-green-200';
            case 9: return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
            default: return 'bg-gray-50 text-gray-700 border border-gray-200';
        }
    };

    // Formatear fecha
    const formatFecha = (fecha) => {
        if (!fecha) return 'N/A';
        return new Date(fecha).toLocaleString('es-PY', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Formatear precio
    const formatPrecio = (precio) => {
        return new Intl.NumberFormat('es-PY').format(Math.round(precio || 0));
    };

    // Obtener siguiente estado disponible
    const getSiguienteEstado = (estadoActual) => {
        const estadosDisponibles = [
            { id: 1, nombre: 'Pendiente' },
            { id: 2, nombre: 'En preparación' },
            { id: 8, nombre: 'Listo para servir' },
            { id: 9, nombre: 'Completado' }
        ];

        const indexActual = estadosDisponibles.findIndex(e => e.id === estadoActual);
        if (indexActual < estadosDisponibles.length - 1) {
            return estadosDisponibles[indexActual + 1];
        }
        return null;
    };

    if (cargando) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-6">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Cargando pedidos...</h2>
                    <p className="text-gray-600">Por favor espera un momento</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
            <div className="max-w-7xl mx-auto p-4">
                {/* Header Principal */}
                <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border border-amber-200">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div>
                                <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                                    Gestión de <span className="text-amber-600">Pedidos</span>
                                </h1>
                                <p className="text-sm text-slate-600">
                                    Control y seguimiento de todos los pedidos
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-r from-white to-amber-50 rounded-lg p-2.5 border border-amber-200 min-w-[160px]">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xl font-bold text-slate-800">
                                        {pedidosFiltrados.length}
                                    </span>
                                    <span className="text-sm text-slate-500">
                                        {pedidosFiltrados.length <= 1 ? 'pedido' : 'pedidos'}
                                    </span>
                                    {busqueda || filtroEstado !== 'todos' || filtroMesa !== 'todos' ? (

                                        <span className="text-xs text-amber-600 font-medium px-1.5 py-0.5 bg-amber-100 rounded">
                                            Filtrado
                                        </span>
                                    ) : null}
                                </div>
                            </div>

                            <button
                                onClick={cargarDatos}
                                className="bg-gradient-to-r from-amber-500 to-red-500 hover:from-amber-600 hover:to-red-600 text-white px-4 py-2.5 rounded-lg font-medium shadow hover:shadow-md transition-all flex items-center gap-2"
                            >
                                <RefreshCw className="w-4 h-4" />
                                <span className="text-sm">Actualizar</span>
                            </button>
                        </div>
                    </div>

                    {cargando && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-amber-600">
                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-amber-600 border-t-transparent"></div>
                            <span>Actualizando datos...</span>
                        </div>
                    )}
                </div>

                {/* Filtros */}
                <div className="bg-white rounded-xl shadow p-5 mb-6 border border-red-100">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                        {/* Búsqueda */}
                        <div className="lg:col-span-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-red-500" />
                                <input
                                    type="text"
                                    placeholder="Buscar por ID, cliente..."
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                    className="w-full pl-10 pr-8 py-2.5 bg-white border border-red-200 rounded-lg focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none placeholder-slate-400"
                                />
                                {busqueda && (
                                    <button
                                        onClick={() => setBusqueda('')}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-400 hover:text-red-600"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Filtro estado */}
                        <div className="lg:col-span-3">
                            <div className="relative">
                                <select
                                    value={filtroEstado}
                                    onChange={(e) => setFiltroEstado(e.target.value)}
                                    className="w-full pl-9 pr-8 py-2.5 bg-white border border-amber-200 rounded-lg focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none appearance-none"
                                >
                                    <option value="todos">Todos los estados</option>
                                    {estadosPedido.map(estado => (
                                        <option key={estado.eid} value={estado.eid}>
                                            {estado.descripcion}
                                        </option>
                                    ))}
                                </select>
                                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-amber-500" />
                                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            </div>
                        </div>

                        {/* Filtro mesa */}
                        <div className="lg:col-span-3">
                            <div className="relative">
                                <select
                                    value={filtroMesa}
                                    onChange={(e) => setFiltroMesa(e.target.value)}
                                    className="w-full pl-9 pr-8 py-2.5 bg-white border border-blue-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none"
                                >
                                    <option value="todos">Todas las mesas</option>
                                    {mesas.map(mesa => (
                                        <option key={mesa.mid} value={mesa.mid}>
                                            Mesa {mesa.numero}
                                        </option>
                                    ))}
                                </select>
                                <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-500" />
                                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            </div>
                        </div>

                        {/* Limpiar filtros */}
                        <div className="lg:col-span-2">
                            {(busqueda || filtroEstado !== 'todos' || filtroMesa !== 'todos') && (
                                <button
                                    onClick={() => {
                                        setBusqueda('');
                                        setFiltroEstado('todos');
                                        setFiltroMesa('todos');
                                    }}
                                    className="w-full text-sm text-gray-600 hover:text-gray-800 py-2.5 flex items-center justify-center gap-2 hover:bg-gray-50 rounded-lg border border-gray-200"
                                >
                                    <X className="w-3 h-3" />
                                    Limpiar filtros
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Indicadores de filtros activos */}
                    {(busqueda || filtroEstado !== 'todos' || filtroMesa !== 'todos') && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {busqueda && (
                                <div className="inline-flex items-center gap-2 bg-red-50 text-red-700 text-xs font-medium px-3 py-1 rounded-full border border-red-200">
                                    <Search className="w-3 h-3" />
                                    <span>{busqueda}</span>
                                    <button
                                        onClick={() => setBusqueda('')}
                                        className="text-red-400 hover:text-red-600"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            )}
                            {filtroEstado !== 'todos' && (
                                <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 text-xs font-medium px-3 py-1 rounded-full border border-amber-200">
                                    <Clock className="w-3 h-3" />
                                    <span>{estadosPedido.find(e => e.eid == filtroEstado)?.descripcion}</span>
                                    <button
                                        onClick={() => setFiltroEstado('todos')}
                                        className="text-amber-400 hover:text-amber-600"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            )}
                            {filtroMesa !== 'todos' && (
                                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1 rounded-full border border-blue-200">
                                    <Home className="w-3 h-3" />
                                    <span>Mesa {mesas.find(m => m.mid == filtroMesa)?.numero}</span>
                                    <button
                                        onClick={() => setFiltroMesa('todos')}
                                        className="text-blue-400 hover:text-blue-600"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Tabla de pedidos */}
                <div className="bg-white rounded-xl shadow border border-red-100 overflow-hidden mb-6">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-red-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Hora
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Mesa
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Cliente
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Total
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Estado
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Pago
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-red-700 uppercase tracking-wider">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {pedidosPaginados.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-8 text-center">
                                            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                                                <Package className="w-8 h-8 text-red-400" />
                                            </div>
                                            <h3 className="text-base font-medium text-gray-900 mb-1">
                                                No se encontraron pedidos
                                            </h3>
                                            <p className="text-sm text-gray-600 max-w-md mx-auto">
                                                {busqueda || filtroEstado !== 'todos' || filtroMesa !== 'todos'
                                                    ? 'Intenta cambiar los filtros de búsqueda'
                                                    : 'No hay pedidos registrados en este momento'}
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    pedidosPaginados.map(pedido => {
                                        const siguienteEstado = getSiguienteEstado(pedido.eid);

                                        return (
                                            <tr key={pedido.pedido_id} className="hover:bg-red-50/30">
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-gray-900">
                                                        #{pedido.pedido_id}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <div className="text-sm text-gray-600">
                                                        {formatFecha(pedido.fecha_hora)}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-sm font-medium">
                                                        <span>Mesa</span>
                                                        <span className="font-bold">{pedido.numero || pedido.mid}</span>
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-gray-900 truncate max-w-[120px]">
                                                        {pedido.cliente_nombre || 'Cliente Anónimo'}
                                                    </div>

                                                    {pedido.cliente_telefono && (
                                                        <div className="text-xs text-gray-500">
                                                            📞 {pedido.cliente_telefono}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-4 py-3">
                                                    <div className="font-bold text-red-600">
                                                        {formatPrecio(pedido.total)} ₲
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(pedido.eid)}`}>
                                                        {getEstadoTexto(pedido.eid)}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${pedido.pagado
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                        }`}>
                                                        {pedido.pagado ? '✅ Pagado' : '⏳ Pendiente'}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => {
                                                                verDetallesPedido(pedido);
                                                                setMostrarDetalle(true)
                                                            }}
                                                            className="px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all flex items-center gap-1.5 text-sm shadow-sm hover:shadow"
                                                            title="Ver detalles"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                            <span>Ver</span>
                                                        </button>

                                                        {siguienteEstado && (
                                                            <button
                                                                onClick={() => cambiarEstadoPedido(pedido.pedido_id, siguienteEstado.id)}
                                                                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 text-sm ${getEstadoColor(pedido.eid).includes('bg-yellow-100') ? 'text-yellow-700 hover:bg-yellow-200' :
                                                                    getEstadoColor(pedido.eid).includes('bg-blue-100') ? 'text-blue-700 hover:bg-blue-200' :
                                                                        getEstadoColor(pedido.eid).includes('bg-emerald-100') ? 'text-emerald-700 hover:bg-emerald-200' :
                                                                            'text-gray-700 hover:bg-gray-200'
                                                                    }`}
                                                                title={`Cambiar a ${siguienteEstado.nombre}`}
                                                            >
                                                                <Truck className="w-3.5 h-3.5" />
                                                                <span>Cambiar</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación */}
                    {totalPaginas > 1 && (
                        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="text-sm text-gray-700">
                                    Mostrando <span className="font-medium text-red-600">{indexPrimerItem + 1}</span> a{' '}
                                    <span className="font-medium text-red-600">
                                        {Math.min(indexUltimoItem, pedidosOrdenados.length)}
                                    </span>{' '}
                                    de <span className="font-medium text-red-600">{pedidosOrdenados.length}</span> resultados
                                </div>

                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => setPaginaActual(prev => Math.max(1, prev - 1))}
                                        disabled={paginaActual === 1}
                                        className={`px-3 py-1.5 rounded transition ${paginaActual === 1
                                            ? 'text-gray-400 cursor-not-allowed'
                                            : 'text-gray-700 hover:bg-white hover:border hover:border-gray-300'
                                            }`}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>

                                    {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                                        let pageNum;
                                        if (totalPaginas <= 5) {
                                            pageNum = i + 1;
                                        } else if (paginaActual <= 3) {
                                            pageNum = i + 1;
                                        } else if (paginaActual >= totalPaginas - 2) {
                                            pageNum = totalPaginas - 4 + i;
                                        } else {
                                            pageNum = paginaActual - 2 + i;
                                        }

                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => setPaginaActual(pageNum)}
                                                className={`px-3 py-1.5 rounded transition ${paginaActual === pageNum
                                                    ? 'bg-red-500 text-white'
                                                    : 'text-gray-700 hover:bg-white hover:border hover:border-gray-300'
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}

                                    <button
                                        onClick={() => setPaginaActual(prev => Math.min(totalPaginas, prev + 1))}
                                        disabled={paginaActual === totalPaginas}
                                        className={`px-3 py-1.5 rounded transition ${paginaActual === totalPaginas
                                            ? 'text-gray-400 cursor-not-allowed'
                                            : 'text-gray-700 hover:bg-white hover:border hover:border-gray-300'
                                            }`}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Estadísticas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-red-100 p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Total Pedidos</p>
                                <p className="text-xl font-bold text-gray-900">{pedidos.length}</p>
                            </div>
                            <div className="p-2.5 bg-red-100 rounded-lg">
                                <Package className="w-5 h-5 text-red-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-yellow-100 p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Pendientes</p>
                                <p className="text-xl font-bold text-yellow-600">
                                    {pedidos.filter(p => p.eid === 1).length}
                                </p>
                            </div>
                            <div className="p-2.5 bg-yellow-100 rounded-lg">
                                <Clock className="w-5 h-5 text-yellow-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">En preparación</p>
                                <p className="text-xl font-bold text-blue-600">
                                    {pedidos.filter(p => p.eid === 2).length}
                                </p>
                            </div>
                            <div className="p-2.5 bg-blue-100 rounded-lg">
                                <Package className="w-5 h-5 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-green-100 p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Listos</p>
                                <p className="text-xl font-bold text-green-600">
                                    {pedidos.filter(p => p.eid === 8).length}
                                </p>
                            </div>
                            <div className="p-2.5 bg-green-100 rounded-lg">
                                <Truck className="w-5 h-5 text-green-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de detalles */}
            {mostrarDetalle && pedidoDetalle && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl max-h-[85vh] overflow-y-auto">
                        <div className="p-5">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-5">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">
                                        Detalles del Pedido #{pedidoDetalle.pedido_id || 'N/A'}
                                    </h2>
                                    {pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.fecha_hora && (
                                        <p className="text-sm text-slate-600">
                                            {formatFecha(pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.fecha_hora)}
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={() => {
                                        setMostrarDetalle(false);
                                        setPedidoDetalle(null);
                                    }}
                                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Si no hay datos, mostrar mensaje */}
                            {!pedidoDetalle.detalle_pedido || pedidoDetalle.detalle_pedido.length === 0 ? (
                                <div className="text-center py-8">
                                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <h3 className="text-lg font-medium text-gray-700 mb-1">
                                        No hay detalles disponibles
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        No se encontraron productos para este pedido
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Información principal */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                        <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                                            <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                                                <User className="w-4 h-4 text-amber-600" />
                                                Cliente
                                            </h3>
                                            <div className="space-y-2">
                                                <p className="font-medium text-slate-800">
                                                    {customers.find(c => c.cid === pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.cliente_id)?.nombre || 'Consumidor Final'}
                                                </p>
                                                {pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.cliente_telefono && (
                                                    <p className="text-sm text-slate-600">
                                                        📞 {pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.cliente_telefono}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                            <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                                                <Home className="w-4 h-4 text-blue-600" />
                                                Mesa
                                            </h3>
                                            <div className="space-y-2">
                                                <p className="font-medium text-slate-800">
                                                    Mesa {mesas.find(t => t.mid === pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.mid)?.numero || 'N/A'}
                                                </p>
                                                <p className="text-sm text-slate-600">
                                                    Estado: {pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.pagado ? 'Pagado' : 'Pendiente'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Productos */}
                                    <div className="mb-6">
                                        <h3 className="font-bold text-slate-800 mb-3">Productos</h3>
                                        <div className="border rounded-lg overflow-hidden">
                                            <div className="bg-gray-50 px-4 py-3 border-b">
                                                <div className="grid grid-cols-12 gap-4">
                                                    <div className="col-span-6 text-sm font-medium text-gray-700">Producto</div>
                                                    <div className="col-span-2 text-sm font-medium text-gray-700 text-center">Cantidad</div>
                                                    <div className="col-span-2 text-sm font-medium text-gray-700 text-right">Precio</div>
                                                    <div className="col-span-2 text-sm font-medium text-gray-700 text-right">Subtotal</div>
                                                </div>
                                            </div>
                                            <div className="divide-y">
                                                {pedidoDetalle.detalle_pedido.map((detalle, index) => (
                                                    <div key={index} className="px-4 py-3 hover:bg-gray-50">
                                                        <div className="grid grid-cols-12 gap-4">
                                                            <div className="col-span-6">
                                                                <p className="font-medium text-slate-800">{detalle.menu || detalle.nombre || 'Producto'}</p>
                                                                <p className="text-xs text-slate-500">Código: {detalle.peid || 'N/A'}</p>
                                                            </div>
                                                            <div className="col-span-2 text-center">
                                                                <span className="font-medium text-slate-800">{detalle.cantidad || 0}</span>
                                                            </div>
                                                            <div className="col-span-2 text-right">
                                                                <span className="font-medium text-slate-800">₲{(detalle.precio_unitario || detalle.precio || 0).toLocaleString('es-PY')}</span>
                                                            </div>
                                                            <div className="col-span-2 text-right">
                                                                <span className="font-bold text-slate-800">
                                                                    ₲{(detalle.subtotal || 0).toLocaleString('es-PY')}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h3 className="font-bold text-slate-800 mb-1">Total del Pedido</h3>
                                                <p className="text-sm text-slate-600">
                                                    {pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.pagado
                                                        ? 'Pedido pagado completamente'
                                                        : 'Pendiente de pago'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-amber-600">
                                                    ₲{pedidos.find(p => p.pedido_id === pedidoDetalle.pedido_id)?.total || 0}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Botón cerrar */}
                            <div className="mt-6">
                                <button
                                    onClick={() => {
                                        setMostrarDetalle(false);
                                        setPedidoDetalle(null);
                                    }}
                                    className="w-full py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrdersPage;

// Componente ChevronDown necesario para los selects
const ChevronDown = ({ className }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);
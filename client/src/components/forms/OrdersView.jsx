import { useState, useEffect } from 'react';
import {
  Bell, Receipt, Filter, Clock4, CheckSquare,
  DollarSign, RefreshCw, Search, TrendingUp, ShoppingBag
} from 'lucide-react';
import OrderCard from './OrderCard';

const API_URL = "http://localhost:3000/api";

const OrdersView = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [orderFilter, setOrderFilter] = useState('all');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Cargar todos los datos necesarios
  const cargarDatos = async () => {
    try {
      setLoadingOrders(true);

      const [ordersRes, tablesRes, customersRes, statusesRes] = await Promise.all([
        fetch(`${API_URL}/orders`),
        fetch(`${API_URL}/tables`),
        fetch(`${API_URL}/clients`),
        fetch(`${API_URL}/status`)
      ]);

      const ordersData = await ordersRes.json();
      const tablesData = await tablesRes.json();
      const customersData = await customersRes.json();
      const statusesData = await statusesRes.json();

      setTables(tablesData);
      setCustomers(customersData);
      setStatuses(statusesData);

      const ordersWithDetails = await Promise.all(
        ordersData.map(async (order) => {
          try {
            const detallesRes = await fetch(`${API_URL}/orders/${order.pedido_id}/details`);
            if (!detallesRes.ok) {
              console.error(`Error HTTP ${detallesRes.status}: ${detallesRes.statusText}`);
              return { ...order, detalle_pedido: [] };
            }

            const detallesData = await detallesRes.json();

            return {
              ...order,
              detalle_pedido: Array.isArray(detallesData.detalle_pedido)
                ? detallesData.detalle_pedido
                : []
            };
          } catch (error) {
            alert(`Error cargando detalles del pedido ${order.pedido_id}:`)
            console.error(`Error cargando detalles del pedido ${order.pedido_id}:`, error);
            return { ...order, detalle_pedido: [] };
          }
        })
      );

      setOrders(ordersWithDetails);

    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Filtrar pedidos
  useEffect(() => {
    let filtered = orders;

    // Aplicar filtro por estado
    switch (orderFilter) {
      case 'pending':
        filtered = filtered.filter(o => o.eid === 1);
        break;
      case 'preparing':
        filtered = filtered.filter(o => o.eid === 2);
        break;
      case 'ready':
        filtered = filtered.filter(o => o.eid === 8);
        break;
      case 'pending-payment':
        filtered = filtered.filter(o => !o.pagado && o.eid !== 4);
        break;
      case 'completed':
        filtered = filtered.filter(o => o.eid === 9);
        break;
      case 'cancelled':
        filtered = filtered.filter(o => o.eid === 4);
        break;
      case 'all':
      default:
        // No filtrar por estado
        break;
    }

    // Aplicar búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order => {
        const customer = customers.find(c => c.cid === order.cliente_id);
        const table = tables.find(t => t.mid === order.mid);

        return (
          order.pedido_id.toString().toLowerCase().includes(term) ||
          customer?.nombre?.toLowerCase().includes(term) ||
          customer?.documento?.toLowerCase().includes(term) ||
          table?.numero?.toLowerCase().includes(term)
        );
      });
    }

    setFilteredOrders(filtered);
  }, [orderFilter, searchTerm, orders, customers, tables]);

  // Cargar datos al montar el componente
  useEffect(() => {
    cargarDatos();
  }, []);

  // Calcular estadísticas
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.eid === 1).length,
    preparing: orders.filter(o => o.eid === 2).length,
    ready: orders.filter(o => o.eid === 8).length,
    pendingPayment: orders.filter(o => !o.pagado).length,
    completed: orders.filter(o => o.eid === 9).length,
    cancelled: orders.filter(o => o.eid === 4).length,
    totalRevenue: orders.filter(o => o.pagado).reduce((sum, order) => sum + Number(order.total || 0), 0)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-amber-200">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                Dashboard
              </h1>
              <p className="text-slate-600 text-sm">Monitorea y gestiona todos los pedidos activos</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-amber-50 rounded-xl p-2 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-medium text-slate-700">
                  {stats.pendingPayment} pendientes de pago
                </span>
              </div>
              <button
                onClick={cargarDatos}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all flex items-center gap-2"
                disabled={loadingOrders}
              >
                {loadingOrders ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Actualizando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Actualizar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-700 font-medium">Total Pedidos</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                </div>
                <Receipt className="w-8 h-8 text-amber-600" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700 font-medium">En Preparación</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.preparing}</p>
                </div>
                <ShoppingBag className="w-8 h-8 text-blue-600" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 rounded-xl border border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-emerald-700 font-medium">Listos para Servir</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.ready}</p>
                </div>
                <CheckSquare className="w-8 h-8 text-emerald-600" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-700 font-medium">Ingresos Totales</p>
                  <p className="text-2xl font-bold text-slate-800">₲{stats.totalRevenue}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Barra de búsqueda y filtros */}
          <div className="mt-6 space-y-4">
            {/* Barra de búsqueda */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="Buscar por nº pedido, cliente o mesa..."
                />
              </div>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="px-4 py-3 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Limpiar
                </button>
              )}
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setOrderFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${orderFilter === 'all' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-slate-700 hover:bg-amber-200'}`}
              >
                <Filter className="w-4 h-4 inline mr-2" />
                Todos ({stats.total})
              </button>
              <button
                onClick={() => setOrderFilter('pending')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${orderFilter === 'pending' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'}`}
              >
                <Clock4 className="w-4 h-4 inline mr-2" />
                Pendientes ({stats.pending})
              </button>
              <button
                onClick={() => setOrderFilter('preparing')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${orderFilter === 'preparing' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
              >
                <ShoppingBag className="w-4 h-4 inline mr-2" />
                En Preparación ({stats.preparing})
              </button>
              <button
                onClick={() => setOrderFilter('ready')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${orderFilter === 'ready' ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
              >
                <CheckSquare className="w-4 h-4 inline mr-2" />
                Listo para Servir ({stats.ready})
              </button>
              <button
                onClick={() => setOrderFilter('pending-payment')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${orderFilter === 'pending-payment' ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'}`}
              >
                <DollarSign className="w-4 h-4 inline mr-2" />
                Pendiente Pago ({stats.pendingPayment})
              </button>
              <button
                onClick={() => setOrderFilter('completed')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${orderFilter === 'completed' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
              >
                <CheckSquare className="w-4 h-4 inline mr-2" />
                Completados ({stats.completed})
              </button>
            </div>
          </div>
        </div>

        {/* Contenido principal de pedidos */}
        {filteredOrders.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredOrders.map(order => (
              <OrderCard
                key={order.pedido_id}
                order={order}
                onUpdate={cargarDatos}
                tables={tables}
                customers={customers}
                statuses={statuses}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-amber-200">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
              <Receipt className="w-10 h-10 text-amber-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-700 mb-2">
              {searchTerm ? 'No se encontraron pedidos' : 'No hay pedidos activos'}
            </h3>
            <p className="text-slate-500">
              {searchTerm
                ? 'Intenta con otros términos de búsqueda'
                : 'Cuando crees pedidos, aparecerán aquí'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-4 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}

        {loadingOrders && (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
              <RefreshCw className="w-10 h-10 text-amber-400 animate-spin" />
            </div>
            <h3 className="text-lg font-medium text-slate-700 mb-2">Cargando pedidos...</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersView;
import { useEffect, useState } from 'react';
import {
  Home, User, UtensilsCrossed, DollarSign,
  MoreVertical, Truck, CreditCard,
  CheckCircle, Clock, Eye, ShoppingBag, Receipt
} from 'lucide-react';
import OrderDetailsModal from './OrderDetailsModal';
import OrderPaymentModal from './OrderPaymentModal';
import TicketTemplate from '../Ticket';

const API_URL = "http://localhost:3000/api";

const OrderCard = ({ order, onUpdate, tables, customers, statuses }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paidMethodId, setPaidMethodId] = useState(null);
  const [cashPaid, setCashPaid] = useState(null);

  // Buscar información relacionada
  const table = tables?.find(t => t.mid === order.mid);
  const customer = customers?.find(c => c.cid === order.cliente_id);
  const status = statuses?.find(s => s.eid === order.eid);

  // Los productos vienen en detalle_pedido
  const productos = Array.isArray(order.detalle_pedido) ? order.detalle_pedido : [];
  const isCash = paidMethodId === 2;

  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        const res = await fetch(`${API_URL}/pay_methods`);
        const data = await res.json();
        setPaymentMethods(data);
      } catch (err) {
        console.error('Error cargando métodos de pago', err);
      }
    };

    loadPaymentMethods();
  }, []);


  // Calcular progreso basado en estado
  const getProgress = () => {
    switch (order.eid) {
      case 1: return 0; // pendiente
      case 2: return 10; // en preparación
      case 8: return 80; // listo para servir
      case 9: return 100; // completado
      default: return 0;
    }
  };

  const getStatusColor = () => {
    switch (order.eid) {
      case 1: return 'bg-yellow-100 text-yellow-800';
      case 2: return 'bg-blue-100 text-blue-800';
      case 4: return 'bg-red-100 text-red-800'; // cancelado
      case 8: return 'bg-emerald-100 text-emerald-800';
      case 9: return 'bg-green-100 text-green-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusText = () => {
    return status?.descripcion || 'Desconocido';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no disponible';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('es-PY', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  const updateOrderStatus = async (newStatusId) => {
    try {
      setUpdatingStatus(true);
      const res = await fetch(`${API_URL}/orders/${order.pedido_id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eid: newStatusId }),
        credentials: 'include'
      });

      const data = await res.json();

      if (res.ok) {
        alert('Estado actualizado correctamente');
        onUpdate();
      } else {
        alert(data.error || 'Error al actualizar estado');
      }
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      alert('Error al actualizar el estado');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Opciones de estado disponibles
  const getAvailableStatusOptions = () => {
    const options = [];

    switch (order.eid) {
      case 1: // pendiente
        options.push(
          { id: 2, label: 'En Preparación', color: 'bg-blue-500' },
          { id: 4, label: 'Cancelar', color: 'bg-red-500' }
        );
        break;
      case 2: // en preparación
        options.push(
          { id: 8, label: 'Listo para Servir', color: 'bg-emerald-500' },
          { id: 4, label: 'Cancelar', color: 'bg-red-500' }
        );
        break;
      case 8: // listo para servir
        options.push(
          { id: 9, label: 'Completado', color: 'bg-green-500' }
        );
        break;
      default:
        break;
    }

    return options;
  };

  const getPaymentName = (pago_id) => {
    const method = paymentMethods.find(p => p.pago_id === Number(pago_id));
    return method?.descripcion || '—';
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-amber-200 hover:shadow-xl transition-all duration-300">
        {/* Header de la tarjeta */}
        <div className="p-5 border-b border-amber-100">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
                  {getStatusText()}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  <Home className="w-3 h-3 inline mr-1" />
                  Mesa {table?.numero || 'N/A'}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                Pedido #{order.pedido_id}
              </h3>
              <p className="text-sm text-slate-500">
                {formatDate(order.fecha_hora)}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setShowDetails(true)}
                className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                title="Ver detalles"
              >
                <Eye className="w-4 h-4" />
              </button>
              {!order.pagado && (
                <button
                  onClick={() => setShowPayment(true)}
                  className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  title="Procesar pago"
                >
                  <CreditCard className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Información del cliente */}
          <div className="flex items-center gap-3 mt-4 p-3 bg-amber-50 rounded-lg">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-amber-200">
              <User className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-800 truncate">
                {customer?.nombre || 'Consumidor Final'}
              </p>
              <p className="text-sm text-slate-500 truncate">
                {customer?.documento ? `CI: ${customer.documento}` : 'Sin documento'}
              </p>
            </div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="px-5 py-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-slate-700">Progreso</span>
            <span className="text-sm font-bold text-amber-600">{getProgress()}%</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all duration-500"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>

        {/* Lista de productos (resumen) */}
        <div className="px-5 py-3">
          <h4 className="font-medium text-slate-700 mb-2 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4" />
            Productos ({productos.length})
          </h4>
          <div className="space-y-2">
            {productos.slice(0, 3).map((detalle, index) => (
              <div key={detalle.peid || index} className="flex justify-between items-center text-sm">
                <span className="text-slate-600 truncate">
                  {detalle.menu} x{parseInt(detalle.cantidad)}
                </span>
                <span className="font-medium text-slate-800 whitespace-nowrap">
                  ₲{parseFloat(detalle.subtotal || detalle.precio_unitario * detalle.cantidad).toLocaleString('es-PY')}
                </span>
              </div>
            ))}
            {productos.length > 3 && (
              <p className="text-sm text-amber-600 font-medium text-center">
                +{productos.length - 3} productos más
              </p>
            )}
            {productos.length === 0 && (
              <p className="text-sm text-slate-500 text-center">Sin productos</p>
            )}
          </div>
        </div>

        {/* Total y acciones */}
        <div className="px-5 py-4 bg-slate-50 border-t border-amber-100">
          <div className="flex justify-between items-center mb-4">
            <span className="font-bold text-slate-800">Total:</span>
            <span className="text-xl font-bold text-amber-600">
              ₲{parseFloat(order.total || 0).toLocaleString('es-PY')}
            </span>
          </div>

          {/* Botones de cambio de estado */}
          <div className="grid grid-cols-1 gap-2 mb-3">
            {getAvailableStatusOptions().map(option => (
              <button
                key={option.id}
                onClick={() => updateOrderStatus(option.id)}
                disabled={updatingStatus}
                className={`py-2 ${option.color} text-white rounded-lg font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {updatingStatus ? 'Procesando...' : option.label}
              </button>
            ))}
          </div>

          {/* Estado de pago */}
          <div className={`p-3 rounded-lg text-center ${order.pagado ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'}`}>
            <div className="flex items-center justify-center gap-2">
              {order.pagado ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-700">Pagado</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-700">Pendiente de pago</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de detalles */}
      {showDetails && (
        <OrderDetailsModal
          order={order}
          table={table}
          customer={customer}
          productos={productos}
          status={status}
          onClose={() => setShowDetails(false)}
          onUpdate={onUpdate}
        />
      )}

      {/* Modal de pago */}
      {showPayment && (
        <OrderPaymentModal
          order={order}
          customer={customer}
          onClose={() => setShowPayment(false)}
          onSuccess={async (paymentData) => {
            try {
              const metodoId = Number(paymentData.metodoPagoId);

              const res = await fetch(
                `${API_URL}/orders/update_payment/${order.pedido_id}`,
                {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    pago_id: metodoId,
                    pagado: true
                  }),
                  credentials: 'include'
                }
              );

              if (!res.ok) throw new Error('Error al registrar pago');

              // GUARDAMOS EL MÉTODO USADO
              setPaidMethodId(metodoId);

              if (metodoId === 2) { //ID de EFECTIVO
                setCashPaid(paymentData.montoEntregado);
              } else {
                setCashPaid(null);
              }

              // refrescar lista
              if (onUpdate) onUpdate();

              setShowPayment(false);
              setShowTicket(true);

            } catch (error) {
              console.error('Error en el pago:', error);
              alert('Error al procesar el pago');
            }
          }}
        />
      )}
      {/* MODAL TICKET */}
      {showTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
            <div className="p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-green-500" />
                  Ticket de Venta
                </h3>
                <button onClick={() => setShowTicket(false)}>✕</button>
              </div>

              <div className="max-h-[70vh] overflow-y-auto">
                <TicketTemplate
                  orderData={{
                    total: order.total,
                    items: productos.map(d => ({
                      nombre: d.menu,
                      cantidad: d.cantidad,
                      precio_unitario: d.precio_unitario
                    }))
                  }}
                  customer={customer}
                  table={table}
                  paymentMethod={getPaymentName(paidMethodId)}
                  paymentDetails={{
                    amountPaid: isCash
                      ? Number(cashPaid)
                      : Number(order.total),
                    change: isCash
                      ? Number(cashPaid) - Number(order.total)
                      : 0
                  }}
                  showPrintButton={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderCard;
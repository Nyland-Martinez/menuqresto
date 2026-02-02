import { X, User, Home, Clock, DollarSign, Package, Printer } from 'lucide-react';
import { useState } from 'react';
import OrderPaymentModal from './OrderPaymentModal';

const OrderDetailsModal = ({ order, table, customer, productos, status, onClose, onUpdate }) => {

  const [showPayment, setShowPayment] = useState(false);

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no disponible';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('es-PY', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Fecha inválida';
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  Detalles del Pedido #{order.pedido_id || 'N/A'}
                </h2>
                <p className="text-slate-600">
                  {formatDate(order.fecha_hora)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors"
                  title="Imprimir"
                >
                  <Printer className="w-5 h-5" />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Información principal */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Información del cliente */}
              <div className="bg-amber-50 rounded-xl p-5 border border-amber-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-amber-600" />
                  Información del Cliente
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-slate-500">Nombre</p>
                    <p className="font-medium text-slate-800">
                      {customer?.nombre || 'Consumidor Final'}
                    </p>
                  </div>
                  {customer?.documento && (
                    <div>
                      <p className="text-sm text-slate-500">Documento</p>
                      <p className="font-medium text-slate-800">{customer.documento}</p>
                    </div>
                  )}
                  {customer?.telefono && (
                    <div>
                      <p className="text-sm text-slate-500">Teléfono</p>
                      <p className="font-medium text-slate-800">{customer.telefono}</p>
                    </div>
                  )}
                  {customer?.direccion && (
                    <div>
                      <p className="text-sm text-slate-500">Dirección</p>
                      <p className="font-medium text-slate-800">{customer.direccion}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Información del pedido */}
              <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-600" />
                  Información del Pedido
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-slate-500">Estado</p>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${order.eid === 1 ? 'bg-yellow-100 text-yellow-800' :
                        order.eid === 2 ? 'bg-blue-100 text-blue-800' :
                          order.eid === 8 ? 'bg-emerald-100 text-emerald-800' :
                            order.eid === 9 ? 'bg-green-100 text-green-800' :
                              'bg-slate-100 text-slate-800'
                        }`}>
                        {status?.descripcion || 'Desconocido'}
                      </span>
                    </div>
                  </div>
                  {table && (
                    <div>
                      <p className="text-sm text-slate-500">Mesa</p>
                      <p className="font-medium text-slate-800 flex items-center gap-2">
                        <Home className="w-4 h-4" />
                        Mesa {table.numero} ({table.capacidad || 4} personas)
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-slate-500">Estado de Pago</p>
                    <p className={`font-medium ${order.pagado ? 'text-emerald-600' : 'text-amber-600'} flex items-center gap-2`}>
                      {order.pagado ? (
                        <>
                          <DollarSign className="w-4 h-4" />
                          Pagado
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4" />
                          Pendiente
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Lista de productos */}
            {productos.map((detalle, index) => (
              <div key={detalle.peid || index} className="grid grid-cols-12 p-4 hover:bg-slate-50">
                <div className="col-span-6">
                  <p className="font-medium text-slate-800">{detalle.menu}</p>
                  <p className="text-sm text-slate-500">Código: {detalle.peid}</p>
                </div>
                <div className="col-span-2 text-center">
                  <p className="font-medium text-slate-800">Cantidad</p>
                  <span className="font-medium text-slate-800">{parseInt(detalle.cantidad)}</span>
                </div>
                <div className="col-span-2 text-right">
                  <p className="font-medium text-slate-800">Precio Unitario</p>
                  <span className="font-medium text-slate-800">₲{parseFloat(detalle.precio_unitario).toLocaleString('es-PY')}</span>
                </div>
                <div className="col-span-2 text-right">
                  <p className="font-medium text-slate-800">Subtotal</p>
                  <span className="font-bold text-slate-800">
                    ₲{parseFloat(detalle.subtotal).toLocaleString('es-PY')}
                  </span>
                </div>
              </div>
            ))}

            {/* Totales */}
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">Resumen de Pagos</h3>
                  <p className="text-sm text-slate-500">
                    {order.pagado ? 'Pedido pagado completamente' : 'Pendiente de pago'}
                  </p>
                </div>
                <div className="text-right">
                  {productos.map((detalle, index) => (
                    <div key={detalle.peid} className="mb-2">
                      <p className="text-sm text-slate-500">Subtotal</p>
                      <p className="text-lg font-bold text-slate-800">₲{detalle.subtotal}</p>
                    </div>
                  ))}
                  <div className="mb-2">
                    <p className="text-sm text-slate-500">Total</p>
                    <p className="text-2xl font-bold text-amber-600">₲{order.total}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-3 mt-8">
              <button
                onClick={onClose}
                className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors"
              >
                Cerrar
              </button>
              {!order.pagado && (
                <button
                  onClick={() => {
                    setShowPayment(true)
                  }}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-lg font-medium hover:from-amber-600 hover:to-amber-700 transition-all"
                >
                  <DollarSign className="w-4 h-4 inline mr-2" />
                  Procesar Pago
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Modal de pago */}
      {showPayment && (
        <OrderPaymentModal
          order={order}
          customer={customer}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            onUpdate();
            setShowPayment(false);
          }}
        />
      )}
    </>
  );
};

export default OrderDetailsModal;
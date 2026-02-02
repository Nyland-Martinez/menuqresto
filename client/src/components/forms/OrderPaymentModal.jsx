import { useState, useEffect } from 'react';
import {
  X, DollarSign, CreditCard, Building, QrCode,
  CheckCircle, Clock, AlertCircle
} from 'lucide-react';

const API_URL = "http://localhost:3000/api";

const OrderPaymentModal = ({ order, customer, onClose, onSuccess }) => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedMethodId, setSelectedMethodId] = useState('');
  const [cashReceived, setCashReceived] = useState('');
  const [change, setChange] = useState(0);
  const [loadingMethods, setLoadingMethods] = useState(true);

  // Cargar métodos de pago
  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        setLoadingMethods(true);
        const res = await fetch(`${API_URL}/pay_methods`);
        const data = await res.json();
        setPaymentMethods(data);

        // Seleccionar efectivo por defecto
        const cashMethod = data.find(m =>
          m.descripcion.toLowerCase().includes('efectivo') ||
          m.descripcion.toLowerCase().includes('cash')
        );
        if (cashMethod) {
          setSelectedMethodId(cashMethod.pago_id.toString());
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoadingMethods(false);
      }
    };

    loadPaymentMethods();
  }, []);

  // Calcular cambio cuando cambia el efectivo recibido
  useEffect(() => {
    if (cashReceived && parseFloat(cashReceived) > 0) {
      const total = parseFloat(order.total || 0);
      const received = parseFloat(cashReceived);
      setChange(received > total ? received - total : 0);
    } else {
      setChange(0);
    }
  }, [cashReceived, order.total]);

  const handleCashButton = (amount) => {
    const current = parseFloat(cashReceived || 0);
    setCashReceived((current + amount).toString());
  };

  const isPendingSelected = () => {
    const method = paymentMethods.find(
      m => m.pago_id.toString() === selectedMethodId
    );
    return method?.descripcion.toLowerCase().includes('pendiente');
  };

  const getMethodIcon = (method) => {
    const name = method.descripcion.toLowerCase();
    if (name.includes('efectivo')) return <DollarSign className="w-6 h-6" />;
    if (name.includes('tarjeta')) return <CreditCard className="w-6 h-6" />;
    if (name.includes('transferencia')) return <Building className="w-6 h-6" />;
    return <QrCode className="w-6 h-6" />;
  };

  // Agrega este estado
  const [processing, setProcessing] = useState(false);

  const handleConfirm = async () => {
    try {
      setProcessing(true);

      const total = parseFloat(order.total || 0);

      // Validaciones
      if (isCashSelected() && cashReceived < total) {
        alert('El monto recibido debe ser mayor o igual al total');
        return;
      }

      if (isCashSelected() && (!cashReceived || parseFloat(cashReceived) <= 0)) {
        alert('Ingrese un monto válido');
        return;
      }

      // Preparar datos del pago
      const paymentData = {
        metodoPagoId: selectedMethodId,
        pagado: true,
        customerPaid: parseFloat(cashReceived)
      };

      console.log('📤 Enviando datos de pago:', paymentData);
      console.log('📦 Datos del pedido:', order);

      await onSuccess(paymentData);
      onClose();

    } catch (error) {
      console.error('Error al confirmar pago:', error);
      alert('Error al procesar el pago');
    } finally {
      setProcessing(false);
    }
  };

  const isCashSelected = () => {
    const selectedMethod = paymentMethods.find(m => m.pago_id.toString() === selectedMethodId);
    return selectedMethod?.descripcion.toLowerCase().includes('efectivo');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PY', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(parseFloat(amount || 0));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-[28rem] max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Registrar Pago</h2>
              {order.pago_id === 5 && (
                <p className="text-slate-600 text-sm mt-1">
                  Pedido #{order.pedido_id}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Total */}
          <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-5 mb-6 border border-amber-200 text-center">
            <p className="text-sm text-amber-700 mb-2 font-medium">TOTAL A PAGAR</p>
            <p className="text-4xl font-bold text-amber-600">₲{formatCurrency(order.total)}</p>
          </div>

          {/* Información del cliente */}
          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-300">
                <DollarSign className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="font-medium text-slate-800">
                  {customer?.nombre || 'Consumidor Final'}
                </p>
                <p className="text-sm text-slate-500">
                  {customer?.ruc ? `CI/Ruc: ${customer.ruc}` : customer?.documento}
                </p>
              </div>
            </div>
          </div>

          {/* Métodos de pago */}
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 mb-4">Método de Pago</h3>

            {loadingMethods ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-600 mx-auto"></div>
                <p className="text-slate-500 mt-2 text-sm">Cargando métodos...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {paymentMethods.map(method => (
                  <button
                    key={method.pago_id}
                    onClick={() => setSelectedMethodId(method.pago_id.toString())}
                    className={`p-4 rounded-xl border-2 transition-all ${selectedMethodId === method.pago_id.toString()
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-slate-200 hover:border-slate-300'
                      }`}
                  >
                    <div className="flex flex-col items-center">
                      <div className={`mb-2 ${selectedMethodId === method.pago_id.toString()
                        ? 'text-amber-600'
                        : 'text-slate-700'
                        }`}>
                        {getMethodIcon(method)}
                      </div>
                      <span className={`font-medium text-sm ${selectedMethodId === method.pago_id.toString()
                        ? 'text-amber-700'
                        : 'text-slate-700'
                        }`}>
                        {method.descripcion}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Efectivo recibido (solo si es efectivo) */}
          {isCashSelected() && (
            <div className="mb-6">
              <h3 className="font-bold text-slate-800 mb-4">Efectivo Recibido</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Monto Recibido (₲)
                </label>
                <input
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-2xl font-bold text-center mb-4"
                  placeholder="0"
                  min={order.total}
                  step="1000"
                />

                {/* Botones rápidos */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[10000, 20000, 50000, 100000, 200000, 500000].map(amount => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => handleCashButton(amount)}
                      className="p-2 bg-amber-100 hover:bg-amber-200 rounded-lg font-medium transition-colors text-sm"
                    >
                      ₲{amount.toLocaleString('es-PY')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cambio */}
              {change > 0 && (
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-emerald-700">Cambio a Entregar</p>
                      <p className="text-sm text-emerald-600">Diferencia entre recibido y total</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-emerald-600">
                        ₲{formatCurrency(change)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Resumen */}
          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Total del Pedido</span>
                <span className="font-medium">₲{formatCurrency(order.total)}</span>
              </div>
              {isCashSelected() && cashReceived && parseFloat(cashReceived) > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Recibido</span>
                    <span className="font-medium">₲{formatCurrency(cashReceived)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-300">
                    <span className="font-bold text-slate-800">Cambio</span>
                    <span className="font-bold text-emerald-600">₲{formatCurrency(change)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-medium hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={
                processing ||
                !selectedMethodId ||
                (isCashSelected() &&
                  (!cashReceived || parseFloat(cashReceived) < parseFloat(order.total)))
              }
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mx-auto"></div>
                  Procesando...
                </>
              ) : (
                'Confirmar Pago'
              )}
            </button>
          </div>

          {/* Nota informativa */}
          {!isPendingSelected() && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-700">
                  Esta acción actualizará el estado del pedido a <strong>"pagado"</strong> en el sistema.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderPaymentModal;
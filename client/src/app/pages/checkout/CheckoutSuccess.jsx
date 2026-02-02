import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Home } from 'lucide-react';
import { useOrderPersistance } from '../../../lib/hooks/useOrderPersistance';
import { useRef } from 'react';

const API_URL = "http://localhost:3000/api";

const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [pedidoInfo, setPedidoInfo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorStock, setErrorStock] = useState(null);
  const {
    resetCompleteOrder
  } = useOrderPersistance();

  const yaProcesado = useRef(false);

  useEffect(() => {
    if (yaProcesado.current) return;
    yaProcesado.current = true;

    const procesarPago = async () => {
      try {
        const queryParams = new URLSearchParams(location.search);
        const sessionId = queryParams.get('session_id');

        if (!sessionId) {
          throw new Error('Session ID no encontrado');
        }

        console.log('Verificando pago Stripe:', sessionId);

        // Verificar pago
        const verifyRes = await fetch(`${API_URL}/orders/verify_stripe_payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId })
        });

        const verifyData = await verifyRes.json();

        if (!verifyData.success) {
          throw new Error('Pago no confirmado');
        }

        console.log('Pago confirmado');

        // Recuperar pedido pendiente
        const pedidoPendiente = JSON.parse(localStorage.getItem('pedido_pendiente'));

        if (!pedidoPendiente) {
          throw new Error('No hay pedido pendiente');
        }

        // Crear pedido en backend
        const crearRes = await fetch(`${API_URL}/orders/add_order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mid: pedidoPendiente.mesa.mid,
            pago_id: pedidoPendiente.pago_id,
            eid: 1, // pendiente 
            cliente_id: null,
            total: pedidoPendiente.total,
            pagado: true,
            productos: pedidoPendiente.carrito
          })
        });

        const pedidoCreado = await crearRes.json();

        // 🚨 CLAVE
        if (!crearRes.ok) {
          throw new Error(pedidoCreado.error || 'Error al crear pedido');
        }

        console.log('Pedido creado:', pedidoCreado);

        // Guardar y limpiar
        localStorage.setItem('pedido_confirmado', JSON.stringify({
          pedidoId: pedidoCreado.order.pedido_id,
          mesa: pedidoPendiente.mesa.numero,
          total: pedidoPendiente.total
        }));

        localStorage.removeItem('pedido_pendiente');

        // SOLO SI EL PEDIDO SE CREÓ
        await fetch(`${API_URL}/tables/${pedidoPendiente.mesa.mid}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado: 'ocupada' }),
          credentials: 'include'
        });

        setPedidoInfo({
          pedidoId: pedidoCreado.order.pedido_id,
          mesa: pedidoPendiente.mesa.numero,
          total: pedidoPendiente.total
        });
        resetCompleteOrder();

      } catch (err) {
        console.error('Error:', err);
        setErrorStock(err.message || 'Ocurrió un error al crear el pedido');
      } finally {
        setCargando(false);
      }
    };

    procesarPago();
  }, [location]);

  const formatPrecio = (precio) => {
    if (!precio) return '0';
    return new Intl.NumberFormat('es-PY').format(Math.round(precio || 0));
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Cargando confirmación...</h2>
          <p className="text-gray-600">Estamos recuperando los detalles de tu pedido.</p>
        </div>
      </div>
    );
  }

  if (errorStock) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Información no disponible</h1>
            <p className="text-gray-600 mb-6">{errorStock}</p>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Volver al Menú
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Encabezado */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-white text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">¡Pago Exitoso!</h1>
            <p className="text-green-100">Tu pedido ha sido confirmado</p>
          </div>

          {/* Contenido */}
          <div className="p-6">
            <div className="text-center mb-6">
              <p className="text-gray-700 mb-6">
                Tu pago ha sido procesado exitosamente y tu pedido está siendo preparado.
              </p>

              {pedidoInfo ? (
                <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-200">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Pedido:</span>
                      <span className="font-bold">#{pedidoInfo.pedidoId}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Mesa:</span>
                      <span className="font-bold">{pedidoInfo.mesa}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Total:</span>
                      <span className="font-bold">{formatPrecio(pedidoInfo.total)} ₲</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Estado:</span>
                      <span className="font-bold text-green-600">PAGADO</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                  <p className="text-yellow-800">
                    Tu pedido fue procesado exitosamente. Presenta esta pantalla en caja si necesitas asistencia.
                  </p>
                </div>
              )}
            </div>

            {/* Información importante */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <h4 className="font-bold text-blue-800 mb-2">Información importante</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Tu pedido será llevado a tu mesa</li>
                <li>• Tiempo estimado de preparación: 15 minutos</li>
                <li>• Para consultas, contacta al personal del restaurante</li>
              </ul>
            </div>

            {/* Botón de acción */}
            <button
              onClick={() => navigate('/')}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-bold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              Volver al Menú Principal
            </button>

            {/* Mensaje de redirección */}
            <div className="text-center mt-4">
              <p className="text-sm text-gray-600">
                Serás redirigido automáticamente en unos segundos...
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Gracias por tu compra. ¡Disfruta de tu comida!
          </p>
        </div>
      </div>
    </div>
  );
}

export default CheckoutSuccess;
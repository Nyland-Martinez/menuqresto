import { useNavigate, useLocation } from 'react-router-dom';
import { XCircle, Home, RefreshCw } from 'lucide-react';

const CheckoutCancel = () => {
  const navigate = useNavigate();

  const recuperarPedido = () => {
    const datos = localStorage.getItem('pedido_pendiente');
    if (!datos) {
      alert('No hay pedidos pendientes para recuperar');
      return;
    }

    try {
      const pedidoData = JSON.parse(datos);
      
      // Guardar en sessionStorage para que HomePage lo recupere
      sessionStorage.setItem('pedido_recuperar', JSON.stringify({
        tipo: 'cancelado',
        datos: pedidoData,
        timestamp: new Date().toISOString()
      }));
      
      // Redirigir a HomePage
      navigate('/');
      
    } catch (error) {
      console.error('Error al recuperar pedido:', error);
      alert('Error al recuperar el pedido');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 p-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-white text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <XCircle className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Pago Cancelado</h1>
            <p className="text-orange-100">El proceso de pago ha sido interrumpido</p>
          </div>

          <div className="p-6">
            <div className="text-center mb-6">
              <p className="text-gray-700 mb-4">
                No se completó el pago. Tu pedido no ha sido procesado.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={recuperarPedido}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-4 rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-5 h-5" />
                Reintentar Pago
              </button>
              
              <button
                onClick={() => navigate('/')}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-bold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                Volver al Menú
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutCancel;
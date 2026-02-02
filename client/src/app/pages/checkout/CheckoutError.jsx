import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Home, Phone, Mail } from 'lucide-react';

const CheckoutError = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [errorDetalles, setErrorDetalles] = useState('');

  useEffect(() => {
    // Obtener parámetros de la URL
    const queryParams = new URLSearchParams(location.search);
    const error = queryParams.get('error');
    const sessionId = queryParams.get('session_id');
    const code = queryParams.get('code');
    
    let mensaje = 'Ocurrió un error inesperado durante el proceso de pago.';
    
    if (error) {
      mensaje = decodeURIComponent(error);
    } else if (code === 'network_error') {
      mensaje = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
    } else if (code === 'session_expired') {
      mensaje = 'La sesión de pago ha expirado. Por favor, intenta nuevamente.';
    }
    
    setErrorDetalles(mensaje);

    // Guardar log del error
    const errorLog = {
      tipo: 'stripe_checkout_error',
      mensaje: mensaje,
      sessionId: sessionId,
      timestamp: new Date().toISOString(),
      url: window.location.href
    };
    
    console.error('Error en checkout:', errorLog);
    
    // Limpiar datos pendientes
    localStorage.removeItem('pedido_pendiente');
    
  }, [location]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 p-4">
      <div className="max-w-lg mx-auto">
        {/* Card de error */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-500 to-pink-500 p-8 text-white text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Error en el Pago</h1>
            <p className="text-red-100">Algo no salió como esperábamos</p>
          </div>

          {/* Contenido */}
          <div className="p-6">
            <div className="text-center mb-6">
              <p className="text-gray-700 mb-6">
                {errorDetalles}
              </p>
              
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <p className="text-red-800 font-medium">
                  ⚠️ Por favor, no intentes pagar nuevamente inmediatamente.
                </p>
                <p className="text-sm text-red-700 mt-1">
                  Espera unos minutos o contacta al restaurante para verificar.
                </p>
              </div>
            </div>

            {/* Contacto de soporte */}
            <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
              <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Contacta al Restaurante
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-800">Teléfono: <strong>(021) 123-4567</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-800">Email: <strong>soporte@restaurante.com</strong></span>
                </div>
              </div>
              <p className="text-sm text-blue-700 mt-3">
                Proporciona este código si contactas: <code className="bg-blue-100 px-2 py-1 rounded">ERR-{Date.now().toString().slice(-6)}</code>
              </p>
            </div>

            {/* Acciones */}
            <div className="space-y-3">
              <button
                onClick={() => {
                  // Limpiar todo y redirigir
                  localStorage.clear();
                  sessionStorage.clear();
                  navigate('/');
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-bold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                Volver al Inicio
              </button>
              
              <button
                onClick={() => navigate(-1)}
                className="w-full bg-gradient-to-r from-gray-500 to-gray-600 text-white py-4 rounded-xl font-bold hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow hover:shadow-lg"
              >
                Intentar Nuevamente
              </button>
            </div>

            {/* Información técnica (solo en desarrollo) */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-mono text-sm font-bold text-gray-900 mb-2">Detalles técnicos:</h4>
                <div className="bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto">
                  <code className="text-xs">
                    URL: {window.location.href}<br/>
                    Error: {errorDetalles}<br/>
                    Time: {new Date().toISOString()}
                  </code>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Si el error persiste, intenta desde otro dispositivo o navegador.
          </p>
        </div>
      </div>
    </div>
  );
}

export default CheckoutError;
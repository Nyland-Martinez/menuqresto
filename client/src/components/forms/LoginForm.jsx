'use client'
import { act, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, sendOtp } from "../../app/api/route";
import { useAppDispatch, useAppSelector } from '../../lib/hooks';
import { setLoading, selectLoading } from '../../lib/features/users/userSlice';
import { RecoveryContext } from "../../App";
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { LogIn, Mail, Lock, ChefHat } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from '../ui/use-toast';
import { Label } from '../ui/label';
import { setUser } from '../../lib/features/users/userSlice';

const LoginForm = ({ onLogin }) => {
  const { email, setEmail } = useContext(RecoveryContext);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(selectLoading);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(setLoading(true));

    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    try {
      const result = await login(data);

      console.log("RESPUESTA BACKEND:", result);
      dispatch(setUser({
        _id: result.data.uid,
        email: result.data.email,
        nombre: result.data.nombre,
        apellido: result.data.apellido,
        activo: result.data.activo,
        role: result.data.rol,
        token: result.data.token
      }));
      console.log("ROL GUARDADO:", result.data.rol);
      // onLogin(result.token);
      toast({
        title: "¡Bienvenido!",
        description: "Inicio de sesión exitoso",
      });

      navigate(result.data.rol === 1 ? "/dashboard" : "/home");

    } catch (err) {
      toast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor.",
        variant: "destructive",
      });
      if (err.response) {
        console.log("Error del backend:", err.response.data);
        alert(err.response.data.msg);
      } else {
        // Error de red o de cliente
        console.log("Error:", err.msg);
        alert("Error al conectar con el servidor");
      }
    } finally {
      dispatch(setLoading(false));
    }
  };

  const navigateToOtp = async () => {
    if (!email) {
      return alert("Por favor ingresa tu correo");
    }

    if (!email.includes("@")) {
      return alert("Ingresa un correo válido");
    }
    
    try {
      const result = await sendOtp({ email });
      alert("Un código de recuperación fue enviado a tu correo.");
      setEmail(email);
      navigate("/otp");
    } catch (err) {
      console.error(err);
      alert("No se pudo enviar el código, intenta nuevamente.");
    }
  };

  return (
    <>
      <Helmet>
        <title>Iniciar Sesión - Sistema de Restaurante</title>
        <meta name="description" content="Inicia sesión en el sistema de gestión de restaurante" />
      </Helmet>

      <div className="min-h-screen bg-form flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 animate-pulse"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="glass-effect rounded-2xl p-8 shadow-2xl bg-white">
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4"
              >
                <ChefHat className="w-8 h-8 text-white" />
              </motion.div>
              <h1 className="text-3xl font-bold gradient-text mb-2">Bienvenido</h1>
              <p className="text-gray-600">Inicia sesión en tu cuenta</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-500">Correo Electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10 text-black placeholder:text-gray-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-500">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    className="pl-10 bg-white/5 border-white/10 text-black placeholder:text-gray-500"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-6 rounded-xl transition-all duration-300 transform hover:scale-105"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                    <span>Iniciando...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <LogIn className="w-5 h-5" />
                    <span>Iniciar Sesión</span>
                  </div>
                )}
              </Button>
            </form>

            <div className="mb-4 flex justify-between items-center">
              <label className="flex items-center text-sm text-gray-700">
                <input
                  type="checkbox"
                  id="remember"
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                Recuérdame
              </label>

              <button
                type="button"
                onClick={navigateToOtp}
                className="text-sm text-blue-600 hover:underline focus:outline-none"
              >
                ¿Olvidaste la contraseña?
              </button>
            </div>
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                ¿No tienes cuenta?{' '}
                <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                  Regístrate aquí
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LoginForm;
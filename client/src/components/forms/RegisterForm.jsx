'use client'
import { register } from "../../app/api/route";
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { UserPlus, Mail, Lock, User, ChefHat } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { toast } from '../ui/use-toast';
import { setUser } from '../../lib/features/users/userSlice';
import { useAppDispatch, useAppSelector } from '../../lib/hooks';
import { selectLoading, setLoading } from '../../lib/features/users/userSlice';

const RegisterForm = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(selectLoading);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const data = {
      nombre: formData.get("nombre"),
      apellido: formData.get("apellido"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    };

    if (data.password !== data.confirmPassword) {
      toast({
        title: "Error de validación",
        description: "Las contraseñas no coinciden",
        variant: "destructive",
      });
      return;
    }
    dispatch(setLoading(true));

    try {
      const result = await register(data);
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
      
      toast({
        title: "¡Registro exitoso!",
        description: "Cuenta creada correctamente. Ahora puedes iniciar sesión.",
      });

      setTimeout(() => navigate(result.data.rol === 1 ? "/dashboard" : "/home"), 1500);
    } catch (err) {
      toast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor. Revisa que tu backend esté funcionando.",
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

  return (
    <>
      <Helmet>
        <title>Registro - Sistema de Restaurante</title>
        <meta name="description" content="Crea tu cuenta en el sistema de gestión de restaurante" />
      </Helmet>

      <div className="min-h-screen bg-form flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-pink-600/20 to-blue-600/20 animate-pulse"></div>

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
                className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full mb-4"
              >
                <ChefHat className="w-8 h-8 text-white" />
              </motion.div>
              <h1 className="text-3xl font-bold gradient-text mb-2">Crear Cuenta</h1>
              <p className="text-gray-600">Únete a nuestro sistema</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre" className="text-gray-500">Nombre</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input id="nombre" type="text" name="nombre" placeholder="Ingrese su nombre" className="pl-10 bg-white/5 border-black/10 text-black placeholder:text-gray-500" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apellido" className="text-gray-500">Apellido</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input id="apellido" type="text" name="apellido" placeholder="Ingrese su apellido" className="pl-10 bg-white/5 border-black/10 text-black placeholder:text-gray-500" required />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-500">Correo Electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input id="email" type="email" name="email" placeholder="tu@email.com" className="pl-10 bg-white/5 border-black/10 text-black placeholder:text-gray-500" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-500">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input id="password" type="password" name="password" placeholder="••••••••" className="pl-10 bg-white/5 border-black/10 text-black placeholder:text-gray-500" required minLength={8} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gray-500">Confirmar Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input id="confirmPassword" type="password" name="confirmPassword" placeholder="••••••••" className="pl-10 bg-white/5 border-black/10 text-black placeholder:text-gray-500" required minLength={8}/>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6 rounded-xl transition-all duration-300 transform hover:scale-105"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                    <span>Registrando...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <UserPlus className="w-5 h-5" />
                    <span>Crear Cuenta</span>
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" className="text-purple-400 hover:text-purple-400 font-semibold transition-colors">
                  Inicia sesión
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default RegisterForm;
import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { RecoveryContext } from "../../App";
import { resetPassword } from "../../app/api/route";

const ResetPassword = () => {
    const { email } = useContext(RecoveryContext);
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const navigate = useNavigate();

    const handleReset = async () => {
        if (password !== confirm) {
            alert("Las contraseñas no coinciden");
            return;
        }

        if (!email) {
            alert("No se encontró el email para actualizar la contraseña.");
            return;
        }

        if (password.length < 8) {
            alert("La contraseña debe tener al menos 8 caracteres");
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/;

        if (!passwordRegex.test(password)) {
            alert("La contraseña debe contener mayúscula, minúscula, número y carácter especial");
            return;
        }

        const data = { email, password, confirmPassword: confirm };
        try {
            const result = await resetPassword(data);

            if (result.ok) {
                alert("Contraseña actualizada correctamente");
                navigate("/login");
            }
        } catch (err) {
            if (err.response) {
                console.log("Error del backend:", err.response.data);
                alert(err.response.data.msg);
            } else {
                // Error de red o de cliente
                console.log("Error:", err.msg);
                alert(err.msg || err.error);
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <div className="bg-white shadow-md rounded-lg w-full max-w-sm p-6">
                <h2 className="text-2xl font-semibold text-center mb-6">Restablecer Contraseña</h2>

                <div className="mb-4">
                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1">
                        Nueva contraseña
                    </label>
                    <input
                        type="password"
                        id="new-password"
                        placeholder="Nueva contraseña"
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="mb-6">
                    <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1">
                        Confirmar contraseña
                    </label>
                    <input
                        type="password"
                        id="confirm-password"
                        placeholder="Confirmar contraseña"
                        minLength={8}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <button
                    onClick={handleReset}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md transition-colors duration-200"
                >
                    Restablecer
                </button>
            </div>
        </div>
    );
}

export default ResetPassword;
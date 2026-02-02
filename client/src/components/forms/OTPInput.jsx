import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { sendOtp, verifyOtp } from "../../app/api/route";
import { RecoveryContext } from "../../App";

const VerifyEmail = () => {
  const { email, setEmail } = useContext(RecoveryContext);
  const [timer, setTimer] = useState(60);
  const [otpInput, setOtpInput] = useState(["", "", "", ""]);
  const [disabled, setDisabled] = useState(true);
  const navigate = useNavigate();

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otpInput];
    newOtp[index] = value;
    setOtpInput(newOtp);

    // Enfocar automáticamente el siguiente input
    if (value && index < otpInput.length - 1) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const resendOTP = async () => {
    if (disabled) return;
    try {
      await sendOtp(email);
      setDisabled(true);
      setTimer(60);
      alert("Un nuevo código fue enviado a tu correo.");
    } catch (err) {
      console.error(err);
      alert("Error al enviar el código.");
    }
  };

  useEffect(() => {
    if (!disabled) return;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setDisabled(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [disabled]);

  const verifyOTP = async () => {
    const enteredOtp = otpInput.join("").trim();
    const data = { email, otp: enteredOtp };

    try {
      const result = await verifyOtp(data);
      if (result.ok) {
        setEmail(email);
        navigate("/reset");
      } else {
        alert("Código incorrecto o expirado.");
      }
    } catch (err) {
      console.error(err);
      alert("Error al verificar el código.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-md rounded-lg w-full max-w-md p-6">
        <h2 className="text-2xl font-semibold text-center mb-4">Verificación de Email</h2>
        <p className="text-center text-gray-600 mb-6">
          Hemos enviado un código a <strong>{email}</strong>
        </p>

        <form className="text-center space-y-4">
          <div className="flex justify-center gap-3 mb-4">
            {otpInput.map((val, idx) => (
              <input
                key={idx}
                id={`otp-${idx}`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={val}
                onChange={(e) => handleChange(e.target.value, idx)}
                className="text-center text-xl font-medium border border-gray-300 rounded-md w-14 h-14 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={verifyOTP}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md transition-colors duration-200"
          >
            Verificar Código
          </button>

          <div className="text-sm text-gray-600 mt-2">
            ¿No recibiste el código?{" "}
            <span
              onClick={resendOTP}
              className={`${
                disabled ? "text-gray-400 cursor-not-allowed" : "text-blue-600 hover:underline cursor-pointer"
              }`}
            >
              {disabled ? `Reenviar en ${timer}s` : "Reenviar código"}
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default VerifyEmail;
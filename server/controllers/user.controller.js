import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { UserModel } from '../models/user.model.js'
import validator from "validator";
import { v4 as uuidv4 } from 'uuid';
import nodemailer from "nodemailer";
import { response } from 'express';
import { registrarAuditoria } from '../utils/auditoria.js';
import { ACCIONES } from '../constants/auditoria.js';
import { db } from "../config/config.db.js";

const secretKey = process.env.JWT_SECRET;

// METODOS DE SESION
// /api/users/register
const register = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { nombre, apellido, email, password, confirmPassword } = req.body;

    // Campos requeridos
    if (!nombre || !apellido || !email || !password || !confirmPassword) {
      return res.status(400).json({ ok: false, msg: "Todos los campos son requeridos" });
    }

    // Email válido
    if (!validator.isEmail(email)) {
      return res.status(400).json({ ok: false, msg: "Formato de email inválido" });
    }

    // Contraseña segura
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        ok: false,
        msg: "La contraseña debe tener al menos 8 caracteres incluyendo mayúsculas, minúsculas, números, y caracter especial"
      });
    }

    // Confirmación de contraseña
    if (password !== confirmPassword) {
      return res.status(400).json({ ok: false, msg: "Las contraseñas no coinciden" });
    }

    // Verificar si el email ya existe
    const existingUser = await UserModel.findOneByEmail(email, client);
    if (existingUser) {
      await client.query('ROLLBACK');
      return res.status(409).json({ ok: false, msg: "Email ya existe" });
    }

    // Hashear contraseña
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    //  Crear usuario con rol por defecto 
    const newUser = await UserModel.create({ nombre, apellido, email, password: hashedPassword }, client);

    //  Generar token
    const token = jwt.sign(
      { uid: newUser.uid, email: newUser.email, id_rol: newUser.id_rol },
      secretKey,
      { expiresIn: "24h" }
    );
    // Limpiar la cookie donde guardas el JWT
    res.clearCookie("userToken", {
      httpOnly: true,
      sameSite: "strict",
    });

    // Auditoría
    await registrarAuditoria({
      uid: newUser.uid,
      tabla_afectada: 'usuarios',
      id_registro_afectado: newUser.uid,
      valores_nuevos: { newUser },
      accion: ACCIONES.CREATE
    }, client);

    await client.query('COMMIT');

    //  Respuesta
    return res.status(201).json({
      ok: true,
      msg: "Usuario registrado exitosamente",
      data: {
        token,
        uid: newUser.uid,
        nombre: newUser.nombre,
        apellido: newUser.apellido,
        email: newUser.email,
        rol: newUser.id_rol,
        activo: newUser.activo
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ ok: false, msg: "Error del servidor" });
  } finally {
    client.release();
  }
};

// /api/users/session
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Faltan estos campos requeridos: email, contraseña" });
    }

    const user = await UserModel.findOneByEmail(email)
    if (!user) {
      return res.status(404).json({ ok: false, msg: "Usuario no encontrado" });
    }

    const isMatch = await bcryptjs.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({ ok: false, msg: "Contraseña incorrecta" });
    }

    const token = jwt.sign({ uid: user.uid, email: user.email, id_rol: user.id_rol },
      secretKey,
      {
        expiresIn: "24h"
      }
    )
    res.cookie('userToken', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax'
    });

    return res.json({
      ok: true,
      msg: "Inicio de sesion exitoso",
      data: {
        token, uid: user.uid, email: user.email, rol: user.id_rol, activo: user.activo, nombre: user.nombre, apellido: user.apellido
      }
    });

  } catch (error) {
    console.log(error)
    return res.status(500).json({
      ok: false,
      msg: 'Error del server'
    })
  }
}

// Controladores Basicos CRUD 
// Obtener todos los usuarios
const findAllUsers = async (req, res) => {
  try {
    const users = await UserModel.findAllUsers();
    return res.status(200).json(users)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener usuarios', details: error });
  }
};

// Crear nuevo usuario
const createUser = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { nombre, apellido, email, password, id_rol, confirmPassword } = req.body;

    // Campos requeridos
    if (!nombre || !apellido || !email || !password || !id_rol || !confirmPassword) {
      return res.status(400).json({ ok: false, msg: "Todos los campos son requeridos" });
    }

    // Email válido
    if (!validator.isEmail(email)) {
      return res.status(400).json({ ok: false, msg: "Formato de email inválido" });
    }

    // Confirmación de contraseña
    if (password !== confirmPassword) {
      return res.status(400).json({ ok: false, msg: "Contraseñas no coinciden" });
    }

    // Contraseña segura
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        ok: false,
        msg: "La contraseña debe tener al menos 8 caracteres incluyendo mayúsculas, minúsculas, números, y caracter especial"
      });
    }

    // Verificar si el email ya existe
    const existingUser = await UserModel.findOneByEmail(email, client);
    if (existingUser) {
      await client.query('ROLLBACK');
      return res.status(409).json({ ok: false, msg: "Email ya existe" });
    }

    // Hashear contraseña
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    //  Crear usuario con rol por defecto 
    const newUser = await UserModel.create({ nombre, apellido, email, password: hashedPassword, id_rol }, client);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'usuarios',
      id_registro_afectado: newUser.uid,
      valores_nuevos: { newUser },
      accion: ACCIONES.CREATE
    }, client);

    await client.query('COMMIT');

    res.status(201).json(newUser);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Error al crear usuario', details: error });
  } finally {
    client.release();
  }
};

const updateUserById = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { uid } = req.params
    const { nombre, apellido, email, id_rol } = req.body;

    // Validación 
    if (!uid || !nombre || !apellido || !email) {
      return res.status(400).json({ ok: false, msg: "Todos los campos son requeridos" });
    }

    // Email válido
    if (!validator.isEmail(email)) {
      return res.status(400).json({ ok: false, msg: "Formato de email inválido" });
    }

    const user = await UserModel.findOneByUid(uid, client);

    if (!user) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    const updatedUser = await UserModel.updateUser(uid, { nombre, apellido, email, id_rol }, client)

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'usuarios',
      id_registro_afectado: uid,
      valores_anteriores: user,
      valores_nuevos: { ...updatedUser, nombre, apellido, email, id_rol },
      accion: ACCIONES.UPDATE
    }, client);

    await client.query('COMMIT');

    return res.status(200).json({
      ok: true,
      msg: "Usuario actualizado exitosamente",
      data: {
        uid: updatedUser.uid,
        nombre: updatedUser.nombre,
        apellido: updatedUser.apellido,
        email: updatedUser.email,
        rol: updatedUser.id_rol,
        activo: updatedUser.activo
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
}

export const updatePasswordById = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { uid } = req.params;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({ msg: "Faltan algunos campos" });
    }

    const user = await UserModel.findOneByUid(uid, client);
    if (!user) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    const requester = req.user;
    console.log("Requestor role:", requester.id_rol);
    console.log("User password hash:", user.password);
    console.log("Current password input:", currentPassword);

    // Validación de contraseña actual si NO es admin
    if (requester.id_rol !== 1 && requester.uid === Number(uid)) {
      if (!currentPassword) {
        return res.status(400).json({ msg: "Contraseña actual requerida" });
      }

      const isValid = await bcryptjs.compare(currentPassword, user.password);
      if (!isValid) {
        return res.status(401).json({ msg: "Contraseña actual incorrecta" });
      }
    }

    // Validación de contraseña segura
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        ok: false,
        msg: "La contraseña debe tener al menos 8 caracteres incluyendo mayúsculas, minúsculas, números y caracter especial"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ ok: false, msg: "Contraseñas no coinciden" });
    }

    // Hashear nueva contraseña
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(newPassword, salt);

    await UserModel.updatePasswordById({ newPassword: hashedPassword, uid }, client);

    // Auditoría
    await registrarAuditoria({
      uid: requester.uid,
      tabla_afectada: 'usuarios',
      id_registro_afectado: user.uid,
      valores_anteriores: user,
      valores_nuevos: { ...user, password: hashedPassword },
      accion: ACCIONES.UPDATE
    }, client);

    await client.query('COMMIT');
    res.json({ ok: true, msg: "Contraseña actualizada correctamente" });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

const logoutUser = (req, res) => {
  try {
    // Limpiar la cookie 
    res.clearCookie("userToken", {
      httpOnly: true,
      sameSite: "strict",
    });

    return res.json({ ok: true, msg: "Logout correct" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, msg: "Error server" });
  }
};

// Eliminar un usuario por id
const annul = async (req, res) => {
  const client = await db.connect();

  try {
    await client.query('BEGIN');
    const { uid } = req.params;

    const result = await UserModel.annul(uid);

    if (!result) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'usuarios',
      id_registro_afectado: uid,
      valores_anteriores: result,
      valores_nuevos: { ...result, activo: 1 },
      accion: ACCIONES.ANULAR
    });

    await client.query('COMMIT');

    res.json({ msg: "Usuario eliminado correctamente", data: result });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: "Error al eliminar usuario" });
  } finally {
    client.release(); // SIEMPRE liberar
  }
};

// Recuperación de contraseña
const sendEmail = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("Email recibido:", req.body.email);
    const user = await UserModel.findOneByEmail(email);

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000);

    // Guardar OTP en DB
    await UserModel.updateOtp({ otp, otp_expira: expires, email });

    console.log("APP_EMAIL:", process.env.APP_EMAIL);
    console.log("APP_PASSWORD:", process.env.APP_PASSWORD ? "****" : "NO DEFINIDA");


    // Configurar transporte 
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.APP_EMAIL,
        pass: process.env.APP_PASSWORD,
      },
    });

    // Configurar mensaje
    const mail_configs = {
      from: process.env.APP_EMAIL,
      to: email,
      subject: "RECUPERACIÓN DE CONTRASEÑA",
      html: `
        <div style="font-family: Helvetica,Arial,sans-serif; line-height:1.5;">
          <h2>menuQresto</h2>
          <p>Hola,</p>
          <p>Recibimos una solicitud de recuperación de contraseña para tu cuenta.</p>
          <p>Tu código de recuperación es:</p>
          <h2 style="background:#00466a;color:#fff;width:max-content;padding:5px 15px;border-radius:4px;">${otp}</h2>
          <p>Este código es válido por 5 minutos.</p>
          <p>Si no solicitaste este cambio, ignora este mensaje.</p>
        </div>`,
    };

    // Enviar correo
    await transporter.sendMail(mail_configs);
    return res.json({ msg: "Email sent succesfuly" });
  } catch (error) {
    return res.status(500).json({ msg: "An error has occured", error: error.message, stack: error.stack });
  }
};
// Verificar código
const checkOtp = async (email, otp) => {
  const user = await UserModel.findOneByEmail(email);

  if (!user.otp || !user.otp_expira) {
    throw new Error("OTP not found or already used");
  }

  if (otp !== user.otp || new Date() > new Date(user.otp_expira)) {
    throw new Error("Invalid or expired OTP");
  }

  return user;
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await checkOtp(email, otp);

    res.json({ ok: true, msg: "OTP verified successfully", user });
  } catch (error) {
    console.error(error);
    res.status(400).json({ ok: false, msg: error.message });
  }
};

const resetPassword = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { email, password, confirmPassword } = req.body;
    const auditUid = req.user?.uid || 0;

    if (!email || !password || !confirmPassword) {
      return res.status(400).json({ msg: "Email, pasword and confirm password are required" });
    }

    const user = await UserModel.findOneByEmail(email, client);

    if (!user) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "User not found" });
    }
    // Contraseña segura
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        ok: false,
        msg: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ ok: false, msg: "Passwords do not match" });
    }

    // Hashear nueva contraseña
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    // Actualizar contraseña y limpiar OTP
    await UserModel.updatePassword({ password: hashedPassword, email }, client);

    // Auditoría
    await registrarAuditoria({
      uid: auditUid,
      tabla_afectada: 'usuarios',
      id_registro_afectado: user.uid,
      valores_anteriores: user,
      valores_nuevos: { ...user, password: hashedPassword },
      accion: ACCIONES.UPDATE
    }, client);

    await client.query('COMMIT');

    res.json({ ok: true, msg: "Password updated successfully" });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return res.status(500).json({ ok: false, msg: "An error has occured", error: error.msg, stack: error.stack });
  } finally {
    client.release();
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.uid;
    const user = await UserModel.findOneByUid(userId);
    console.log("REQ.USER:", req.user);

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    return res.json({
      ok: true,
      user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export const UserController = {
  register,
  login,
  findAllUsers,
  logoutUser,
  sendEmail,
  verifyOtp,
  resetPassword,
  updateUserById,
  createUser,
  annul,
  updatePasswordById,
  getCurrentUser
}
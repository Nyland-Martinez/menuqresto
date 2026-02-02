import { db } from '../config/config.db.js'

const create = async ({ nombre, apellido, email, password, id_rol }, client = null) => {
    let query;
    const cnx = client ?? db;

    if (id_rol) {
        query = {
            text: `
                INSERT INTO usuarios (nombre, apellido, email, password, id_rol)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING uid, nombre, apellido, email, id_rol, activo
            `,
            values: [nombre, apellido, email, password, id_rol]
        };
    } else {
        query = {
            text: `
                INSERT INTO usuarios (nombre, apellido, email, password)
                VALUES ($1, $2, $3, $4)
                RETURNING uid, nombre, apellido, email, id_rol, activo
            `,
            values: [nombre, apellido, email, password]
        };
    }

    try {
        const { rows } = await cnx.query(query);
        return rows[0];
    } catch (error) {
        console.error("Error en UserModel.create:", error.message);
        throw new Error("Cannot create user");
    }
};

const findOneByEmail = async (email, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
        SELECT uid, nombre, apellido, email, password, otp, otp_expira, id_rol FROM usuarios
        WHERE email = $1
        `,
        values: [email]
    }

    const { rows } = await cnx.query(query)
    return rows[0]
}

const findAllUsers = async () => {
    const query = {
        text: `
        SELECT uid, nombre, apellido, email, password, id_rol, activo FROM usuarios 
        `
    }

    const { rows } = await db.query(query)
    return rows
}

const findOneByUid = async (uid, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
        SELECT uid, nombre, apellido, email, password, id_rol, otp, otp_expira, activo FROM usuarios
        WHERE uid = $1
        `,
        values: [uid]
    }

    const { rows } = await cnx.query(query)
    return rows[0]
}

const updateOtp = async ({ otp, otp_expira, email }) => {
    const query = {
        text: `
            UPDATE usuarios
            SET otp = $1, otp_expira = $2
            WHERE email = $3
            RETURNING email
        `,
        values: [otp, otp_expira, email]
    }
    const { rows } = await db.query(query)
    return rows[0]
}

const updatePassword = async ({ password, email }, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
            UPDATE usuarios
            SET password = $1, otp = NULL, otp_expira = NULL
            WHERE email = $2
            RETURNING email
        `,
        values: [password, email]
    }
    const { rows } = await cnx.query(query)
    return rows[0]
}

const updatePasswordById = async ({ newPassword, uid }, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
            UPDATE usuarios
            SET password = $1
            WHERE uid = $2
            RETURNING uid
        `,
        values: [newPassword, uid]
    }
    const { rows } = await cnx.query(query)
    return rows[0]
}

const updateUser = async (uid, { nombre, apellido, email, id_rol }, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
            UPDATE usuarios
            SET nombre = $2, apellido = $3, email = $4, id_rol = $5
            WHERE uid = $1
            RETURNING *
        `,
        values: [uid, nombre, apellido, email, id_rol]
    }

    const { rows } = await cnx.query(query)
    return rows[0]
}

const annul = async (uid, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
      UPDATE usuarios
      SET activo = 1
      WHERE uid = $1 
      RETURNING *
    `,
        values: [uid],
    };

    const { rows } = await cnx.query(query);
    return rows[0];
};

export const UserModel = {
    create,
    findOneByEmail,
    findAllUsers,
    findOneByUid,
    updateOtp,
    updatePassword,
    updateUser,
    annul,
    updatePasswordById
}
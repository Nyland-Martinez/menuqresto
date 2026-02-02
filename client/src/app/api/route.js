import axios from "axios";

const myHeaders = new Headers();
myHeaders.append("Content-Type", "application/json");
const postOptions = (body) => ({ method: "POST", headers: myHeaders, credentials: 'include', redirect: 'follow', body: JSON.stringify(body) });
const API_URL = "http://localhost:3000/api";

/* Session Routes */
export async function login(data) {
    try {
        const response = await axios.post(`${API_URL}/users/session`, data, { withCredentials: true });
        return response.data;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export async function logout() {
    try {
        const response = await axios.delete(`${API_URL}/users/session`, { withCredentials: true });
        return response.data;
    } catch (error) {
        console.error("Error en logout:", error);
        throw error;
    }
}

/* User */
export async function register(data) {
    try {
        const response = await axios.post(`${API_URL}/users/register`, data, { withCredentials: true });
        return response.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
}

export async function getUsers() {
    try {
        const response = await axios.get(`${API_URL}/users/session`, { withCredentials: true });
        return response.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
}

export async function sendOtp(email) {
    try {
        const response = await axios.post(`${API_URL}/users/send_recovery_email`, email, { withCredentials: true });
        return response.data;
    }
    catch (error) {
        console.log(error);
        throw (error);
    }
}

export async function resetPassword(data) {
    try {
        const response = await axios.post(`${API_URL}/users/reset_password`, data, { withCredentials: true });
        return response.data;
    }
    catch (error) {
        console.log(error);
        throw (error);
    }
}

export async function verifyOtp(data) {
    try {
        const response = await axios.post(`${API_URL}/users/verify_otp`, data, { withCredentials: true });
        return response.data;
    }
    catch (error) {
        console.log(error);
        throw (error);
    }
}
export async function getPurchases() {
    try {
        const res = await axios.get(`${API_URL}/purchases`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getProducts() {
    try {
        const res = await axios.get(`${API_URL}/products`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getMenus() {
    try {
        const res = await axios.get(`${API_URL}/menus`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getRecipes() {
    try {
        const res = await axios.get(`${API_URL}/recipes`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getTables() {
    try {
        const res = await axios.get(`${API_URL}/tables`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getSuppliers() {
    try {
        const res = await axios.get(`${API_URL}/suppliers`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getCategories() {
    try {
        const res = await axios.get(`${API_URL}/categories`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export async function getClients() {
    try {
        const res = await axios.get(`${API_URL}/clients`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};

export const getAuditoria = async () => {
    try {
        const res = await axios.get(`${API_URL}/auth`, { withCredentials: true });
        return res.data;
    } catch (error) {
        console.log(error);
        throw (error);
    }
};
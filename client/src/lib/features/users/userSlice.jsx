import { createSlice, createSelector } from '@reduxjs/toolkit';

export const userSlice = createSlice({
  name: 'user',
  initialState: {
    _id: "",
    logged: false,
    nombre: "",
    apellido: "",
    email: "",
    activo: null,
    role: null,
    token:"",
    loading: false,
    error: "",
    success: "",
    validation: "",
  },
  reducers: {
    userLogin: (state) => {
      state.logged = true;
      state.error = "";
      state.success = "Inicio de sesión exitoso";
    },
    userLogout: (state) => {
      state.logged = false;
      state._id = "";
      state.nombre = "";
      state.apellido = "";
      state.email = "";
      state.activo = null;
      state.role = null;
      state.error = "";
      state.success = "Registro exitoso";
    },
    setUser: (state, action) => {
      state._id = action.payload._id;
      state.nombre = action.payload.nombre;
      state.apellido = action.payload.apellido;
      state.role = action.payload.role;
      state.email = action.payload.email;
      state.activo = action.payload.activo;
      state.token = action.payload.token;
      state.logged = true;
    },
    clearUser: (state) => {
      state._id = "";
      state.role = null;
      state.token = "";
      state.logged = false;
      state.error = "";
      state.success = "";
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setSuccess: (state, action) => {
      state.success = action.payload;
    },
    setValidation: (state, action) => {
      state.validation = action.payload;
    },
    clearMessages: (state) => {
      state.error = "";
      state.success = "";
      state.validation = "";
    },
  },
});

export const {
  userLogin,
  userLogout,
  setUser,
  clearUser,
  setLoading,
  setError,
  setSuccess,
  setValidation,
  clearMessages,
} = userSlice.actions;

// Selectores
export const selectLogged = (state) => state.user.logged;
export const selectRole = (state) => state.user.role;
export const selectUser = (state) => state.user;
export const selectLoading = (state) => state.user.loading;

export default userSlice.reducer;

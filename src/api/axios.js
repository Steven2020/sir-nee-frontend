import axios from "axios";

const instance = axios.create({
  // Si existe la variable en Render, la usa. Si no (tu PC), usa localhost.
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api"
});

// 1. INTERCEPTOR DE PETICIÓN
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 2. INTERCEPTOR DE RESPUESTA
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default instance;






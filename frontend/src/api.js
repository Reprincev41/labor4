import axios from "axios";
import { toast } from "react-toastify";

const api = axios.create({ baseURL: "http://localhost:8000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem("access_token");
      window.location.href = "/login";
    } else if (status === 403) {
      toast.error("Доступ запрещён");
    } else {
      toast.error(error.response?.data?.detail || "Ошибка сети");
    }
    return Promise.reject(error);
  }
);

export default api;

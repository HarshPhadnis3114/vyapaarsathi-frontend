
import axios from "axios";
import useAuthStore from "../store/authStore";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Add Token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Global Error Handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const { logout } = useAuthStore.getState();
    
    if (error.response) {
      // Global 401 handler (Unauthorized/Expired session)
      if (error.response.status === 401) {
        logout();
        if (!window.location.pathname.includes("/login")) {
          window.location.href = "/login?expired=true";
        }
      }
      
      // Handle 403 Forbidden
      if (error.response.status === 403) {
        console.error("Access Forbidden: You do not have permission.");
      }
    } else if (error.request) {
      // Network Error
      console.error("Network Error: Backend unreachable.");
    }
    
    return Promise.reject(error);
  }
);

export default API;

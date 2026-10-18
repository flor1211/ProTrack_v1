import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Request Interceptor
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("access");
    const userData = localStorage.getItem("user");

    const user = userData
        ? JSON.parse(userData)
        : null;

    if (token) {

        config.headers.Authorization = `Bearer ${token}`;
    }

    if (user?.tenant_subdomain) {
        config.headers["X-Tenant"] = user.tenant_subdomain;
    }

    return config;

});

// Response Interceptor
api.interceptors.response.use(

    (response) => response,

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry
        ) {

            originalRequest._retry = true;

            try {

                const refresh = localStorage.getItem('refresh');
                const response = await axios.post(
                    `${import.meta.env.VITE_API_URL}auth/token/refresh/`, { refresh }
                );

                const newAccess = response.data.access;
                localStorage.setItem("access", newAccess);

                originalRequest.headers.Authorization = `Bearer ${newAccess}`;

                return api(originalRequest);

            } catch (refreshError) {

                localStorage.removeItem("access");
                localStorage.removeItem("refresh");
                localStorage.removeItem("user");

                const path = window.location.pathname;

                if (path.startsWith("/supplier")) {
                    window.location.href = "/supplier/login";
                } else {
                    window.location.href = "/login";
                }

                return Promise.reject(refreshError);

            }

        }

        return Promise.reject(error);

    }

);

export default api;
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {

    const token = localStorage.getItem("access");

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    if (token) {

        config.headers.Authorization = `Bearer ${token}`;
    }

    if (user?.tenant_subdomain) {
        config.headers["X-Tenant"] = user.tenant_subdomain;
    }

    return config;

});


export default api;
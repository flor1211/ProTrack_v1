import api from "./api";

export const getUsers = async () => {
    const response = await api.get("/tenant/users/");
    return response.data;
};

export const createUser = async (userData) => {
    const response = await api.post("/auth/invite/", userData);
    return response.data;
};

export const getDepartments = async () => {
    const response = await api.get(`/tenant/departments/`);
    return response.data;
};
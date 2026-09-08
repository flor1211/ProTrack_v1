import api from "./api";

export const getDashboard = async () => {
    const response = await api.get("/superadmin/dashboard/");
    return response.data;
};

export const getTenants = async () => {
    const response = await api.get("/superadmin/tenants/");
    return response.data;
};

export const getTenant = async (tenantId) => {
    const response = await api.get(`/superadmin/tenants/${tenantId}`);
    return response.data;
};

export const updateTenant = async (tenantId, tenantData) => {
    const response = await api.patch(`/superadmin/tenants/${tenantId}/update/`, tenantData);
    return response.data;
};

export const updateTenantStatus = async (tenantId, isActive) => {
    const response = await api.patch(
        `/superadmin/tenants/${tenantId}/status/`,
        {
            is_active: isActive,
        }
    );
    return response.data;
};

export const createTenant = async (tenantData) => {
    const response = await api.post(`/superadmin/tenants/create/`, tenantData);
    return response.data;
};

export const getUsers = async () => {
    const response = await api.get(`/superadmin/users/`);
    return response.data;
};

export const getTenantDepartments = async (tenantId) => {
    const response = await api.get(`/superadmin/tenants/${tenantId}/departments/`);
    return response.data;
};

export const updateUser = async (userId, userData) => {
    const response = await api.put(`/superadmin/users/${userId}/update/`, userData);
    return response.data;
};

export const updateUserStatus = async (userId) => {
    const response = await api.patch(`/superadmin/users/${userId}/status/`);
    return response.data;
};


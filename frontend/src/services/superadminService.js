import api from "./api";

const tenantUuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const encodeTenantId = (tenantId) => {
    if (typeof tenantId !== "string" || !tenantUuidPattern.test(tenantId)) {
        throw new TypeError("A valid tenant UUID is required.");
    }
    return encodeURIComponent(tenantId);
};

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

export const uploadTenantLogo = async (tenantId, file) => {
    const safeTenantId = encodeTenantId(tenantId);
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
        `/superadmin/tenants/${safeTenantId}/logo/upload/`,
        formData
    );
    return response.data;
};

export const getTenantLogoPreview = async (tenantId) => {
    const safeTenantId = encodeTenantId(tenantId);
    const response = await api.get(
        `/superadmin/tenants/${safeTenantId}/logo/preview/`,
        { responseType: "blob" }
    );
    return response.data;
};

export const updateTenant = async (tenantId, tenantData) => {
    const response = await api.patch(`/superadmin/tenants/${tenantId}/update/`, tenantData);
    return response.data;
};

export const updateTenantStatus = async (tenantId, isActive) => {
    const response = await api.patch(`/superadmin/tenants/${tenantId}/status/`, { is_active: isActive, });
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


// Procurement Categories
export const getProcurementCategories = async () => {
    const response = await api.get("/compliance/procurement-categories/");
    return response.data;
};

export const createProcurementCategory = async (data) => {
    const response = await api.post("/compliance/procurement-categories/create/", data);
    return response.data;
};

export const updateProcurementCategory = async (id, data) => {
    const response = await api.patch(`/compliance/procurement-categories/${id}/update/`, data);
    return response.data;
};

// Knowledge Base
export const getKnowledgeBase = async () => {
    const response = await api.get(`/compliance/knowledge-base/`);
    return response.data;
};

export const updateKnowledgeBase = async (id, data) => {
    const response = await api.patch(`/compliance/knowledge-base/${id}/update/`, data);
    return response.data;
};

export const createKnowledgeBase = async (data) => {
    const response = await api.post(`/compliance/knowledge-base/create/`, data);
    return response.data;
};


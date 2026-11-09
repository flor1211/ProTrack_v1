import api from "./api";

export const getInstitutionProfile = async () => {
    const response = await api.get("/tenant/branding/");
    return response.data;
}

export const updateInstitutionProfile = async (data) => {
    const response = await api.patch("/tenant/branding/update/", data);
    return response.data;
};

export const uploadTenantLogo = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
        "/tenant/branding/logo/upload/",
        formData
    );
    return response.data;
};

export const deleteTenantLogo = async () => {
    const response = await api.delete("/tenant/branding/logo/delete/");
    return response.data;
};

export const updateMyProfile = async (data) => {
    const response = await api.patch("/tenant/profile/update/", data);
    return response.data;
};

export const getDocumentRequirements = async () => {
    const response = await api.get("/suppliers/requirements/list/");
    return response.data;
}

export const createDocumentRequirement = async (data) => {
    const response = await api.post("/suppliers/requirements/create/", data);
    return response.data;
};

export const updateDocumentRequirement = async (id, data) => {
    const response = await api.patch(`/suppliers/requirements/${id}/update/`, data);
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

// Item Categories
export const getItemCategories = async () => {
    const response = await api.get("/compliance/item-categories/");
    return response.data;
};

export const createItemCategory = async (data) => {
    const response = await api.post("/compliance/item-categories/create/", data);
    return response.data;
};

export const updateItemCategory = async (id, data) => {
    const response = await api.patch(`/compliance/item-categories/${id}/update/`, data);
    return response.data;
};

// Budget Object
export const getBudgetObjects = async () => {
    const response = await api.get("/compliance/budget-objects/");
    return response.data;
};

export const createBudgetObject = async (data) => {
    const response = await api.post("/compliance/budget-objects/create/", data);
    return response.data;
};

export const updateBudgetObject = async (id, data) => {
    const response = await api.patch(`/compliance/budget-objects/${id}/update/`, data);
    return response.data;
};


// Procurement Rule
export const getProcurementRules = async () => {
    const response = await api.get("/compliance/procurement-rules/");
    return response.data;
};

export const createProcurementRule = async (data) => {
    const response = await api.post("/compliance/procurement-rules/create/", data);
    return response.data;
};

export const updateProcurementRule = async (id, data) => {
    const response = await api.patch(`/compliance/procurement-rules/${id}/update/`, data);
    return response.data;
};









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

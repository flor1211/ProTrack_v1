import api from "./api";

export const getInstitutionProfile = async () => {
    const response = await api.get("/tenant/branding/");
    return response.data;
}

export const updateInstitutionProfile = async (data) => {
    const response = await api.patch("/tenant/branding/update/", data);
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
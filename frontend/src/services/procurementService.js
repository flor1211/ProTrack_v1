import api from "./api";

export const getCurrentApprovedAPP = () => {
    return api.get("/planning/apps/current-approved/");
};
export const getPurchaseRequests = () => {
    return api.get("/procurement/");
};

export const getPurchaseRequestDetails = (id) => {
    return api.get(`/procurement/${id}/`);
};

export const createPurchaseRequest = (data) => {
    return api.post("/procurement/create/", data);
};

export const addPurchaseRequestItem = (id, data) => {
    return api.post(`/procurement/${id}/items/`, data);
};

export const updatePurchaseRequestItem = (prId, itemId, data) => {
    return api.patch(`/procurement/${prId}/items/${itemId}/`, data);
};

export const deletePurchaseRequestItem = (prId, itemId) => {
    return api.delete(`/procurement/${prId}/items/${itemId}/delete/`);
};

export const submitPurchaseRequest = (id) => {
    return api.patch(`/procurement/${id}/submit/`);
};

export const createAndSubmitPurchaseRequest = (data) => {
    return api.post("/procurement/create-submit/", data);
};


export const getAllPurchaseRequests = () => {
    return api.get("/procurement/pr/");
};

export const getPRDetails = (id) => {
    return api.get(`/procurement/pr/${id}/`);
};

export const reviewPurchaseRequest = (id) => {
    return api.patch(`/procurement/${id}/review/`);
};

export const approvePurchaseRequest = (id) => {
    return api.patch(`/procurement/${id}/approve/`);
};

export const rejectPurchaseRequest = (id, data) => {
    return api.patch(`/procurement/${id}/reject/`, {
        data,
    });
};

export const forwardPurchaseRequest = (id) => {
    return api.patch(`/procurement/pr/${id}/send-to-bac/`);
}

// BAC MEMBER
export const recommendPurchaseRequest = (id) => {
    return api.patch(`/procurement/pr/${id}/recommend/`);
};

export const returnPurchaseRequest = (id, data) => {
    return api.patch(`/procurement/pr/${id}/return/`, data);
};

export const rejectPurchaseRequestBAC = (id, data) => {
    return api.patch(`/procurement/pr/${id}/bac-reject/`, data);
};


// Procurement Head -- AFTER BAC RECOMMEND QUOTATION
export const getAwardRecommendations = async () => {
    const response = await api.get("/rfq/recommendations/"
    );
    return response.data;
};

export const getAwardRecommendationDetails = async (rfqId) => {
    const response = await api.get(
        `/rfq/recommendations/${rfqId}/`
    );
    return response.data;
};

export const approveRecommendation = async (rfqId, data) => {
    const response = await api.post(`/rfq/${rfqId}/approve/`, data);
    return response.data;
};

export const getAwardedRFQs = async () => {
    const response = await api.get("/rfq/awarded/");
    return response.data;
};

export const getAwardedRFQDetails = async (id) => {
    const response = await api.get(`/rfq/awarded/${id}/`);
    return response.data;
};
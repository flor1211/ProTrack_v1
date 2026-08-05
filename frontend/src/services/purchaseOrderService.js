import api from "./api";

export const getPurchaseOrders = async () => {
    const response = await api.get("/purchase-orders/");
    return response.data;
};

export const generatePurchaseOrder = async (rfqId) => {
    const response = await api.post(
        `/purchase-orders/generate/${rfqId}/`
    );
    return response.data;
};

export const getPurchaseOrderDetails = async (poId) => {
    const response = await api.get(
        `/purchase-orders/${poId}/`
    );
    return response.data;
};

export const issuePurchaseOrder = async (poId) => {
    const response = await api.patch(
        `/purchase-orders/${poId}/issue/`
    );
    return response.data;
};


export const getMyPurchaseOrders = async () => {
    const response = await api.get(
        "/purchase-orders/my-purchase-orders/"
    );
    return response.data;
};

export const acceptPurchaseOrder = async (poId) => {
    const response = await api.patch(
        `/purchase-orders/${poId}/accept/`
    );
    return response.data;
};

export const rejectPurchaseOrder = async (poId) => {
    const response = await api.patch(
        `/purchase-orders/${poId}/reject/`
    );
    return response.data;
};

export const startDelivery = async (poId) => {
    const response = await api.patch(
        `/purchase-orders/${poId}/start-delivery/`
    );
    return response.data;
}

export const deliverPurchaseOrder = async (poId, data) => {
    const response = await api.patch(
        `/purchase-orders/${poId}/deliver/`, data
    );
    return response.data;
};


export const uploadPurchaseOrderDocument = async (id, data) => {
    return await api.post(
        `/purchase-orders/${id}/documents/upload/`,
        data
    );
};

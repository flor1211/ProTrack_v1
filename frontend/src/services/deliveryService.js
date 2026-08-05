import api from "./api";

export const getDeliveries = async () => {
    return await api.get("/purchase-orders/deliveries/");
};

export const getDeliveryDetails = async (id) => {
    return await api.get(`/purchase-orders/deliveries/${id}/`);
};

export const uploadPurchaseOrderDocument = async (id, data) => {
    return await api.post(
        `/purchase-orders/${id}/documents/upload/`,
        data
    );
};

export const receiveDelivery = async (id, data) => {
    return await api.patch(`/purchase-orders/deliveries/${id}/receive/`, data);
};

export const getDeliveryConfirmations = async () => {
    return await api.get("/purchase-orders/delivery-confirmations/");
};

export const getDeliveryConfirmationDetails = async (id) => {
    return await api.get(`/purchase-orders/delivery-confirmations/${id}/`);
};

export const confirmDelivery = async (id, data) => {
    return await api.patch(
        `/purchase-orders/delivery-confirmations/${id}/confirm/`,
        data
    );
};
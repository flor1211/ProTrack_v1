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


export const generateDirectAcquisitionPurchaseOrder = async (activityId, payload) => {
    const response = await api.post(
        `/purchase-orders/generate-direct-acquisition/${activityId}/`,
        payload
    );

    return response.data;
};

export const generateDirectProcurementSTIPurchaseOrder = async (activityId, data) => {
    const response = await api.post(
        `/purchase-orders/generate-direct-procurement-sti/${activityId}/`,
        data
    );

    return response.data;
};

export const generateDirectSalesPurchaseOrder = async (activityId, payload) => {
    const response = await api.post(
        `/purchase-orders/generate-direct-sales/${activityId}/`,
        payload
    );

    return response.data;
};

export const generateNegotiatedProcurementPurchaseOrder = (activityId) =>
    api.post(
        `/purchase-orders/generate-negotiated-procurement/${activityId}/`
    );

export const generateRepeatOrderPurchaseOrder = (activityId) =>
    api.post(
        `/purchase-orders/generate-repeat-order/${activityId}/`
    );

export const generateUnsolicitedOfferPurchaseOrder = (activityId) =>
    api.post(`/purchase-orders/generate-unsolicited-offer/${activityId}/`);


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

export const getSupplierPurchaseOrderDetails = async (poId) => {
    const response = await api.get(
        `/purchase-orders/my-purchase-orders/${poId}`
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

export const uploadPurchaseOrderDocument = async (id, data) => {
    return await api.post(
        `/purchase-orders/${id}/documents/upload/`,
        data
    );
};

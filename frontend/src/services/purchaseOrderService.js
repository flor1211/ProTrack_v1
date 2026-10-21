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


export const issuePurchaseOrder = async (poId, details) => {
    const response = await api.patch(
        `/purchase-orders/${poId}/issue/`,
        {
            delivery_term: details.delivery_term,
            delivery_date: details.delivery_date,
            payment_terms: details.payment_terms,
            delivery_address: details.delivery_address,
        }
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


export const downloadPurchaseOrderPdf = async (poId) => {
    const response = await api.get(
        `/purchase-orders/${poId}/download-pdf/`,
        {
            responseType: "blob",
        }
    );

    const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
    );

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `Purchase-Order-${poId}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(blobUrl);
};

export const downloadPurchaseOrderDocx = async (poId) => {
    const response = await api.get(
        `/purchase-orders/${poId}/download-docx/`,
        {
            responseType: "blob",
        }
    );

    const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        })
    );

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `Purchase-Order-${poId}.docx`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(blobUrl);
};

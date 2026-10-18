import api from "./api";

export const getRFQs = () => {
    return api.get(`/rfq/`);
};

export const getAvailablePurchaseRequests = () => {
    return api.get(`/rfq/available-prs/`);
};

export const getRFQPreview = (prId) => {
    return api.get(`/rfq/preview/${prId}/`);
};

export const createRFQ = (prId, data) => {
    return api.post(`/rfq/create/${prId}/`, data);
};

export const getRFQDetails = (prId) => {
    return api.get(`/rfq/${prId}/`);
};

export const publishRFQ = (prId) => {
    return api.patch(`/rfq/${prId}/publish/`);
};

export const getVerifiedSuppliers = (rfqId) => {
    return api.get(`/rfq/${rfqId}/verified-suppliers/`);
};

export const getDirectAcquisitionSuppliers = async () => {
    const response = await api.get(
        "/rfq/direct-acquisition/suppliers/"
    );

    return response.data;
};


export const inviteSuppliers = (rfqId, supplierIds) => {
    return api.post(
        `/rfq/${rfqId}/invite-suppliers/`,
        {
            supplier_ids: supplierIds,
        }
    );
};

export const closeRFQ = (id) => {
    return api.patch(`/rfq/${id}/close/`);
};

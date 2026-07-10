import api from "./api";

const BASE_URL = "/rfq";

export const getMyRFQs = () => {
    return api.get(`${BASE_URL}/my-rfqs/`);
};

export const getRFQDetails = (id) => {
    return api.get(`${BASE_URL}/${id}/details/`);
};

export const markRFQViewed = (id) => {
    return api.patch(`${BASE_URL}/${id}/mark-viewed/`);
};

export const downloadDocument = (id) => {
    return api.get(
        `${BASE_URL}/documents/${id}/download/`,
        {
            responseType: "blob",
        }
    );
};

export const submitQuotation = (rfqId, data) => {
    return api.post(
        `${BASE_URL}/${rfqId}/submit-quotation/`,
        data
    );
};
import api from "./api";

export const getEvaluationRFQs = () => {
    return api.get("/rfq/evaluation/");
};

export const getEvaluationRFQDetails = (id) => {
    return api.get(`/rfq/evaluation/${id}/`);
};

export const getQuotationDetails = (quotationId) => {
    return api.get(`/rfq/evaluation/quotation/${quotationId}/`);
};

export const getRFQComparison = (rfqId) => {
    return api.get(`/rfq/evaluation/${rfqId}/comparison/`);
};

export const recommendSupplier = (rfqId, data) => {
    return api.post(`/rfq/evaluation/${rfqId}/recommend/`, data);
};

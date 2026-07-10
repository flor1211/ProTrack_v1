import api from "./api";


export const getMyQuotations = () => {
    return api.get(`/rfq/supplier/quotations/`);
};

export const getQuotationDetails = (id) => {
    return api.get(`/rfq/supplier/quotations/${id}/`);
};

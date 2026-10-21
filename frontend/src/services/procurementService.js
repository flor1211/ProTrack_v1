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
    return api.patch(`/procurement/${id}/reject/`, data);
};


// PROCUREMENT ACTIVITY
export const getProcurementMethodCandidates = (prId) => {
    return api.get(`/procurement/${prId}/procurement-method-candidates/`);
};


export const recommendProcurementMethod = (prId, procurementRuleId) => {
    return api.post(
        `/procurement/${prId}/procurement-activity/recommend-method/`,
        {
            procurement_rule_id: procurementRuleId,
        }
    );
};

export const approveProcurementMethod = (prId) => {
    return api.post(`/procurement/${prId}/procurement-activity/approve-method/`);
};

export const getProcurementActivityWorkflow = (prId) => {
    return api.get(`/procurement/${prId}/procurement-activity/workflow/`);
};



export const recordNegotiatedProcurementJustification = async (prId, data) => {
    const response = await api.post(
        `/procurement/${prId}/procurement-activity/negotiated-justification/`,
        data
    );
    return response;
};

export const recordNegotiatedProcurementOffer = (prId, data) =>
    api.post(
        `/procurement/${prId}/procurement-activity/negotiated-offer/`,
        data
    );

export const approveNegotiatedProcurementAward = (prId) =>
    api.post(
        `/procurement/${prId}/procurement-activity/negotiated-award/approve/`
    );

// REPEAT ORDER
export const recordRepeatOrder = (prId, data) =>
    api.post(
        `/procurement/${prId}/procurement-activity/repeat-order/`,
        data
    );

export const approveRepeatOrder = (prId) =>
    api.post(
        `/procurement/${prId}/procurement-activity/repeat-order/approve/`
    );

// UNSOLICITED OFFER WITH BID MATCHING
export const recordUnsolicitedOriginalOffer = (prId, data) =>
    api.post(`/procurement/${prId}/procurement-activity/unsolicited-offer/original/`, data);

export const recordUnsolicitedCompetingOffer = (prId, data) =>
    api.post(`/procurement/${prId}/procurement-activity/unsolicited-offer/competing/`, data);

export const recordUnsolicitedMatchingOutcome = (prId, data) =>
    api.post(`/procurement/${prId}/procurement-activity/unsolicited-offer/matching/`, data);

export const approveUnsolicitedOfferAward = (prId) =>
    api.post(`/procurement/${prId}/procurement-activity/unsolicited-offer/award/approve/`);



// BAC MEMBER
export const startBACProcurementActivity = (prId) => {
    return api.post(`/procurement/${prId}/procurement-activity/bac/start/`);
};

export const getBACProcurementActivities = () => {
    return api.get("/procurement/procurement-activity/bac/");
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




export const downloadPurchaseRequestPdf = async (prId) => {
    const response = await api.get(
        `/procurement/pr/${prId}/download-pdf/`,
        {
            responseType: "blob",
        }
    );

    const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
    );

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `Purchase-Request-${prId}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(blobUrl);
};

export const downloadPurchaseRequestDocx = async (prId) => {
    const response = await api.get(
        `/procurement/pr/${prId}/download-docx/`,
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
    link.download = `Purchase-Request-${prId}.docx`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(blobUrl);
};

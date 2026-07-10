import api from "./api";

// BAC Member
export const getComplianceAssessment = (id) => {
    return api.get(`/compliance/pr-assessment/${id}/`);
};
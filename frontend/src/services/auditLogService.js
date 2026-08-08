import api from './api';

export const getAuditLogs = async (params = {}) => {
    return await api.get("/auditlogs/", {
        params,
    });
};

export const getAuditLogSummary = async () => {
    return await api.get("/auditlogs/summary/");
};

export const getAuditLogFilters = async () => {
    return await api.get("/auditlogs/filters/");
};
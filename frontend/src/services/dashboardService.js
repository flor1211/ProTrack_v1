import api from './api';

export const getFiscalYears = () => {
    return api.get("/planning/fiscal-years/");
};

export const getDepartmentDashboard = (fiscalYear = "") => {
    return api.get("/dashboard/department/", {
        params: fiscalYear
            ? { fiscal_year: fiscalYear }
            : {},
    });
};

export const getStaffDashboard = () => {
    return api.get("/dashboard/staff/");
};

export const getHeadDashboard = () => {
    return api.get("/dashboard/head/");
};

export const getBACDashboard = () => {
    return api.get("/dashboard/bac/");
};

export const getTenantDashboard = (fiscalYear = "") => {
    return api.get("/dashboard/tenant/", {
        params: fiscalYear
            ? { fiscal_year: fiscalYear }
            : {},
    });
};
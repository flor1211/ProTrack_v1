import api from "./api";

// Fiscal Years

export const getFiscalYears = () => {
    return api.get("/planning/fiscal-years/");
};

export const createFiscalYear = (data) => {
    return api.post("/planning/fiscal-years/create/", data);
};

export const getActiveFiscalYear = () => {
    return api.get("/planning/fiscal-years/active/");
};

export const getFiscalYearDetails = (id) => {
    return api.get(`/planning/fiscal-years/${id}/`);
}

export const closeFiscalYear = (id) => {
    return api.patch(`/planning/fiscal-years/${id}/close/`);
};

export const updateFiscalYear = (id, data) => {
    return api.patch(`/planning/fiscal-years/${id}/update/`, data);
};

// Departments

export const createDepartment = (data) => {
    return api.post("/departments/create/", data);
};

export const getDepartments = () => {
    return api.get("/departments/");
};

export const getDepartmentDetails = (id) => {
    return api.get(`/departments/${id}/`);
};

export const updateDepartment = (id, data) => {
    return api.patch(`/departments/${id}/update/`, data);
};


// Budgets


export const getDepartmentBudget = () => {
    return api.get("/planning/department-budgets/");
};


export const getDepartmentBudgets = () => {
    return api.get("/planning/department-budgets/all");
};

export const getDepartmentBudgetDetails = async (budgetId) => {
    const response = await api.get(
        `/planning/department-budgets/${budgetId}/`
    );
    return response;
};

export const createDepartmentBudget = async (data) => {
    const response = await api.post(
        "/planning/department-budgets/create/",
        data
    );

    return response;
};

export const updateDepartmentBudget = async (budgetId, data) => {
    const response = await api.patch(
        `/planning/department-budgets/${budgetId}/update/`,
        data
    );

    return response;
};

export const closeDepartmentBudget = async (budgetId) => {
    const response = await api.patch(
        `/planning/department-budgets/${budgetId}/close/`
    );

    return response;
};

// =============================
// PPMP
// =============================

export const getPPMPs = () => {
    return api.get("/planning/ppmps/");
};

export const getPPMPDetails = (id) => {
    return api.get(`/planning/ppmps/${id}/`);
};

export const createPPMP = (data) => {
    return api.post("/planning/ppmps/create/", data);
};

export const submitPPMP = (id) => {
    return api.patch(`/planning/ppmps/${id}/submit/`);
};

// =============================
// PPMP Items
// =============================

export const addPPMPItem = (ppmpId, data) => {
    return api.post(`/planning/ppmps/${ppmpId}/items/`, data);
};

export const updatePPMPItem = (itemId, data) => {
    return api.patch(
        `/planning/ppmps/items/${itemId}/update/`,
        data
    );
};

export const deletePPMPItem = (itemId) => {
    return api.delete(
        `/planning/ppmps/items/${itemId}/delete/`
    );
};

export const analyzePPMPItem = (itemId) => {
    return api.post(
        `/compliance/ppmp-item/${itemId}/analyze/`
    );
};

export const analyzeAllPPMPItem = (ppmpId) => {
    return api.post(
        `/compliance/ppmp/${ppmpId}/analyze-all/`
    );
};

export const getPPMPItemAnalysis = (itemId) => {
    return api.get(
        `/compliance/ppmp-item/${itemId}/analysis/`
    );
}


// PROCUREMENT STAFF

export const getAllPPMP = async () => {
    const response = await api.get("/planning/ppmps/all/");

    return response;
};

export const getsubmittedPPMPDetails = (id) => {
    return api.get(`/planning/ppmps/${id}/submitted`);
};


export const approveStandardizedItem = async (itemId) => {
    return api.post(
        `/planning/${itemId}/approve-standardized-item/`
    );
};

export const rejectStandardizedItem = async (itemId) => {
    return api.post(
        `/planning/${itemId}/reject-standardized-item/`
    );
};

export const getStandardizedItems = async () => {
    const response = await api.get("/planning/standardized-items/");
    return response.data;
};

export const assignStandardizedItem = async (itemId, standardizedItemId) => {
    const response = await api.post(
        `/planning/${itemId}/assign-standardized-item/`,
        {
            standardized_item_id: standardizedItemId,
        }
    );
    return response.data;
};


export const reviewPPMP = (ppmpId, data) => {
    return api.patch(
        `/planning/ppmps/${ppmpId}/review/`,
        data
    );
};


// Procurement Head

export const getreviewedPPMPDetails = (id) => {
    return api.get(`/planning/ppmps/${id}/reviewed`);
};

export const approvePPMP = (ppmpId) => {
    return api.patch(
        `/planning/ppmps/${ppmpId}/approve/`
    );
};

export const rejectPPMP = (ppmpId, data) => {
    return api.patch(
        `/planning/ppmps/${ppmpId}/reject/`,
        data
    );
};


// =========================
// APP SERVICES
// =========================

export const getAPPs = () => {
    return api.get("/planning/apps/");
};

export const getAPPDetails = (id) => {
    return api.get(`/planning/apps/${id}/`);
};

export const createAPP = (data) => {
    return api.post("/planning/apps/create/", data);
};

export const attachPPMPs = (id) => {
    return api.patch(`/planning/apps/${id}/attach-ppmps/`);
};

export const submitAPP = (id) => {
    return api.patch(`/planning/apps/${id}/submit/`);
};

// Procurement Head

export const approveAPP = (id) => {
    return api.patch(`/planning/apps/${id}/approve/`);
};

export const rejectAPP = (id, data) => {
    return api.patch(`/planning/apps/${id}/reject/`, data);
};
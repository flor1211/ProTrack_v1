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

export const approveDepartmentBudget = async (budgetId) => {
    const response = await api.patch(
        `/planning/department-budgets/${budgetId}/approve/`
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

export const downloadPPMPDocx = async (id, fiscalYear, departmentName) => {
    const response = await api.get(`/planning/ppmps/${id}/download-docx/`, {
        responseType: "blob",
    });
    const blobUrl = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = blobUrl;
    const safeDepartment = (departmentName || "Department").replace(/[^a-z0-9_-]+/gi, "_");
    link.download = `PPMP_${fiscalYear || ""}_${safeDepartment}.docx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
};

export const createPPMP = (data) => {
    return api.post("/planning/ppmps/create/", data);
};

export const submitPPMP = (id) => {
    return api.patch(`/planning/ppmps/${id}/submit/`);
};

// PPMP-level UACS Budget Categorization
export const searchUACSObjectCodes = ({ search = "", page = 1, includeSubObjectCodes = false } = {}) => (
    api.get("/compliance/uacs-object-codes/", {
        params: {
            search,
            page,
            ...(includeSubObjectCodes ? { include_sub_object_codes: "true" } : {}),
        },
    })
);

export const setPPMPUACSObjectCode = (
    ppmpId,
    selectedUacsObjectCode,
    selectedUacsSubObjectCode
) => (
    api.patch(`/planning/${ppmpId}/uacs-object-code/`, {
        selected_uacs_object_code: selectedUacsObjectCode,
        selected_uacs_sub_object_code: selectedUacsSubObjectCode,
    })
);

export const analyzePPMPUACS = (ppmpId) => (
    api.post(`/planning/${ppmpId}/analyze-uacs/`)
);

export const getPPMPUACSAnalysis = (ppmpId) => (
    api.get(`/planning/${ppmpId}/uacs-analysis/`)
);

// =============================
// PPMP Items
// =============================

export const getApprovedProducts = () => {
    return api.get("/procurement/products/");
};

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



// PROCUREMENT STAFF

// Get all PPMPs for Procurement Staff
export const getAllPPMP = async (config = {}) => {
    const response = await api.get("/planning/ppmps/all/", config);
    return response;
};

export const getPPMPDetailsProcurement = async (id, config = {}) => {
    return api.get(`/planning/ppmps/${id}/`, config);
};

// Get PPMP items that need review
export const getPPMPItemsForReview = async () => {
    const response = await api.get("/planning/ppmps/items/for-review/");
    return response;
};

// Get one PPMP item for review
export const getPPMPItemReviewDetail = async (itemId) => {
    const response = await api.get(`/planning/ppmps/items/for-review/${itemId}/`);
    return response;
};

// Run AI analysis
export const analyzePPMPItemAI = async (itemId) => {
    const response = await api.post(`/planning/ppmps/items/for-review/${itemId}/analyze/`);
    return response;
};

// Approve AI analysis
export const approvePPMPItemAI = async (itemId) => {
    const response = await api.post(`/planning/ppmps/items/for-review/${itemId}/approve/`);
    return response;
};

// Reject AI analysis
export const rejectPPMPItemAI = async (itemId, rejectionReason) => {
    const response = await api.post(
        `/planning/ppmps/items/for-review/${itemId}/reject/`,
        { rejection_reason: rejectionReason }
    );
    return response;
};

// Get active standardized items
export const getStandardizedItems = async () => {
    const response = await api.get("/planning/standardized-items/");
    return response;
};

// Manually assign a standardized item to a PPMP item
export const assignStandardizedItem = async (itemId, data) => {
    const response = await api.post(
        `/planning/${itemId}/assign-standardized-item/`, data
    );
    return response;
};



// Procurement Head
export const getPPMPDetailsHead = (id) => {
    return api.get(`/planning/ppmps/${id}/`);
};


// PROCUREMENT HEAD - PRODUCTS
export const getPendingProducts = () => {
    return api.get("/procurement/products/pending/");
};

export const approveProduct = (productId) => {
    return api.post(`/procurement/products/${productId}/approve/`);
};

export const rejectProduct = (productId, data) => {
    return api.post(`/procurement/products/${productId}/reject/`, data);
};

export const editProduct = (productId, data) => {
    return api.patch(`/procurement/products/${productId}/edit/`, data);
};

export const getProductEditOptions = () => {
    return api.get("/procurement/products/edit-options/");
};





// =========================
// APP SERVICES
// =========================

export const getAPPs = (config = {}) => {
    return api.get("/planning/apps/", config);
};

export const getAPPDetails = (id) => {
    return api.get(`/planning/apps/${id}/`);
};

export const createAPP = (data) => {
    return api.post("/planning/apps/create/", data);
};

export const attachPPMPs = (id, ppmpIds) => {
    return api.patch(`/planning/apps/${id}/attach-ppmps/`,
        ppmpIds ? { ppmp_ids: ppmpIds } : {}
    );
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

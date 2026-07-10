export const isProcurementHead = (user) => {

    return (
        user?.role === "PROCUREMENT_HEAD"
    );
};

export const isProcurementStaff = (user) => {

    return (
        user?.role === "PROCUREMENT_STAFF"
    );
};

export const canManageUsers = (user) => {

    return (
        user?.role === "PROCUREMENT_HEAD"
    );
};

export const canManageSuppliers = (user) => {

    return [

        "PROCUREMENT_HEAD",
        "PROCUREMENT_STAFF"

    ].includes(
        user?.role
    );
};

export const canManageRFQs = (user) => {

    return [

        "PROCUREMENT_HEAD",
        "PROCUREMENT_STAFF"

    ].includes(
        user?.role
    );
};

export const canApproveAwards = (user) => {

    return (
        user?.role === "PROCUREMENT_HEAD"
    );
};

export const canViewAnalytics = (user) => {

    return (
        user?.role === "PROCUREMENT_HEAD"
    );
};
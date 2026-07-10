export const getDashboardRoute = (role) => {

    switch (role) {

        case "SUPER_ADMIN":
            return "/super-admin/dashboard";

        case "TENANT_ADMIN":
            return "/tenant/dashboard";

        case "PROCUREMENT_HEAD":
            return "/head/";

        case "PROCUREMENT_STAFF":
            return "/staff/";

        case "DEPARTMENT_HEAD":
            return "/department/dashboard";

        case "BAC_MEMBER":
            return "/bac/dashboard";

        case "SUPPLIER":
            return "/supplier/dashboard";

        default:
            return "/login";
    }
};
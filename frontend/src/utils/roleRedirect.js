export const getDashboardRoute = (role) => {

    switch (role) {

        case "SUPER_ADMIN":
            return "/super-admin/dashboard";

        case "TENANT_ADMIN":
            return "/tenant-admin/dashboard";

        case "PROCUREMENT_HEAD":
            return "/procurement/dashboard";

        case "PROCUREMENT_STAFF":
            return "/procurement/dashboard";

        case "DEPARTMENT_HEAD":
            return "/department/dashboard";

        case "SUPPLIER":
            return "/supplier/dashboard";

        default:
            return "/login";
    }
};
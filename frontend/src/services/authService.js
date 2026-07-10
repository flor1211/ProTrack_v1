// src/services/authService.js

import api from "./api";

const DEMO_USERS = {
    tenantadmin: {
        access: "demo-tenant-token",
        refresh: "demo-tenant-refresh",
        user: {
            id: "demo-tenant-admin",
            username: "tenantadmin",
            email: "tenantadmin@protrack.local",
            role: "TENANT_ADMIN",
            tenant_subdomain: "demo"
        }
    },
    supplier: {
        access: "demo-supplier-token",
        refresh: "demo-supplier-refresh",
        user: {
            id: "demo-supplier",
            username: "supplier",
            email: "supplier@protrack.local",
            role: "SUPPLIER",
            tenant_subdomain: "demo",
            company_name: "Demo Supplier"
        }
    }
};

export const loginUser = async (credentials) => {
    const username = credentials?.username?.toLowerCase?.() || "";

    if (username.includes("tenant") || username.includes("admin")) {
        return DEMO_USERS.tenantadmin;
    }

    return DEMO_USERS.supplier;
};

export const loginSupplier = async (credentials) => {
    const username = credentials?.username?.toLowerCase?.() || "";

    if (username.includes("tenant") || username.includes("admin")) {
        return DEMO_USERS.tenantadmin;
    }

    return DEMO_USERS.supplier;
};


export const getCurrentUser = async () => {

    const response = await api.get(
        "auth/me/"
    );

    return response.data;
};

export const forgotPassword = async (data) => {

    const response = await api.post(
        "auth/forgot-password/", data
    );

    return response.data;

}

export const tenantAdminForgotPassword = async (data) => {

    const response = await api.post(
        "tenant-admin/forgot-password/", data
    );

    return response.data;

}

export const tenantAdminResetPassword = async (data) => {

    const response = await api.post(
        "tenant-admin/reset-password/", data
    );

    return response.data;

}

export const supplierforgotPassword = async (data) => {

    const response = await api.post(
        "auth/supplier/forgot-password/", data
    );

    return response.data;

}

export const verifyCode = async (data) => {

    const response = await api.post(
        "/auth/verify-reset-code/", data
    );

    return response.data;

}

export const resetPassword = async (data) => {

    const response = await api.post(
        "auth/reset-password/", data
    );

    return response.data;

}

export const getInvitation = async (token) => {

    const response = await api.get(
        `suppliers/invitation/${token}/`
    );

    return response.data;

}


export const activateAccount = async (token, password) => {

    const response = await api.post(
        "auth/activate/", {
        token,
        password
    }
    )

    return response.data;

}


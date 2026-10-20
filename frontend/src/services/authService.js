// src/services/authService.js

import api from "./api";

export const loginUser = async (credentials) => {

    const hostname = window.location.hostname;

    let tenantSubdomain = null;

    // Local development
    if (hostname.endsWith(".protrack.localhost")) {
        tenantSubdomain = hostname.split(".")[0];
    }

    // Prod
    else if (hostname.endsWith(".pro-track.tech")) {
        tenantSubdomain = hostname.split(".")[0];
    }

    const response = await api.post(
        "/auth/login/",
        credentials,
        {
            headers: tenantSubdomain ? { "X-Tenant": tenantSubdomain } : {},
        }
    );

    console.log("institutional");
    console.log("Tenant:", tenantSubdomain);

    return response.data;
};

export const loginSupplier = async (credentials) => {

    const response = await api.post(
        "/auth/supplier/login/",
        credentials
    );

    console.log("supplier");

    return response.data;
};

export const loginSuper = async (credentials) => {

    const response = await api.post(
        "/auth/super/login/",
        credentials
    );

    console.log("superadmin");

    return response.data;
};



export const getCurrentUser = async () => {
    const response = await api.get("/auth/me/");
    return response.data;
};

export const updateProfile = async (data) => {
    const response = await api.patch("/auth/me/update/", data);
    return response.data;
};

export const changePassword = async (data) => {
    const response = await api.patch("/auth/change-password/", data);
    return response.data;
};

export const forgotPassword = async (data) => {

    const response = await api.post(
        "/auth/forgot-password/", data
    );

    return response.data;

}

export const supplierforgotPassword = async (data) => {

    const response = await api.post(
        "/auth/supplier/forgot-password/", data
    );

    return response.data;

}

export const resendResetCode = async (data) => {
    const response = await api.post("/auth/resend-reset-code/", data);

    return response.data;
};

export const verifyCode = async (data) => {
    const response = await api.post("/auth/verify-reset-code/", data);

    return response.data;

}

export const resetPassword = async (data) => {
    const response = await api.post("/auth/reset-password/", data);

    return response.data;
}

export const getInvitation = async (token) => {

    const response = await api.get(
        `/suppliers/invitation/${token}/`
    );

    return response.data;

}


export const activateAccount = async (token, password, confirm_password) => {

    const response = await api.post(
        "/auth/activate/", { token, password, confirm_password }
    )

    return response.data;

}

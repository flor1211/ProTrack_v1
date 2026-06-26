// src/services/authService.js

import api from "./api";

export const loginUser = async (credentials) => {

    const response = await api.post(
        "/auth/login/",
        credentials
    );

    return response.data;
};

export const getCurrentUser = async () => {

    const response = await api.get(
        "/auth/me/"
    );

    return response.data;
};

export const forgotPassword = async (data) => {

    const response = await api.post(
        "/auth/forgot-password/", data
    );

    return response.data;

}

export const resetPassword = async (data) => {

    const response = await api.post(
        "/auth/reset-password/", data
    );

    return response.data;

}
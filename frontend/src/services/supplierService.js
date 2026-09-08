import api from "./api";

export const getMyProfile = async () => {

    const response = await api.get(
        "/suppliers/profile/me/"
    );

    return response.data;
};

export const updateProfile = async (data) => {

    const response = await api.patch(
        "/suppliers/profile/me/update/",
        data
    );

    return response.data;
};

export const updateLogo = async (logo_url) => {

    const response =
        await api.patch(
            "/suppliers/profile/logo/", { logo_url }
        );

    return response.data;
};

export const supplierDashboard = async () => {
    const response =await api.get("/suppliers/dashboard/");
    return response.data;
};
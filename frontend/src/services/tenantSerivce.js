import api from "./api";

export const getUsers = async () => {
    const response = await api.get("/tenant/users/");
    return response.data;
};


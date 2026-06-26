import api from "./api";

export const getRequirements = async () => {

    const response = await api.get(
        "/suppliers/requirements/"
    );

    return response.data;
};

export const getMyDocuments = async () => {

    const response = await api.get(
        "/suppliers/documents/me/"
    );

    return response.data;
};

export const uploadDocument = async (
    data
) => {

    const response = await api.post(
        "/suppliers/documents/upload/",
        data
    );

    return response.data;
};

export const getDocumentDetails =
    async (documentId) => {

        const response =
            await api.get(
                `/suppliers/documents/${documentId}/`
            );

        return response.data;
    };

export const updateDocument =
    async (documentId, data) => {

        const response =
            await api.patch(

                `/suppliers/documents/${documentId}/update/`,

                data
            );

        return response.data;
    };


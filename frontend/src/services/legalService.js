import api from "./api";

export const getLegalStatus = async () => {
    const response = await api.get("/legal/status/");
    return response.data;
};

export const acceptLegalDocument = async (documentType) => {
    const response = await api.post("/legal/accept/", {
        document_type: documentType,
    });

    return response.data;
};

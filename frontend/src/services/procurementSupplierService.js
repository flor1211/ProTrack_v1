import api from "./api";

export const getSuppliers = async () => {

    const response = await api.get(
        "/suppliers/list/"
    );

    return response.data;
};

export const getSupplierDetails = async (supplierId) => {

    const response = await api.get(
        `/suppliers/${supplierId}/`
    );

    return response.data;

};

export const getSupplierDocuments = async (supplierId) => {

    const response = await api.get(
        `/suppliers/${supplierId}/documents/`
    );

    return response.data;

}

export const getDocumentDetails = async (supplierId, documentId) => {

    const response = await api.get(
        `/suppliers/${supplierId}/documents/${documentId}/`
    );

    return response.data;

}

export const inviteSupplier = async (data) => {

    const response = await api.post(
        "/suppliers/invite/",
        data
    );

    return response.data;
};

export const getPendingDocuments = async () => {

    const response = await api.get("/supplier/documents/pending/");

    return response.data;

}

export const approvedDocument = async (documentId) => {

    const response = await api.patch(`/suppliers/documents/${documentId}/approve/`);

    return response.data

}

export const rejectDocument = async (documentId, remarks) => {

    const response = await api.patch(`/suppliers/documents/${documentId}/reject/`, { remarks });

    return response.data

}


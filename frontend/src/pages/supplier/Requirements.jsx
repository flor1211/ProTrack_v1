import { useEffect, useState } from "react";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { getRequirements, getMyDocuments, uploadDocument } from "../../services/supplierDocumentService";

import UploadDocumentModal from "../../components/supplier/modals/UploadDocumentModal";

import { uploadFile } from "../../services/uploadService";

import { Link } from "react-router-dom";

const Requirements = () => {

    const [requirements,
        setRequirements] = useState([]);

    const [documents,
        setDocuments] = useState([]);

    useEffect(() => {

        loadData();

    }, []);

    const loadData = async () => {

        try {

            const [
                requirementsRes,
                documentsRes
            ] = await Promise.all([

                getRequirements(),
                getMyDocuments()

            ]);

            setRequirements(
                requirementsRes.data
            );

            setDocuments(
                documentsRes.data
            );

        } catch (error) {

            console.error(error);
        }
    };

    const handleUploadDocument = async ({
        requirementId, documentNumber, expirationDate, file
    }) => {

        try {

            console.log("Uploading document...");

            const fileUrl = await uploadFile(file, "supplier_documents");
            console.log({
                document_number: documentNumber,
                expiration_date: expirationDate,
                file_url: fileUrl,
            });
            await uploadDocument({

                requirement_id: requirementId,
                document_number: documentNumber,
                expiration_date: expirationDate,
                file_url: fileUrl,

            })

            alert("Document uploaded successfully")

            await loadData();

        } catch (error) {
            console.error(error);

            alert(error.response?.data?.message || "Upload failed");
        }

    }

    return (

        <SupplierLayout>

            <PageHeader
                title="Requirements"
                subtitle="Manage accreditation requirements"


            />

            {/* <div className="d-flex justify-content-end mb-3">

                <button
                    className="btn btn-primary"
                    data-bs-toggle="modal"
                    data-bs-target="#uploadDocumentModal"
                >
                    Upload Document
                </button>

            </div> */}

            <div className="row">

                {
                    requirements.map(
                        (requirement) => {

                            const uploaded =
                                documents.find(

                                    doc =>
                                        doc.requirement ===
                                        requirement.id

                                );

                            return (

                                <div
                                    key={requirement.id}
                                    className="col-lg-4 mb-4"
                                >

                                    <div className="card shadow-sm h-100">

                                        <div className="card-body">

                                            <h5>
                                                {requirement.name}
                                            </h5>

                                            <p
                                                className="text-muted"
                                            >
                                                {
                                                    requirement.description
                                                }
                                            </p>

                                            <div
                                                className="mb-3"
                                            >

                                                {
                                                    uploaded && (

                                                        <div className="small text-muted mt-2">

                                                            Document Number:
                                                            {" "}
                                                            {uploaded.document_number}

                                                        </div>

                                                    )
                                                }

                                                {
                                                    uploaded ? (

                                                        uploaded.status === "APPROVED" ? (

                                                            <span className="badge bg-success">
                                                                Approved
                                                            </span>

                                                        ) : uploaded.status === "REJECTED" ? (

                                                            <span className="badge bg-danger">
                                                                Rejected
                                                            </span>

                                                        ) : (

                                                            <span className="badge bg-warning text-dark">
                                                                Pending Review
                                                            </span>

                                                        )

                                                    ) : (

                                                        <span className="badge bg-danger">
                                                            Missing
                                                        </span>

                                                    )
                                                }

                                                {
                                                    uploaded && (
                                                        <Link
                                                            to={`/supplier/documents/${uploaded.id}`}
                                                            className="btn btn-outline-primary btn-sm mt-3"
                                                        >
                                                            View Details
                                                        </Link>

                                                    )
                                                }

                                                {
                                                    !uploaded && (

                                                        <button
                                                            className="btn btn-primary btn-sm mt-3"
                                                            data-bs-toggle="modal"
                                                            data-bs-target="#uploadDocumentModal"
                                                        >
                                                            Upload Document
                                                        </button>

                                                    )
                                                }

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            );
                        }
                    )
                }

            </div>

            <UploadDocumentModal
                requirements={requirements}
                onSubmit={
                    handleUploadDocument
                }
            />

        </SupplierLayout>
    );
};

export default Requirements;
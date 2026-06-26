
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import SupplierLayout
    from "../../layouts/SupplierLayout";

import PageHeader
    from "../../components/supplier/SupplierPageHeader";

import { getDocumentDetails, updateDocument } from "../../services/supplierDocumentService";

import UpdateDocumentModal from "../../components/supplier/modals/UpdateDocumentModal";

import { uploadFile } from "../../services/uploadService";

const DocumentDetails = () => {

    const { id } = useParams();

    const [document,
        setDocument] = useState(null);

    useEffect(() => {

        loadDocument();

    }, [id]);

    const loadDocument = async () => {

        try {

            const response =
                await getDocumentDetails(id);

            setDocument(
                response.data
            );

        } catch (error) {

            console.error(error);
        }
    };

    if (!document) {

        return (

            <SupplierLayout>

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-primary"
                        role="status"
                    />

                    <p className="mt-3">
                        Loading document...
                    </p>

                </div>

            </SupplierLayout>

        );
    }

    const isPdf =
        document.file_url
            .toLowerCase()
            .includes(".pdf");


    const handleUpdateDocument = async ({
        documentNumber, file
    }) => {

        try {

            console.log("Uploading document...");

            const fileUrl = await uploadFile(file, "supplier_documents");

            await updateDocument(

                document.id,

                {
                    document_number:
                        documentNumber,

                    file_url:
                        fileUrl
                }

            );

            alert("Document updated successfully")

            await loadDocument();

        } catch (error) {
            console.error(error);

            alert(error.response?.data?.message || "Upload failed");
        }

    }

    return (

        <SupplierLayout>

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <Link
                        to="/supplier/requirements"
                        className="btn btn-outline-secondary"
                    >
                        Back
                    </Link>

                    <PageHeader
                        title="Document Details"
                        subtitle={
                            document.requirement_name
                        }
                    />

                </div>

                <div className="d-flex gap-2">

                    <a
                        href={document.file_url}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="btn btn-danger"
                    >
                        Download Document
                    </a>

                    {
                        document.status !== "PENDING" && (

                            <button
                                className="btn btn-primary"
                                data-bs-toggle="modal"
                                data-bs-target="#updateDocumentModal"
                            >
                                {
                                    document.status === "REJECTED"
                                        ? "Resubmit Document"
                                        : "Update Document"
                                }
                            </button>

                        )
                    }

                </div>

            </div>

            <div className="row">

                {/* LEFT */}

                <div className="col-lg-4">

                    <div className="card shadow-sm">

                        <div className="card-body">

                            <h5>
                                Document Information
                            </h5>

                            <hr />

                            <p>
                                <strong>
                                    Requirement
                                </strong>
                                <br />
                                {
                                    document.requirement_name
                                }
                            </p>

                            <p>
                                <strong>
                                    Document Number
                                </strong>
                                <br />
                                {
                                    document.document_number
                                }
                            </p>

                            <div className="mb-3">

                                <strong>
                                    Status
                                </strong>

                                <br />

                                {
                                    document.status === "APPROVED" ? (

                                        <span className="badge bg-success">
                                            Approved
                                        </span>

                                    ) : document.status === "REJECTED" ? (

                                        <span className="badge bg-danger">
                                            Rejected
                                        </span>

                                    ) : (

                                        <span className="badge bg-warning text-dark">
                                            Pending Review
                                        </span>

                                    )
                                }

                            </div>
                            <p>
                                <strong>
                                    Uploaded At
                                </strong>
                                <br />
                                {
                                    new Date(
                                        document.uploaded_at
                                    ).toLocaleString()
                                }
                            </p>


                            {
                                document.reviewed_by && (

                                    <p>
                                        <strong>
                                            Reviewed By
                                        </strong>
                                        <br />
                                        {
                                            document.reviewed_by
                                        }
                                    </p>

                                )
                            }

                            {
                                document.reviewed_at && (

                                    <p>
                                        <strong>
                                            Reviewed At
                                        </strong>

                                        <br />

                                        {
                                            new Date(
                                                document.reviewed_at
                                            ).toLocaleString()
                                        }
                                    </p>

                                )
                            }

                            {
                                document.remarks && (

                                    <div
                                        className="card border-warning mt-3"
                                    >

                                        <div className="card-header">

                                            Reviewer Remarks

                                        </div>

                                        <div className="card-body">

                                            {
                                                document.remarks
                                            }

                                        </div>

                                    </div>

                                )
                            }



                        </div>

                    </div>

                </div>

                {/* RIGHT */}

                <div className="col-lg-8">

                    <div className="card shadow-sm">

                        <div className="card-body">

                            <div
                                style={{
                                    height: "700px"
                                }}
                            >

                                <div className="mb-3">

                                    <h5 className="mb-0">
                                        Document Preview
                                    </h5>

                                </div>

                                {
                                    isPdf ? (

                                        <iframe
                                            src={document.file_url}
                                            title="Document Preview"
                                            style={{
                                                width: "100%",
                                                height: "700px",
                                                border: "none"
                                            }}
                                        />

                                    ) : (

                                        <img
                                            src={document.file_url}
                                            alt="Document"
                                            className="img-fluid"
                                        />

                                    )
                                }

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <UpdateDocumentModal
                document={document}
                onSubmit={handleUpdateDocument}
            />

        </SupplierLayout>
    );
};

export default DocumentDetails;
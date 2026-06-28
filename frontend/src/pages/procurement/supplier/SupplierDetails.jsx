import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import DocumentReviewModal from "../../../components/procurement/modals/DocumentReviewModal";

import {
    getSupplierDetails,
    getSupplierDocuments
} from "../../../services/procurementSupplierService";

const SupplierDetails = () => {

    const { supplierId } = useParams();

    const [selectedDocumentId, setSelectedDocumentId] = useState(null)
    const [showReviewModal, setShowReviewModal] = useState(false)

    const [supplier, setSupplier] = useState(null)
    const [documents, setDocuments] = useState([])

    useEffect(() => {

        loadData();

    }, [supplierId]);

    const loadData = async () => {

        try {
            const [supplierRes, documentRes] = await Promise.all([
                getSupplierDetails(supplierId),
                getSupplierDocuments(supplierId)
            ]);

            setSupplier(supplierRes.data);
            setDocuments(documentRes.data);

        } catch (error) {
            console.error(error);
        }

    };

    const handleReview = (documentId) => {
        setSelectedDocumentId(documentId);
        setShowReviewModal(true);
    }

    const handleCloseReview = () => {
        setShowReviewModal(false);
        setSelectedDocumentId(null);
    }

    if (!supplier) {

        return (

            <ProcurementLayout>

                <div className="text-center py-5">

                    <div className="spinner-border text-primary" />

                </div>

            </ProcurementLayout>

        );

    }

    return (

        <ProcurementLayout>

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>

                    <Link
                        to="/procurement/suppliers"
                        className="btn btn-outline-secondary mb-3"
                    >
                        ← Back
                    </Link>

                    <ProcurementPageHeader
                        title="Supplier Details"
                        subtitle={supplier.company_name}
                    />

                </div>

            </div>

            <div className="row">

                {/* LEFT */}

                <div className="col-lg-8">

                    {/* Company */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">

                                Company Information

                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">

                                        Company Name

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.company_name}

                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">

                                        Business Type

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.business_type || "-"}

                                    </div>

                                </div>

                                <div className="col-md-12">

                                    <label className="form-label text-muted">

                                        Address

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.address || "-"}

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Contact */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">

                                Contact Information

                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">

                                        Contact Person

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.contact_person}

                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">

                                        Email

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.email}

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <label className="text-muted">

                                        Mobile Number

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.mobile_number || "-"}

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <label className="text-muted">

                                        Telephone Number

                                    </label>

                                    <div className="fw-semibold">

                                        {supplier.phone_number || "-"}

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* RIGHT */}

                <div className="col-lg-4">

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-body text-center">

                            <img
                                src={supplier.logo_url}
                                className="rounded-circle mb-3"
                                style={{
                                    width: 120,
                                    height: 120,
                                    objectFit: "cover"
                                }}
                            />

                            <h5>

                                {supplier.company_name}

                            </h5>

                            <span
                                className={`badge ${supplier.verification_status === "Verified"
                                    ? "bg-success"
                                    : supplier.verification_status === "Pending"
                                        ? "bg-danger"
                                        : "bg-warning text-dark"
                                    }`}
                            >

                                {supplier.verification_status}

                            </span>

                            <div className="d-flex align-items-center gap-3 mt-2">
                                <p className="mb-0">Account Status:</p>
                                <span
                                    className={`badge ${supplier.is_active === true
                                        ? "bg-success"
                                        : supplier.is_active === false
                                            ? "bg-danger"
                                            : "bg-warning text-dark"
                                        }`}
                                >
                                    {supplier.is_active === true
                                        ? "ACTIVE"
                                        : supplier.is_active === false
                                            ? "INACTIVE"
                                            : "UNKNOWN"}
                                </span>
                            </div>


                        </div>

                    </div>

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-body">

                            <h6>

                                Profile Completion

                            </h6>

                            <div className="progress mb-2">

                                <div
                                    className="progress-bar"
                                    style={{
                                        width:
                                            `${supplier.profile_completion_percentage}%`
                                    }}
                                >

                                    {supplier.profile_completion_percentage}%

                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="card shadow-sm border-0">

                        <div className="card-body">

                            <h6>

                                Document Completion

                            </h6>

                            <div className="progress mb-2">

                                <div
                                    className="progress-bar bg-success"
                                    style={{
                                        width:
                                            `${supplier.document_completion_percentage}%`
                                    }}
                                >

                                    {supplier.document_completion_percentage}%

                                </div>

                            </div>

                            <small className="text-muted">

                                Uploaded

                                {" "}

                                {supplier.uploaded_documents_count}

                                /

                                {supplier.required_documents_count}

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {/* DOCUMENTS */}

            <div className="card shadow-sm border-0 mt-4">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Uploaded Documents

                    </h5>

                </div>

                <div className="card-body">

                    <table className="table table-hover">

                        <thead>

                            <tr>

                                <th>Requirement</th>

                                <th>Document Number</th>

                                <th>Status</th>

                                <th>Uploaded</th>

                                <th></th>

                            </tr>

                        </thead>

                        <tbody>

                            {
                                documents.map(document => (

                                    <tr key={document.id}>

                                        <td>

                                            {document.requirement_name}

                                        </td>

                                        <td>

                                            {document.document_number}

                                        </td>

                                        <td>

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

                                        </td>

                                        <td>

                                            {
                                                new Date(
                                                    document.uploaded_at
                                                ).toLocaleDateString()
                                            }

                                        </td>

                                        <td>

                                            <button
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() =>
                                                    handleReview(document.id)
                                                }
                                            >
                                                Review
                                            </button>

                                        </td>

                                    </tr>

                                ))
                            }

                        </tbody>

                    </table>

                </div>

            </div>

            <DocumentReviewModal
                supplierId={supplier.id}
                documentId={selectedDocumentId}
                show={showReviewModal}
                onClose={handleCloseReview}
                onUpdated={loadData}
            />
        </ProcurementLayout>

    );

};

export default SupplierDetails;
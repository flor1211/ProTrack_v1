import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";

import DocumentReviewModal from "../../../components/procurement/modals/DocumentReviewModal";

import {
    getSupplierDetails,
    getSupplierDocuments
} from "../../../services/procurementSupplierService";

const SupplierDetails = () => {

    const navigate = useNavigate();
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

    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
            }
        );

    };

    // ---------- shared style tokens (mirrors PRApprove) ----------
    const CRIMSON = "#7A1620";

    const fontFamily =
        "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

    const cardStyle = {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        overflow: "hidden",
    };

    const cardHeaderStyle = {
        padding: "12px 18px",
        borderBottom: "1px solid #F0F0F0",
    };

    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: CRIMSON,
        fontSize: "15px",
    };

    const labelStyle = {
        fontSize: "12px",
        color: "#7A7A7A",
        fontWeight: 500,
        display: "block",
        marginBottom: "4px",
    };

    const valueStyle = {
        fontSize: "14px",
        fontWeight: 600,
        color: "#2B2B2B",
    };

    const actionBtn = {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    };

    // ---------- badge helpers ----------
    const badgeColors = {
        secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
        warning: { bg: "#FFF4DA", color: "#B8860B" },
        info: { bg: "#E0F3F8", color: "#1E86A8" },
        success: { bg: "#E3F6E8", color: "#1E8E4C" },
        danger: { bg: "#FCE6E6", color: "#C0392B" },
    };

    const renderPill = (label, variant, size = "md") => {

        const colors = badgeColors[variant] || badgeColors.secondary;

        return (
            <span
                style={{
                    display: "inline-block",
                    padding: size === "lg" ? "7px 16px" : "5px 14px",
                    borderRadius: "20px",
                    fontSize: size === "lg" ? "13px" : "12px",
                    fontWeight: 700,
                    letterSpacing: "0.3px",
                    textTransform: "uppercase",
                    backgroundColor: colors.bg,
                    color: colors.color,
                }}
            >
                {label}
            </span>
        );

    };

    const getComplianceVariant = (status) => {
        if (status === "Verified" || status === "VERIFIED") return "success";
        if (status === "Pending" || status === "PENDING") return "warning";
        return "warning";
    };

    const getDocStatusVariant = (status) => {
        if (status === "APPROVED") return "success";
        if (status === "REJECTED") return "danger";
        return "warning";
    };

    // ---------- Back button + title row (mirrors PRApprove's PageTitleRow) ----------
    const PageTitleRow = ({ subtitle }) => (

        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
            }}
        >

            <button
                type="button"
                onClick={() => navigate("/head/suppliers")}
                style={{
                    background: "none",
                    border: "1px solid #D1D5DB",
                    borderRadius: "6px",
                    width: "34px",
                    height: "34px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                }}
            >
                <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2L2 8L8 14" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div>

                <h4
                    style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1.4rem",
                        color: "#1F2329",
                    }}
                >

                    Supplier Details

                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                    }}
                >

                    {subtitle}

                </p>

            </div>

        </div>

    );

    if (!supplier) {

        return (

            <ProcurementLayout>

                <PageTitleRow subtitle="Loading..." />

                <div style={{ textAlign: "center", padding: "60px 0" }}>

                    <div
                        className="spinner-border"
                        style={{ color: CRIMSON }}
                    />

                </div>

            </ProcurementLayout>

        );

    }

    return (

        <ProcurementLayout>

            <PageTitleRow subtitle={supplier.company_name} />

            {/* ========================= */}
            {/* Header */}
            {/* ========================= */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div style={{ padding: "18px 20px" }}>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "16px",
                        }}
                    >

                        <div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "14px",
                                    flexWrap: "wrap",
                                }}
                            >

                                <h3
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        color: "#2B2B2B",
                                        fontSize: "22px",
                                    }}
                                >

                                    {supplier.company_name}

                                </h3>

                                {renderPill(
                                    supplier.verification_status,
                                    getComplianceVariant(supplier.verification_status),
                                    "lg"
                                )}

                            </div>

                            <div style={{ color: "#9A9A9A", fontSize: "13px", fontWeight: 500, marginTop: "4px" }}>

                                Supplier Account

                            </div>

                        </div>

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                flexWrap: "wrap",
                                justifyContent: "flex-end",
                                alignItems: "center",
                            }}
                        >

                            <span
                                style={{
                                    fontSize: "13px",
                                    color: "#7A7A7A",
                                    fontWeight: 500,
                                }}
                            >
                                Account Status:
                            </span>

                            {renderPill(
                                supplier.is_active === true
                                    ? "ACTIVE"
                                    : supplier.is_active === false
                                        ? "INACTIVE"
                                        : "UNKNOWN",
                                supplier.is_active === true
                                    ? "success"
                                    : supplier.is_active === false
                                        ? "danger"
                                        : "warning"
                            )}

                        </div>

                    </div>

                </div>

            </div>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "7fr 3fr",
                    gap: "20px",
                    alignItems: "stretch",
                    marginBottom: "20px",
                }}
            >

                {/* ===================================== */}
                {/* Company Information */}
                {/* ===================================== */}

                <div style={{ ...cardStyle, display: "flex", flexDirection: "column" }}>

                    <div style={cardHeaderStyle}>

                        <h5 style={cardTitleStyle}>

                            Company Information

                        </h5>

                    </div>

                    <div style={{ padding: "16px 18px", flex: 1 }}>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "14px",
                            }}
                        >

                            <div>

                                <span style={labelStyle}>
                                    Company Name
                                </span>

                                <div style={valueStyle}>

                                    {supplier.company_name}

                                </div>

                            </div>

                            <div>

                                <span style={labelStyle}>
                                    Business Type
                                </span>

                                <div style={valueStyle}>

                                    {supplier.business_type || "-"}

                                </div>

                            </div>

                            <div style={{ gridColumn: "1 / -1" }}>

                                <span style={labelStyle}>
                                    Address
                                </span>

                                <div style={valueStyle}>

                                    {supplier.address || "-"}

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* ===================================== */}
                {/* Avatar / Profile Snapshot */}
                {/* ===================================== */}

                <div style={{ ...cardStyle, display: "flex", flexDirection: "column" }}>

                    <div
                        style={{
                            padding: "16px 18px",
                            textAlign: "center",
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >

                        <img
                            src={supplier.logo_url}
                            alt={supplier.company_name}
                            style={{
                                width: 72,
                                height: 72,
                                objectFit: "cover",
                                borderRadius: "50%",
                                border: "3px solid #F0F0F0",
                                marginBottom: "10px",
                            }}
                        />

                        <h5
                            style={{
                                fontWeight: 700,
                                color: "#2B2B2B",
                                margin: "0 0 8px 0",
                                fontSize: "15px",
                            }}
                        >

                            {supplier.company_name}

                        </h5>

                        {renderPill(
                            supplier.verification_status,
                            getComplianceVariant(supplier.verification_status)
                        )}

                    </div>

                </div>

                {/* ===================================== */}
                {/* Contact Information */}
                {/* ===================================== */}

                <div style={{ ...cardStyle, display: "flex", flexDirection: "column" }}>

                    <div style={cardHeaderStyle}>

                        <h5 style={cardTitleStyle}>

                            Contact Information

                        </h5>

                    </div>

                    <div style={{ padding: "16px 18px", flex: 1 }}>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "14px",
                            }}
                        >

                            <div>

                                <span style={labelStyle}>
                                    Contact Person
                                </span>

                                <div style={valueStyle}>

                                    {supplier.contact_person}

                                </div>

                            </div>

                            <div>

                                <span style={labelStyle}>
                                    Email
                                </span>

                                <div style={valueStyle}>

                                    {supplier.email}

                                </div>

                            </div>

                            <div>

                                <span style={labelStyle}>
                                    Mobile Number
                                </span>

                                <div style={valueStyle}>

                                    {supplier.mobile_number || "-"}

                                </div>

                            </div>

                            <div>

                                <span style={labelStyle}>
                                    Telephone Number
                                </span>

                                <div style={valueStyle}>

                                    {supplier.phone_number || "-"}

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* ===================================== */}
                {/* Completion */}
                {/* ===================================== */}

                <div style={{ ...cardStyle, display: "flex", flexDirection: "column" }}>

                    <div style={cardHeaderStyle}>

                        <h5 style={cardTitleStyle}>

                            Completion

                        </h5>

                    </div>

                    <div style={{ padding: "16px 18px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>

                        <div style={{ marginBottom: "14px" }}>

                            <div
                                style={{
                                    fontSize: "13px",
                                    fontWeight: 600,
                                    color: "#2B2B2B",
                                    marginBottom: "6px",
                                }}
                            >

                                Profile

                            </div>

                            <div
                                style={{
                                    height: "8px",
                                    borderRadius: "20px",
                                    backgroundColor: "#F1F1F1",
                                    overflow: "hidden",
                                }}
                            >

                                <div
                                    style={{
                                        height: "100%",
                                        width: `${supplier.profile_completion_percentage}%`,
                                        backgroundColor: CRIMSON,
                                        borderRadius: "20px",
                                    }}
                                />

                            </div>

                            <div
                                style={{
                                    marginTop: "6px",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                    color: "#2B2B2B",
                                }}
                            >

                                {supplier.profile_completion_percentage}% Complete

                            </div>

                        </div>

                        <hr
                            style={{
                                border: "none",
                                borderTop: "1px solid #F0F0F0",
                                margin: "0 0 14px 0",
                            }}
                        />

                        <div>

                            <div
                                style={{
                                    fontSize: "13px",
                                    fontWeight: 600,
                                    color: "#2B2B2B",
                                    marginBottom: "6px",
                                }}
                            >

                                Document

                            </div>

                            <div
                                style={{
                                    height: "8px",
                                    borderRadius: "20px",
                                    backgroundColor: "#F1F1F1",
                                    overflow: "hidden",
                                }}
                            >

                                <div
                                    style={{
                                        height: "100%",
                                        width: `${supplier.document_completion_percentage}%`,
                                        backgroundColor: CRIMSON,
                                        borderRadius: "20px",
                                    }}
                                />

                            </div>

                            <div
                                style={{
                                    marginTop: "6px",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                    color: "#2B2B2B",
                                }}
                            >

                                {supplier.document_completion_percentage}% Complete

                            </div>

                            <div
                                style={{
                                    marginTop: "4px",
                                    fontSize: "11px",
                                    color: "#9A9A9A",
                                }}
                            >

                                Uploaded {supplier.uploaded_documents_count}/{supplier.required_documents_count}

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* ===================================== */}
            {/* Uploaded Documents */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div
                    style={{
                        ...cardHeaderStyle,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >

                    <h5 style={cardTitleStyle}>

                        Uploaded Documents

                    </h5>

                    <span
                        style={{
                            display: "inline-block",
                            padding: "5px 14px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.3px",
                            backgroundColor: CRIMSON,
                            color: "#FFFFFF",
                        }}
                    >

                        {documents.length} Document
                        {documents.length !== 1 ? "s" : ""}

                    </span>

                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <colgroup>
                            <col style={{ width: "22%" }} />
                            <col style={{ width: "20%" }} />
                            <col style={{ width: "18%" }} />
                            <col style={{ width: "18%" }} />
                            <col style={{ width: "22%" }} />
                        </colgroup>

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Requirement</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Document Number</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Status</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Uploaded</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Action</th>

                            </tr>

                        </thead>

                        {documents.length === 0 ? (

                            <tbody>
                                <tr>
                                    <td colSpan="5" className="text-center py-5 text-muted">
                                        No Documents Uploaded
                                        <div style={{ fontSize: "13px", marginTop: "4px" }}>
                                            This supplier has not uploaded any documents yet.
                                        </div>
                                    </td>
                                </tr>
                            </tbody>

                        ) : (

                            <tbody>

                                {documents.map((document) => (

                                    <tr key={document.id}>

                                        <td className="ps-3 fw-semibold" style={{ color: "#2B2B2B" }}>

                                            {document.requirement_name}

                                        </td>

                                        <td>

                                            {document.document_number}

                                        </td>

                                        <td className="text-center">

                                            {renderPill(
                                                document.status === "APPROVED"
                                                    ? "Approved"
                                                    : document.status === "REJECTED"
                                                        ? "Rejected"
                                                        : "Pending Review",
                                                getDocStatusVariant(document.status)
                                            )}

                                        </td>

                                        <td className="text-center">

                                            {formatDate(document.uploaded_at)}

                                        </td>

                                        <td className="text-end" style={{ paddingRight: "18px" }}>

                                            <button
                                                style={actionBtn}
                                                onClick={() => handleReview(document.id)}
                                            >
                                                Review Details
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        )}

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
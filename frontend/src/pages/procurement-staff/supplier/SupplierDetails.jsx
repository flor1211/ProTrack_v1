import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";

import DocumentReviewModal from "../../../components/procurement/modals/DocumentReviewModal";

import {
    getSupplierDetails,
    getSupplierDocuments
} from "../../../services/procurementSupplierService";

/* ---------- Design tokens (same as the RFQ pages) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack - matches Bootstrap's default so cards, tables,
   and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Card + typography styles (layout unchanged, fonts match RFQ pages) ---------- */
const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    border: "1px solid #F0F0F0",
    overflow: "hidden",
};

const cardHeaderStyle = {
    padding: "14px 18px",
    borderBottom: "1px solid #F0F0F0",
};

/* Same as the RFQ section titles: bold crimson, default size */
const cardTitleStyle = {
    margin: 0,
    fontWeight: 700,
    color: CRIMSON,
    fontSize: "1rem",
    fontFamily,
};

/* Same as the RFQ InfoField label: small, uppercase, bold, muted */
const labelStyle = {
    display: "block",
    marginBottom: "4px",
    fontSize: "0.875em",
    fontWeight: 700,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    color: MUTED,
    fontFamily,
};

/* Same as the RFQ InfoField value: bold black, default size */
const valueStyle = {
    fontSize: "1rem",
    fontWeight: 700,
    lineHeight: 1.6,
    color: "#000000",
    wordBreak: "break-word",
    fontFamily,
};

/* ---------- Pills (same bootstrap pill as the RFQ pages) ---------- */
const badgeColors = {
    secondary: { bg: "#EAEAEA", color: "#555555" },
    warning: { bg: "#FFF3CD", color: "#8A6D00" },
    info: { bg: "#E0F3F8", color: "#1E6F86" },
    success: { bg: "#E6F4EA", color: "#1E7E34" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
};

const titleCase = (value) =>
    String(value || "-")
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

const renderPill = (label, variant) => {

    const colors = badgeColors[variant] || badgeColors.secondary;

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: colors.bg,
                color: colors.color,
                fontWeight: 600,
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
                fontFamily,
            }}
        >
            {label}
        </span>
    );

};

const getComplianceVariant = (status) => {
    if (status === "Verified" || status === "VERIFIED") return "success";
    return "warning";
};

const getDocStatusVariant = (status) => {
    if (status === "APPROVED") return "success";
    if (status === "EXPIRED" || status === "REJECTED") return "danger";
    return "warning";
};


const getLocalDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const isDocumentExpired = (document) =>
    document?.status === "EXPIRED" ||
    Boolean(
        document?.expiration_date &&
        document.expiration_date < getLocalDateString()
    );

const getEffectiveDocumentStatus = (document) =>
    isDocumentExpired(document) ? "EXPIRED" : document?.status;


const getAccountLabel = (isActive) =>
    isActive === true ? "Active" : isActive === false ? "Inactive" : "Unknown";

const getAccountVariant = (isActive) =>
    isActive === true ? "success" : isActive === false ? "danger" : "warning";

/* Letter month, same as the RFQ pages */
const formatDate = (date) => {

    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleDateString(
        "en-US",
        {
            year: "numeric",
            month: "long",
            day: "numeric",
        }
    );

};

const formatDateOnly = (date) => {
    if (!date) return "No expiration date";
    const match = String(date).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const parsed = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";
    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

/* Progress block used in the Completion card */
const ProgressRow = ({ label, percent, caption }) => (

    <div>

        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: "6px",
            }}
        >

            <span style={{ ...labelStyle, display: "inline", marginBottom: 0 }}>
                {label}
            </span>

            <span
                style={{
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    color: "#000000",
                    fontFamily,
                }}
            >
                {percent}%
            </span>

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
                    width: `${percent}%`,
                    backgroundColor: CRIMSON,
                    borderRadius: "20px",
                }}
            />

        </div>

        {caption && (
            <div
                style={{
                    marginTop: "6px",
                    fontSize: "0.8rem",
                    color: MUTED,
                    fontFamily,
                }}
            >
                {caption}
            </div>
        )}

    </div>

);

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
                onClick={() => navigate("/staff/suppliers")}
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
                        fontFamily,
                    }}
                >

                    Supplier Details
                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                        fontFamily,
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

            <div style={{ fontFamily }}>

                <PageTitleRow subtitle={supplier.company_name} />

                {/* Summary card */}
                <div style={{ ...cardStyle, marginBottom: "20px" }}>

                    <div style={{ padding: "18px 20px" }}>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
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
                                            color: INK,
                                            fontSize: "1.4rem",
                                            fontFamily,
                                        }}
                                    >

                                        {supplier.company_name}

                                    </h3>

                                    {renderPill(
                                        titleCase(supplier.verification_status),
                                        getComplianceVariant(supplier.verification_status)
                                    )}

                                </div>

                                <div
                                    style={{
                                        color: MUTED,
                                        fontSize: "0.88rem",
                                        marginTop: "4px",
                                        fontFamily,
                                    }}
                                >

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

                                <span style={{ ...labelStyle, display: "inline", marginBottom: 0 }}>
                                    Account Status
                                </span>

                                {renderPill(
                                    getAccountLabel(supplier.is_active),
                                    getAccountVariant(supplier.is_active)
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
                                    gap: "16px",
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
                                    color: INK,
                                    margin: "0 0 8px 0",
                                    fontSize: "1rem",
                                    fontFamily,
                                }}
                            >

                                {supplier.company_name}

                            </h5>

                            {renderPill(
                                titleCase(supplier.verification_status),
                                getComplianceVariant(supplier.verification_status)
                            )}

                        </div>

                    </div>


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
                                    gap: "16px",
                                }}
                            >

                                <div>

                                    <span style={labelStyle}>
                                        Contact Person
                                    </span>

                                    <div style={valueStyle}>

                                        {supplier.contact_person || "-"}

                                    </div>

                                </div>

                                <div>

                                    <span style={labelStyle}>
                                        Email
                                    </span>

                                    <div style={valueStyle}>

                                        {supplier.email || "-"}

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

                    <div style={{ ...cardStyle, display: "flex", flexDirection: "column" }}>

                        <div style={cardHeaderStyle}>

                            <h5 style={cardTitleStyle}>

                                Completion

                            </h5>

                        </div>

                        <div style={{ padding: "16px 18px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>

                            <div style={{ marginBottom: "14px" }}>

                                <ProgressRow
                                    label="Profile"
                                    percent={supplier.profile_completion_percentage ?? 0}
                                />

                            </div>

                            <hr
                                style={{
                                    border: "none",
                                    borderTop: "1px solid #F0F0F0",
                                    margin: "0 0 14px 0",
                                }}
                            />

                            <ProgressRow
                                label="Document"
                                percent={supplier.document_completion_percentage ?? 0}
                                caption={`Uploaded ${supplier.uploaded_documents_count}/${supplier.required_documents_count}`}
                            />

                        </div>

                    </div>

                </div>

                {/* Uploaded documents */}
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
                            className="badge rounded-pill px-3 py-2"
                            style={{
                                backgroundColor: CRIMSON,
                                color: "#FFFFFF",
                                fontWeight: 600,
                                fontSize: "0.75rem",
                                whiteSpace: "nowrap",
                                fontFamily,
                            }}
                        >

                            {documents.length} Document
                            {documents.length !== 1 ? "s" : ""}

                        </span>

                    </div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <colgroup>
                                <col style={{ width: "20%" }} />
                                <col style={{ width: "18%" }} />
                                <col style={{ width: "17%" }} />
                                <col style={{ width: "17%" }} />
                                <col style={{ width: "15%" }} />
                                <col style={{ width: "13%" }} />
                            </colgroup>

                            <thead>

                                <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-nowrap" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Requirement</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-nowrap" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Document Number</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-nowrap text-center" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Status</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-nowrap text-center" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Expires On</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-nowrap text-center" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Uploaded</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-nowrap text-center" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Action</th>

                                </tr>

                            </thead>

                            {documents.length === 0 ? (

                                <tbody>
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">
                                            <div className="fw-bold" style={{ color: "#3A3A3A" }}>
                                                No documents uploaded
                                            </div>
                                            <div className="small">
                                                This supplier has not uploaded any documents yet.
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>

                            ) : (

                                <tbody>

                                    {documents.map((document) => (

                                        <tr key={document.id}>

                                            <td className="ps-3 fw-semibold">

                                                {document.requirement_name}

                                            </td>

                                            <td>

                                                {document.document_number}

                                            </td>

                                            <td className="text-center">

                                                {(() => {
                                                    const effectiveStatus = getEffectiveDocumentStatus(document);
                                                    return renderPill(
                                                        effectiveStatus === "APPROVED"
                                                            ? "Approved"
                                                            : effectiveStatus === "REJECTED"
                                                                ? "Rejected"
                                                                : effectiveStatus === "EXPIRED"
                                                                    ? "Expired"
                                                                    : "Pending Review",
                                                        getDocStatusVariant(effectiveStatus)
                                                    );
                                                })()}

                                            </td>

                                            <td className="text-center text-nowrap">
                                                <span style={{
                                                    color: isDocumentExpired(document) ? "#C0392B" : INK,
                                                    fontWeight: isDocumentExpired(document) ? 700 : 500,
                                                }}>
                                                    {formatDateOnly(document.expiration_date)}
                                                </span>
                                            </td>

                                            <td className="text-center text-nowrap">

                                                {formatDate(document.uploaded_at)}

                                            </td>

                                            <td className="text-center">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm"
                                                    onClick={() => handleReview(document.id)}
                                                    style={{
                                                        backgroundColor: CRIMSON,
                                                        color: "#fff",
                                                        borderRadius: "6px",
                                                        padding: "0.35rem 1.0rem",
                                                        fontSize: "0.8rem",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    REVIEW DETAILS
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            )}

                        </table>

                    </div>

                </div>

            </div>

            <DocumentReviewModal
                tenantTheme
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

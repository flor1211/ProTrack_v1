import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";

import DocumentReviewModal from "../../../components/procurement/modals/DocumentReviewModal";

import {
    getSupplierDetails,
    getSupplierDocuments
} from "../../../services/procurementSupplierService";

/* Route of the supplier list page. Change here if your route differs. */
const SUPPLIER_LIST_ROUTE = "/head/suppliers";

/* ---------- Design tokens (same as RFQDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    smallBtn: {
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
    },
};

/* ---------- Status palettes (same colors as RFQDetails) ---------- */
const pillColors = {
    success: { bg: "#E6F4EA", color: "#1E7E34" },
    warning: { bg: "#FFF3CD", color: "#8A6D00" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    info: { bg: "#E0F3F8", color: "#1E6F86" },
    secondary: { bg: "#EAEAEA", color: "#555555" },
};

const toTitleCase = (value) =>
    String(value || "Unknown")
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getComplianceVariant = (status) => {
    if (status === "Verified" || status === "VERIFIED") return "success";
    if (status === "Pending" || status === "PENDING") return "warning";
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


/* ---------- Helpers ---------- */
/* Letter month, same as the other pages */
const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const formatDateOnly = (date) => {
    if (!date) return "No expiration date";

    // Parse YYYY-MM-DD as a local date to avoid timezone day shifts.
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

/* ---------- Shared UI pieces ---------- */
const StatusBadge = ({ label, variant = "secondary" }) => {
    const colors = pillColors[variant] || pillColors.secondary;

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: colors.bg,
                color: colors.color,
                fontWeight: 600,
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
            }}
        >
            {label}
        </span>
    );
};

const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        title="Back"
        style={{
            background: "none",
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
        }}
    >
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Supplier Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Review the supplier profile, compliance status and submitted documents.
            </p>
        </div>
    </div>
);

const InfoField = ({ label, children, cols = "col-md-6", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED, fontFamily }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{
                color: "#000000",
                lineHeight: 1.6,
                overflowWrap: "anywhere",
                fontFamily,
            }}
        >
            {children}
        </div>
    </div>
);

const SectionHeader = ({ title, right }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
    >
        <span className="fw-bold" style={{ fontFamily }}>{title}</span>
        {right}
    </div>
);

const InfoCard = ({ title, right, children }) => (
    <div
        className="border rounded h-100"
        style={{ fontFamily, backgroundColor: "#ffffff" }}
    >
        <SectionHeader title={title} right={right} />
        <div className="px-4 pb-3 pt-2">
            <div className="row g-4">{children}</div>
        </div>
    </div>
);

const Th = ({ children, className = "", style = {} }) => (
    <th
        className={`text-uppercase small fw-semibold py-3  ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", ...style }}
    >
        {children}
    </th>
);

const ProgressRow = ({ label, percentage, footnote }) => (
    <div>
        <div
            className="text-uppercase small fw-bold mb-2"
            style={{ letterSpacing: "0.5px", color: MUTED, fontFamily }}
        >
            {label}
        </div>

        <div
            style={{
                height: "8px",
                borderRadius: "20px",
                backgroundColor: "#EAEAEA",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    height: "100%",
                    width: `${Number(percentage || 0)}%`,
                    backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                    borderRadius: "20px",
                }}
            />
        </div>

        <div
            className="fw-bold mt-2"
            style={{ fontSize: "0.85rem", color: INK, fontFamily }}
        >
            {percentage}% Complete
        </div>

        {footnote && (
            <div
                className="small mt-1"
                style={{ color: MUTED, fontFamily }}
            >
                {footnote}
            </div>
        )}
    </div>
);

/* ---------- Page ---------- */
const SupplierDetails = () => {

    const navigate = useNavigate();
    const { supplierId } = useParams();

    const [selectedDocumentId, setSelectedDocumentId] = useState(null)
    const [showReviewModal, setShowReviewModal] = useState(false)

    const [supplier, setSupplier] = useState(null)
    const [documents, setDocuments] = useState([])

    const goBack = () => navigate(SUPPLIER_LIST_ROUTE);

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

    /* ---------- Loading ---------- */
    if (!supplier) {

        return (

            <ProcurementLayout>

                <PageTitle onBack={goBack} />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            style={{ color: CRIMSON }}
                        />
                    </div>
                </div>

            </ProcurementLayout>

        );

    }

    /* ---------- Derived data ---------- */
    const accountLabel =
        supplier.is_active === true
            ? "Active"
            : supplier.is_active === false
                ? "Inactive"
                : "Unknown";

    const accountVariant =
        supplier.is_active === true
            ? "success"
            : supplier.is_active === false
                ? "danger"
                : "warning";

    const complianceVariant = getComplianceVariant(supplier.verification_status);

    return (

        <ProcurementLayout>

            <PageTitle onBack={goBack} />

            {/* Summary card (company, verification status + account status) */}
            <div
                style={{
                    ...styles.statCard,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "16px",
                }}
            >

                <div>

                    <div className="d-flex align-items-center gap-3 flex-wrap">

                        <h3
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                        >
                            {supplier.company_name}
                        </h3>

                        <StatusBadge
                            label={toTitleCase(supplier.verification_status)}
                            variant={complianceVariant}
                        />

                    </div>

                    <p
                        className="mb-0 mt-1"
                        style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}
                    >
                        Supplier Account
                    </p>

                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">

                    <span
                        className="text-uppercase small fw-bold"
                        style={{ letterSpacing: "0.5px", color: MUTED, fontFamily }}
                    >
                        Account Status
                    </span>

                    <StatusBadge label={accountLabel} variant={accountVariant} />

                </div>

            </div>

            {/* Profile grid */}
            <div
                className="supplier-details-grid"
                style={{
                    display: "grid",
                    gridTemplateColumns: "7fr 3fr",
                    gap: "16px",
                    alignItems: "stretch",
                    marginBottom: "24px",
                }}
            >

                {/* Company Information */}
                <InfoCard title="Company Information">

                    <InfoField label="Company Name">
                        {supplier.company_name || "-"}
                    </InfoField>

                    <InfoField label="Business Type">
                        {supplier.business_type || "-"}
                    </InfoField>

                    <InfoField label="Address" cols="col-12" plain>
                        {supplier.address || "-"}
                    </InfoField>

                </InfoCard>

                {/* Avatar / Profile Snapshot */}
                <div
                    className="border rounded h-100"
                    style={{ fontFamily, backgroundColor: "#ffffff" }}
                >

                    <div
                        className="px-4 py-4"
                        style={{
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            textAlign: "center",
                            gap: "10px",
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
                                border: `3px solid ${BORDER}`,
                            }}
                        />

                        <div
                            className="fw-bold"
                            style={{ color: INK, fontSize: "1rem", lineHeight: 1.4 }}
                        >
                            {supplier.company_name}
                        </div>

                        <StatusBadge
                            label={toTitleCase(supplier.verification_status)}
                            variant={complianceVariant}
                        />

                    </div>

                </div>

                {/* Contact Information */}
                <InfoCard title="Contact Information">

                    <InfoField label="Contact Person">
                        {supplier.contact_person || "-"}
                    </InfoField>

                    <InfoField label="Email">
                        {supplier.email || "-"}
                    </InfoField>

                    <InfoField label="Mobile Number">
                        {supplier.mobile_number || "-"}
                    </InfoField>

                    <InfoField label="Telephone Number">
                        {supplier.phone_number || "-"}
                    </InfoField>

                </InfoCard>

                {/* Completion */}
                <div
                    className="border rounded h-100"
                    style={{ fontFamily, backgroundColor: "#ffffff" }}
                >

                    <SectionHeader title="Completion" />

                    <div className="px-4 pb-3 pt-2">

                        <div className="mb-4">
                            <ProgressRow
                                label="Profile"
                                percentage={supplier.profile_completion_percentage}
                            />
                        </div>

                        <ProgressRow
                            label="Document"
                            percentage={supplier.document_completion_percentage}
                            footnote={`Uploaded ${supplier.uploaded_documents_count}/${supplier.required_documents_count}`}
                        />

                    </div>

                </div>

            </div>

            {/* Uploaded Documents */}
            <div className="border rounded mb-4" style={{ fontFamily }}>

                <SectionHeader
                    title="Uploaded Documents"
                    right={
                        <span className="small text-muted fw-normal">
                            {documents.length} Document
                            {documents.length !== 1 ? "s" : ""}
                        </span>
                    }
                />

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

                                <Th className="ps-3">Requirement</Th>
                                <Th>Document Number</Th>
                                <Th className="text-center">Status</Th>
                                <Th className="text-center">Expires On</Th>
                                <Th className="text-center">Uploaded</Th>
                                <Th className="text-center pe-3">Action</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {documents.length === 0 ? (

                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No documents uploaded. This supplier has not uploaded any documents yet.
                                    </td>
                                </tr>

                            ) : (

                                documents.map((document) => (

                                    <tr key={document.id}>

                                        <td className="ps-3 fw-semibold">
                                            {document.requirement_name || "-"}
                                        </td>

                                        <td>
                                            {document.document_number || "-"}
                                        </td>

                                        <td className="text-center">
                                            {(() => {
                                                const effectiveStatus = getEffectiveDocumentStatus(document);
                                                return (
                                                    <StatusBadge
                                                        label={
                                                            effectiveStatus === "APPROVED"
                                                                ? "Approved"
                                                                : effectiveStatus === "REJECTED"
                                                                    ? "Rejected"
                                                                    : effectiveStatus === "EXPIRED"
                                                                        ? "Expired"
                                                                        : "Pending Review"
                                                        }
                                                        variant={getDocStatusVariant(effectiveStatus)}
                                                    />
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

                                        <td className="text-center pe-3">
                                            <button
                                                type="button"
                                                className="btn btn-sm"
                                                style={styles.smallBtn}
                                                onClick={() => handleReview(document.id)}
                                            >
                                                REVIEW DETAILS
                                            </button>
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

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

            <style>{`
                @media (max-width: 1100px) {
                    .supplier-details-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementLayout>

    );

};

export default SupplierDetails;

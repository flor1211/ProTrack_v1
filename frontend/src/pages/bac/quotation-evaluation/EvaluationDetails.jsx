import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import BACLayout from "../../../layouts/BACLayout";

import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";
import RecommendSupplierModal from "../../../components/bac/modals/RecommendSupplierModal";

import {
    getEvaluationRFQDetails,
    getQuotationDetails,
    getRFQComparison,
    recommendSupplier,
} from "../../../services/quotationEvaluationService";

/* Route of the BAC evaluation list page (EvaluationList). Change here if your route differs. */
const BAC_EVALUATION_LIST_ROUTE = "/bac/evaluation";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const GREEN = "#1E7E34";
const RED = "#C0392B";
/* Explicit font stack - matches Bootstrap's default so cards, tables,
   and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },
    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
    },
    statValue: {
        fontSize: "24px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },
};

/* ---------- Status palettes (same colors as the other BAC pages) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555", label: "Draft" },
    PUBLISHED: { bg: "#E0F3F8", color: "#1E6F86", label: "Published" },
    CLOSED: { bg: "#FFF3CD", color: "#8A6D00", label: "Closed" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: "#1E6F86", label: "Under Evaluation" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B", label: "Cancelled" },
};

const quotationStatusColors = {
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86", label: "Submitted" },
    UNDER_EVALUATION: { bg: "#FFF3CD", color: "#8A6D00", label: "Under Evaluation" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    NOT_AWARDED: { bg: "#EAEAEA", color: "#555555", label: "Not Awarded" },
    NOT_RECOMMENDED: { bg: "#FCE6E6", color: "#C0392B", label: "Not Recommended" },
    REJECTED: { bg: "#FCE6E6", color: "#C0392B", label: "Rejected" },
};

const getPillConfig = (map, status) =>
    map[status] || {
        bg: "#EAEAEA",
        color: "#555555",
        label: String(status || "Unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    };

/* ---------- Icons (inline SVG, same style as the other pages) ---------- */
const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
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

const IconBuildings = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
    </svg>
);

const IconEnvelope = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M4 6.5l8 6 8-6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconFileText = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 9h8M8 13h8M8 17h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconTrendUp = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 17l6-6 4 4 8-8" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 7h6v6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconInfo = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M12 11v5" stroke="var(--brand-primary)" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="12" cy="7.8" r="1.1" fill="var(--brand-primary)" />
    </svg>
);

const IconClose = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 6l12 12M18 6L6 18" stroke="#555555" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* Letter month, same as the other pages */
const formatDate = (date, includeTime = false) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    });
};

/*
 * URL of the uploaded quotation file. Checks the common field names -
 * if your API uses a different one, add it to this list.
 */
const getQuotationDocumentUrl = (quotation) =>
    quotation?.document_url ??
    quotation?.file_url ??
    quotation?.quotation_file_url ??
    quotation?.quotation_document_url ??
    quotation?.attachment_url ??
    quotation?.document ??
    quotation?.file ??
    null;

const isImageUrl = (url) => /\.(png|jpe?g|gif|webp)(\?|#|$)/i.test(String(url || ""));

/* ---------- Shared components ---------- */
const StatusBadge = ({ config }) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{
            backgroundColor: config.bg,
            color: config.color,
            fontWeight: 600,
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
        }}
    >
        {config.label}
    </span>
);

const StatCard = ({ icon, label, value, subtext }) => (
    <div style={styles.statCard}>
        <div style={styles.statHeader}>
            {icon}
            <p style={styles.statLabel}>{label}</p>
        </div>
        <div style={styles.statValueRow}>
            <p style={styles.statValue}>{value}</p>
            <p style={styles.statSubtext}>{subtext}</p>
        </div>
    </div>
);

const InfoField = ({ label, children, cols = "col-md-3", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{ color: "#000000", lineHeight: 1.6 }}
        >
            {children}
        </div>
    </div>
);

const Th = ({ children, className = "", style = {} }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", ...style }}
    >
        {children}
    </th>
);

/* Crimson button with white text - used for table action buttons */
const ActionButton = ({ children, onClick, disabled = false }) => (
    <button
        type="button"
        className="btn btn-sm"
        onClick={onClick}
        disabled={disabled}
        style={{
            backgroundColor: CRIMSON,
            border: `1px solid ${CRIMSON}`,
            color: "#fff",
            borderRadius: "6px",
            padding: "0.35rem 1.0rem",
            fontSize: "0.8rem",
            fontWeight: 600,
            whiteSpace: "nowrap",
            opacity: disabled ? 0.55 : 1,
            cursor: disabled ? "not-allowed" : "pointer",
        }}
    >
        {children}
    </button>
);

/* Text-only recommendation state (no box): green = recommend, red = not recommended */
const RecommendText = ({ label, tone, onClick, disabled = false }) => {
    const color = tone === "green" ? GREEN : tone === "red" ? RED : MUTED;
    const isAction = typeof onClick === "function";

    const style = {
        fontSize: "0.8rem",
        fontWeight: 700,
        letterSpacing: "0.02em",
        color,
        whiteSpace: "nowrap",
        fontFamily,
    };

    if (!isAction) {
        return <span style={style}>{label}</span>;
    }

    return (
        <button
            type="button"
            className={disabled ? "" : "bac-recommend-text"}
            onClick={onClick}
            disabled={disabled}
            style={{
                ...style,
                background: "none",
                border: "none",
                padding: "0.35rem 0.5rem",
                opacity: disabled ? 0.45 : 1,
                cursor: disabled ? "not-allowed" : "pointer",
            }}
        >
            {label}
        </button>
    );
};

/* Footer note shown at the bottom of a table card */
const NoteCallout = ({ title, children }) => (
    <div
        style={{
            padding: "16px 20px",
            backgroundColor: "#FFFFFF",
            borderTop: `1px solid ${BORDER}`,
            borderRadius: "0 0 0.375rem 0.375rem",
        }}
    >
        <div
            style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
                backgroundColor: "#FBF5F5",
                border: "1px solid #F0DCDC",
                borderLeft: `4px solid ${CRIMSON}`,
                borderRadius: "10px",
                padding: "12px 16px",
                fontFamily,
            }}
        >
            <span
                style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    backgroundColor: "#F6E3E3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                }}
            >
                <IconInfo />
            </span>

            <div>
                <div style={{ fontSize: "13px", fontWeight: 700, color: CRIMSON, marginBottom: "2px" }}>
                    {title}
                </div>
                <div style={{ fontSize: "13px", color: "#5A5A5A", lineHeight: 1.6 }}>
                    {children}
                </div>
            </div>
        </div>
    </div>
);

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Quotation Evaluation Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Review supplier offers, compare quoted products, then prepare the BAC recommendation.
            </p>
        </div>
    </div>
);

const TableCard = ({ title, aside, children }) => (
    <div className="border rounded mb-4">
        <div
            className="d-flex justify-content-between align-items-center px-3 py-3"
            style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
            {aside && (
                <small style={{ color: MUTED, fontWeight: 600, fontFamily }}>{aside}</small>
            )}
        </div>

        {children}
    </div>
);

/* ---------- Document viewer modal (same layout as the Document Review modal) ---------- */
const ModalLabel = ({ children }) => (
    <div
        style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: MUTED,
            textTransform: "uppercase",
            marginBottom: "3px",
            fontFamily,
        }}
    >
        {children}
    </div>
);

const ModalValue = ({ children }) => (
    <div style={{ fontSize: "15px", fontWeight: 600, color: INK, lineHeight: 1.4, fontFamily }}>
        {children}
    </div>
);

const QuotationDocumentModal = ({ show, quotation, onClose }) => {
    useEffect(() => {
        if (!show) return undefined;

        const handleKey = (event) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [show, onClose]);

    if (!show || !quotation) return null;

    const documentUrl = getQuotationDocumentUrl(quotation);
    const statusConfig = getPillConfig(quotationStatusColors, quotation.status);
    const documentNumber =
        quotation.quotation_number ||
        quotation.reference_number ||
        quotation.quotation_id ||
        quotation.id ||
        "-";

    return (
        <div
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
            style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                zIndex: 2000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "1100px",
                    maxHeight: "94vh",
                    display: "flex",
                    flexDirection: "column",
                    padding: "24px 28px 20px",
                    boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
                    fontFamily,
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        paddingBottom: "14px",
                        borderBottom: `1px solid ${BORDER}`,
                        marginBottom: "18px",
                    }}
                >
                    <div>
                        <h5 style={{ margin: 0, fontWeight: 700, color: CRIMSON, fontSize: "1.1rem" }}>
                            Document Review
                        </h5>
                        <div style={{ fontSize: "0.85rem", color: "#6B6B6B", marginTop: "2px" }}>
                            Quotation Document
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        style={{
                            background: "none",
                            border: "none",
                            padding: "6px",
                            cursor: "pointer",
                            lineHeight: 0,
                        }}
                    >
                        <IconClose />
                    </button>
                </div>

                {/* Body: viewer + details */}
                <div
                    className="bac-doc-body"
                    style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) 270px",
                        gap: "24px",
                        flex: 1,
                        minHeight: 0,
                    }}
                >
                    <div
                        style={{
                            backgroundColor: "#323639",
                            borderRadius: "10px",
                            overflow: "hidden",
                            height: "62vh",
                            minHeight: "380px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {!documentUrl ? (
                            <div style={{ color: "#E5E5E5", textAlign: "center", padding: "24px" }}>
                                <div style={{ fontWeight: 700, marginBottom: "4px" }}>
                                    No uploaded document found
                                </div>
                                <div style={{ fontSize: "0.85rem", opacity: 0.8 }}>
                                    This supplier has not attached a quotation file.
                                </div>
                            </div>
                        ) : isImageUrl(documentUrl) ? (
                            <img
                                src={documentUrl}
                                alt="Uploaded quotation"
                                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                            />
                        ) : (
                            <iframe
                                title="Uploaded quotation"
                                src={documentUrl}
                                style={{ width: "100%", height: "100%", border: "none" }}
                            />
                        )}
                    </div>

                    <div style={{ overflowY: "auto", paddingRight: "4px" }}>
                        <div style={{ marginBottom: "18px" }}>
                            <ModalLabel>Supplier</ModalLabel>
                            <ModalValue>{quotation.company_name || "-"}</ModalValue>
                        </div>

                        <div style={{ marginBottom: "18px" }}>
                            <ModalLabel>Requirement</ModalLabel>
                            <ModalValue>Quotation Document</ModalValue>
                        </div>

                        <div style={{ marginBottom: "18px" }}>
                            <ModalLabel>Document #</ModalLabel>
                            <ModalValue>{documentNumber}</ModalValue>
                        </div>

                        <div style={{ marginBottom: "18px" }}>
                            <ModalLabel>Total Amount</ModalLabel>
                            <ModalValue>{formatCurrency(quotation.total_amount)}</ModalValue>
                        </div>

                        <div style={{ marginBottom: "18px" }}>
                            <ModalLabel>Status</ModalLabel>
                            <StatusBadge config={statusConfig} />
                        </div>

                        <div>
                            <ModalLabel>Uploaded</ModalLabel>
                            <ModalValue>{formatDate(quotation.submitted_at, true)}</ModalValue>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "12px",
                        marginTop: "20px",
                    }}
                >
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            backgroundColor: "#FFFFFF",
                            color: CRIMSON,
                            border: `1px solid ${CRIMSON}`,
                            borderRadius: "8px",
                            padding: "9px 32px",
                            fontSize: "14px",
                            fontWeight: 600,
                            cursor: "pointer",
                            fontFamily,
                        }}
                    >
                        Close
                    </button>

                    {documentUrl ? (
                        <a
                            href={documentUrl}
                            download
                            target="_blank"
                            rel="noreferrer"
                            style={{
                                backgroundColor: CRIMSON,
                                color: "var(--brand-primary-foreground)",
                                border: `1px solid ${CRIMSON}`,
                                borderRadius: "8px",
                                padding: "9px 28px",
                                fontSize: "14px",
                                fontWeight: 600,
                                textDecoration: "none",
                                fontFamily,
                            }}
                        >
                            Download
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            style={{
                                backgroundColor: CRIMSON,
                                color: "var(--brand-primary-foreground)",
                                border: `1px solid ${CRIMSON}`,
                                borderRadius: "8px",
                                padding: "9px 28px",
                                fontSize: "14px",
                                fontWeight: 600,
                                opacity: 0.55,
                                cursor: "not-allowed",
                                fontFamily,
                            }}
                        >
                            Download
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const EvaluationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("overview");

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [showDocumentModal, setShowDocumentModal] = useState(false);
    const [documentQuotation, setDocumentQuotation] = useState(null);

    const [comparison, setComparison] = useState(null);
    const [loadingComparison, setLoadingComparison] = useState(false);

    const [showRecommendModal, setShowRecommendModal] = useState(false);
    const [recommending, setRecommending] = useState(false);

    const goBack = () => navigate(BAC_EVALUATION_LIST_ROUTE);

    useEffect(() => {
        fetchRFQ();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        if (activeTab === "comparison" && comparison === null) {
            fetchComparison();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, comparison]);

    const fetchRFQ = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await getEvaluationRFQDetails(id);
            setRFQ(response?.data?.data ?? null);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load quotation evaluation details."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchComparison = async () => {
        try {
            setLoadingComparison(true);
            const response = await getRFQComparison(id);
            setComparison(response?.data?.data ?? null);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load quotation comparison."
            );
        } finally {
            setLoadingComparison(false);
        }
    };

    const handleViewQuotation = async (quotationId) => {
        if (!quotationId) return;

        try {
            setLoadingQuotation(true);
            const response = await getQuotationDetails(quotationId);
            setSelectedQuotation(response?.data?.data ?? response?.data ?? null);
            setShowQuotationModal(true);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load quotation details."
            );
        } finally {
            setLoadingQuotation(false);
        }
    };

    /* Called by ViewQuotationModal's "View Uploaded Quotation" button */
    const handleViewDocument = (quotation) => {
        const isEvent = quotation && typeof quotation === "object" && "target" in quotation;
        setDocumentQuotation(!quotation || isEvent ? selectedQuotation : quotation);
        setShowDocumentModal(true);
    };

    const handleCloseDocument = () => {
        setShowDocumentModal(false);
        setDocumentQuotation(null);
    };

    const handleRecommendSupplier = async (data) => {
        if (!rfq?.id || recommending) return;

        try {
            setRecommending(true);
            setError("");
            await recommendSupplier(rfq.id, data);

            setShowRecommendModal(false);
            setSelectedQuotation(null);
            navigate(BAC_EVALUATION_LIST_ROUTE, { replace: true });
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to recommend the selected supplier."
            );
        } finally {
            setRecommending(false);
        }
    };

    const alreadyRecommended = rfq?.status === "RECOMMENDED";

    const normalizedProcurementMethod = String(rfq?.procurement_method || "")
        .trim()
        .toUpperCase()
        .replaceAll("-", "_")
        .replaceAll(" ", "_");

    const isDirectContracting =
        normalizedProcurementMethod === "DIRECT_CONTRACTING";

    const isSVP =
        normalizedProcurementMethod === "SMALL_VALUE_PROCUREMENT";

    const procurementMethodLabel = isDirectContracting
        ? "Direct Contracting"
        : isSVP
            ? "Small Value Procurement"
            : String(rfq?.procurement_method || "-")
                .replaceAll("_", " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());

    const quotations = rfq?.quotations || [];
    const items = rfq?.items || [];

    const lowestQuotation = quotations.length
        ? quotations.reduce((lowest, current) =>
            Number(current.total_amount) < Number(lowest.total_amount)
                ? current
                : lowest
        )
        : null;

    const highestQuotation = quotations.length
        ? quotations.reduce((highest, current) =>
            Number(current.total_amount) > Number(highest.total_amount)
                ? current
                : highest
        )
        : null;

    /*
     * Build the comparison by PR-item ID, never by array index.
     * This prevents a supplier's quotation from being displayed
     * against the wrong procurement item if item ordering differs.
     */
    const comparisonRows = comparison?.quotations?.length
        ? (comparison.quotations[0]?.items || []).map((baseItem) => {
            const itemId = baseItem.rfq_item_id || baseItem.pr_item_id;

            return {
                item_id: itemId,
                pr_item_id: baseItem.pr_item_id,
                rfq_item_id: baseItem.rfq_item_id,
                requested_item: baseItem.requested_item,
                requested_specification: baseItem.requested_specification,
                quantity: baseItem.quantity,
                unit: baseItem.unit,
                allocations: items.find((item) => String(item.id) === String(itemId))?.allocations || [],
                quotations: comparison.quotations.map((quotation) => ({
                    quotation,
                    item:
                        quotation.items?.find(
                            (item) => String(item.rfq_item_id || item.pr_item_id) === String(itemId)
                        ) || null,
                })),
            };
        })
        : [];

    /* Table width grows only as needed: item column + qty column + one column per supplier */
    const comparisonSupplierCount = comparison?.quotations?.length || 0;
    const comparisonMinWidth = 300 + 100 + comparisonSupplierCount * 270;

    /* Visual division between suppliers: a clear divider line + soft alternating tint */
    const supplierDivider = `2px solid ${BORDER}`;

    const supplierCellStyle = (index) => ({
        borderLeft: supplierDivider,
        backgroundColor: index % 2 === 0 ? "#FFFFFF" : "#FCFAF9",
    });

    if (loading) {
        return (
            <BACLayout>
                <PageTitle onBack={goBack} />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }} />
                    </div>
                </div>
            </BACLayout>
        );
    }

    if (!rfq) {
        return (
            <BACLayout>
                <PageTitle onBack={goBack} />

                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error || "Evaluation record not found."}
                </div>
            </BACLayout>
        );
    }

    const currentStatus = getPillConfig(statusColors, rfq.status);

    const tabs = [
        ["overview", "Overview"],
        ["items", `Procurement Items (${items.length})`],
        ["quotations", `Submitted Quotations (${quotations.length})`],
        ["comparison", "Comparison"],
        ["recommendation", "Recommendation"],
    ];

    /* Only show the highest quote in red when there is something to compare it against */
    const highestColor = quotations.length > 1 ? RED : INK;

    return (
        <BACLayout>

            <PageTitle onBack={goBack} />

            {error && (
                <div
                    className="alert d-flex justify-content-between align-items-center"
                    role="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn-sm ms-2"
                        onClick={() => setError("")}
                        style={{ border: "1px solid currentColor", color: "#A42B2B" }}
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Summary card (RFQ number, status, title) */}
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
                            {rfq.rfq_number}
                        </h3>
                        <StatusBadge config={currentStatus} />
                    </div>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {rfq.title || "Request for Quotation"}
                    </p>
                </div>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid} className="bac-eval-kpi-grid">
                <StatCard
                    icon={<IconBuildings />}
                    label="INVITED SUPPLIERS"
                    value={rfq.summary?.supplier_count ?? 0}
                    subtext="Suppliers invited"
                />
                <StatCard
                    icon={<IconEnvelope />}
                    label="QUOTATIONS RECEIVED"
                    value={quotations.length}
                    subtext="For evaluation"
                />
                <StatCard
                    icon={<IconFileText />}
                    label="LOWEST QUOTATION"
                    value={lowestQuotation ? formatCurrency(lowestQuotation.total_amount) : formatCurrency(0)}
                    subtext={lowestQuotation?.company_name || "No quotation yet"}
                />
                <StatCard
                    icon={<IconTrendUp />}
                    label="HIGHEST QUOTATION"
                    value={highestQuotation ? formatCurrency(highestQuotation.total_amount) : formatCurrency(0)}
                    subtext={highestQuotation?.company_name || "No quotation yet"}
                />
            </div>

            {/* Tabs */}
            <div
                style={{
                    display: "flex",
                    gap: "4px",
                    borderBottom: `1px solid ${BORDER}`,
                    marginBottom: "16px",
                    flexWrap: "wrap",
                }}
            >
                {tabs.map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setActiveTab(key)}
                        style={{
                            background: "none",
                            border: "none",
                            borderBottom:
                                activeTab === key
                                    ? `2px solid ${CRIMSON}`
                                    : "2px solid transparent",
                            padding: "10px 16px",
                            fontSize: "14px",
                            fontWeight: 600,
                            color: activeTab === key ? CRIMSON : "#6B6B6B",
                            cursor: "pointer",
                            fontFamily,
                            marginBottom: "-1px",
                        }}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Overview */}
            {activeTab === "overview" && (
                <>
                    <div className="border rounded mb-4">

                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Evaluation Overview</span>
                        </div>

                        <div className="px-4 pb-3 pt-2">

                            <div className="row g-4">

                                <InfoField label="Procurement Method" cols="col-md-4">
                                    {procurementMethodLabel}
                                </InfoField>

                                <InfoField label="Closing Date" cols="col-md-4">
                                    {formatDate(rfq.closing_date, true)}
                                </InfoField>

                                <InfoField label="Purchase Request" cols="col-md-4">
                                    {rfq.purchase_requests?.length > 1 ? (
                                        <div className="small">
                                            {rfq.purchase_requests.map((pr) => <div key={pr.id || pr.pr_number}>
                                                {pr.pr_number} · {pr.department_name || pr.department || "-"}
                                            </div>)}
                                        </div>
                                    ) : <>
                                        <div>{rfq.purchase_request?.pr_number || "-"}</div>
                                        <div className="small text-muted fw-normal">{rfq.purchase_request?.department_name || rfq.purchase_request?.department || "-"}</div>
                                    </>}
                                </InfoField>

                                <InfoField label="Supplier Requirement" cols="col-md-4">
                                    {isDirectContracting
                                        ? "Exactly one supplier"
                                        : isSVP
                                            ? "Multiple suppliers permitted"
                                            : "Based on procurement method"}
                                </InfoField>

                                <InfoField label={rfq.purchase_requests?.length > 1 ? "Participating PRs" : "PR Estimated Amount"} cols="col-md-4">
                                    {rfq.purchase_requests?.length > 1
                                        ? `${rfq.purchase_requests.length} Purchase Requests`
                                        : formatCurrency(rfq.purchase_request?.total_amount)}
                                </InfoField>

                            </div>

                        </div>

                    </div>

                    <div className="border rounded mb-4">

                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Evaluation Summary</span>
                        </div>

                        <div className="px-4 pb-4 pt-2">

                            {quotations.length === 0 ? (
                                <div className="text-center py-4 text-muted">
                                    No supplier quotations have been submitted yet.
                                </div>
                            ) : (
                                <div className="row g-3">

                                    <div className="col-md-4">
                                        <div className="border rounded p-3 h-100">
                                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                                Suppliers
                                            </div>
                                            <div className="fw-bold" style={{ color: INK, fontSize: "1.25rem" }}>
                                                {quotations.length}
                                            </div>
                                            <div className="small text-muted">Submitted a quotation</div>
                                        </div>
                                    </div>

                                    <div className="col-md-4">
                                        <div className="border rounded p-3 h-100">
                                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                                Lowest Quote
                                            </div>
                                            <div className="fw-bold" style={{ color: GREEN, fontSize: "1.25rem" }}>
                                                {lowestQuotation ? formatCurrency(lowestQuotation.total_amount) : "-"}
                                            </div>
                                            <div className="small text-muted">
                                                {lowestQuotation?.company_name || "-"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-4">
                                        <div className="border rounded p-3 h-100">
                                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                                Highest Quote
                                            </div>
                                            <div className="fw-bold" style={{ color: highestColor, fontSize: "1.25rem" }}>
                                                {highestQuotation ? formatCurrency(highestQuotation.total_amount) : "-"}
                                            </div>
                                            <div className="small text-muted">
                                                {highestQuotation?.company_name || "-"}
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            )}

                        </div>

                    </div>
                </>
            )}

            {/* Items */}
            {activeTab === "items" && (
                <TableCard
                    title="Procurement Items"
                    aside={`${items.length} item${items.length === 1 ? "" : "s"}`}
                >
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                    <Th className="ps-3">#</Th>
                                    <Th>Item</Th>
                                    <Th>Requested Specification</Th>
                                    <Th className="text-center">Qty</Th>
                                    <Th className="text-center">Unit</Th>
                                    <Th className="text-end pe-3">Estimated Unit Cost</Th>

                                </tr>

                            </thead>

                            <tbody>

                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-4 text-muted">
                                            No procurement items found.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item, index) => (
                                        <tr key={item.id ?? index}>

                                            <td className="ps-3">{index + 1}</td>

                                            <td className="fw-semibold">{item.item_name || "-"}</td>

                                            <td style={{ minWidth: "280px", whiteSpace: "normal" }}>
                                                {item.specification || "-"}
                                            </td>

                                            <td className="text-center">{item.quantity ?? "-"}</td>

                                            <td className="text-center">{item.unit || "-"}</td>

                                            <td className="text-end text-nowrap fw-bold pe-3">
                                                {formatCurrency(item.unit_cost)}
                                            </td>

                                        </tr>
                                    ))
                                )}

                            </tbody>

                        </table>
                    </div>
                </TableCard>
            )}

            {/* Submitted quotations */}
            {activeTab === "quotations" && (
                <TableCard
                    title="Submitted Quotations"
                    aside="Review each supplier's complete offer before recommending."
                >
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                    <Th className="ps-3">Supplier</Th>
                                    <Th>Contact</Th>
                                    <Th className="text-end">Total Amount</Th>
                                    <Th className="text-center">Submitted</Th>
                                    <Th className="text-center">Status</Th>
                                    <Th className="text-center pe-3">Action</Th>

                                </tr>

                            </thead>

                            <tbody>

                                {quotations.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-4 text-muted">
                                            No quotations submitted. BAC can begin evaluation once supplier quotations are received and the RFQ is closed.
                                        </td>
                                    </tr>
                                ) : (
                                    quotations.map((quotation, index) => {
                                        const isLowest =
                                            lowestQuotation?.quotation_id === quotation.quotation_id;

                                        return (
                                            <tr key={quotation.quotation_id ?? index}>

                                                <td className="ps-3">
                                                    <div className="fw-semibold">
                                                        {quotation.company_name || "Unnamed Supplier"}
                                                    </div>
                                                    {isLowest && quotations.length > 1 && (
                                                        <span
                                                            className="badge rounded-pill mt-1"
                                                            style={{
                                                                backgroundColor: "#E6F4EA",
                                                                color: GREEN,
                                                                fontSize: "0.68rem",
                                                            }}
                                                        >
                                                            Lowest Total
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    <div>{quotation.contact_person || "-"}</div>
                                                    <div className="small text-muted">{quotation.email || "-"}</div>
                                                </td>

                                                <td className="text-end text-nowrap fw-bold">
                                                    {formatCurrency(quotation.total_amount)}
                                                </td>

                                                <td className="text-center text-nowrap">
                                                    {formatDate(quotation.submitted_at)}
                                                </td>

                                                <td className="text-center">
                                                    <StatusBadge
                                                        config={getPillConfig(quotationStatusColors, quotation.status)}
                                                    />
                                                </td>

                                                <td className="text-center pe-3">
                                                    <ActionButton
                                                        onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                        disabled={loadingQuotation}
                                                    >
                                                        VIEW QUOTATION
                                                    </ActionButton>
                                                </td>

                                            </tr>
                                        );
                                    })
                                )}

                            </tbody>

                        </table>
                    </div>
                </TableCard>
            )}

            {/* Comparison */}
            {activeTab === "comparison" && (
                <TableCard title="Supplier Quotation Comparison">

                    {loadingComparison ? (
                        <div className="text-center py-5">
                            <div className="spinner-border" style={{ color: CRIMSON }} />
                        </div>
                    ) : !comparison || comparisonRows.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                            No comparison data is available.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table
                                className="table align-middle mb-0"
                                style={{ width: "100%", minWidth: `${comparisonMinWidth}px` }}
                            >

                                <thead>

                                    <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                        <Th className="ps-3" style={{ minWidth: "300px" }}>
                                            Requested Item
                                        </Th>

                                        <Th className="text-center" style={{ minWidth: "100px" }}>
                                            Qty / Unit
                                        </Th>

                                        {comparison.quotations.map((quotation) => (
                                            <Th
                                                key={quotation.id}
                                                className="px-3"
                                                style={{
                                                    minWidth: "270px",
                                                    whiteSpace: "normal",
                                                    borderLeft: "2px solid rgba(255,255,255,0.45)",
                                                }}
                                            >
                                                <div>{quotation.company_name}</div>
                                                <div
                                                    className="text-capitalize"
                                                    style={{ opacity: 0.85, fontWeight: 500, fontSize: "0.75rem" }}
                                                >
                                                    {formatCurrency(quotation.total_amount)} total
                                                </div>
                                            </Th>
                                        ))}

                                    </tr>

                                </thead>

                                <tbody>

                                    {comparisonRows.map((row) => (
                                        <tr key={row.item_id}>

                                            <td className="ps-3" style={{ verticalAlign: "top", whiteSpace: "normal" }}>
                                                <div className="fw-semibold" style={{ color: INK }}>
                                                    {row.requested_item || "-"}
                                                </div>
                                                <div className="small mt-1" style={{ color: MUTED, lineHeight: 1.5 }}>
                                                    {row.requested_specification || "-"}
                                                </div>
                                                {row.allocations.length > 0 && <div className="small text-muted mt-2">
                                                    {row.allocations.map((allocation) => `${allocation.department_name} · ${allocation.pr_number}: ${allocation.quantity} ${row.unit}`).join(" | ")}
                                                </div>}
                                            </td>

                                            <td className="text-center text-nowrap" style={{ verticalAlign: "top" }}>
                                                {Number(row.quantity ?? 0)} {row.unit}
                                            </td>

                                            {row.quotations.map(({ quotation, item }, index) => (
                                                <td
                                                    key={quotation.id}
                                                    className="px-3"
                                                    style={{
                                                        verticalAlign: "top",
                                                        whiteSpace: "normal",
                                                        ...supplierCellStyle(index),
                                                    }}
                                                >
                                                    {item ? (
                                                        <div>
                                                            <div className="fw-bold" style={{ color: INK }}>
                                                                {item.item_name || "-"}
                                                            </div>

                                                            <div className="small mt-1" style={{ color: MUTED, lineHeight: 1.5 }}>
                                                                {item.specifications || "No supplier specification provided"}
                                                            </div>

                                                            <div className="d-flex justify-content-between align-items-center gap-3 mt-2 pt-2 border-top">
                                                                <span className="small text-muted">Unit Price</span>
                                                                <strong className="text-nowrap" style={{ color: CRIMSON }}>
                                                                    {formatCurrency(item.unit_price)}
                                                                </strong>
                                                            </div>

                                                            <div className="d-flex justify-content-between align-items-center gap-3 mt-1">
                                                                <span className="small text-muted">Line Total</span>
                                                                <span className="fw-semibold text-nowrap">
                                                                    {formatCurrency(item.line_total)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <StatusBadge
                                                            config={{ bg: "#FCE6E6", color: "#C0392B", label: "Item not quoted" }}
                                                        />
                                                    )}
                                                </td>
                                            ))}

                                        </tr>
                                    ))}

                                </tbody>

                                <tfoot>

                                    <tr style={{ borderTop: `2px solid ${BORDER}` }}>

                                        <td colSpan={2} className="text-end fw-bold py-3 pe-3" style={{ color: CRIMSON }}>
                                            Grand Total
                                        </td>

                                        {comparison.quotations.map((quotation, index) => (
                                            <td
                                                key={quotation.id}
                                                className="fw-bold py-3 px-3 text-end text-nowrap"
                                                style={{
                                                    color: CRIMSON,
                                                    fontSize: "1.05rem",
                                                    ...supplierCellStyle(index),
                                                }}
                                            >
                                                {formatCurrency(quotation.total_amount)}
                                            </td>
                                        ))}

                                    </tr>

                                </tfoot>

                            </table>
                        </div>
                    )}

                    <NoteCallout title="How to read this comparison">
                        Compare the institution's requested item and specification against each supplier's
                        actual quoted product, specification, and price.
                    </NoteCallout>

                </TableCard>
            )}

            {/* Recommendation */}
            {activeTab === "recommendation" && (
                <TableCard
                    title="Supplier Recommendation"
                    aside={
                        alreadyRecommended && (
                            <StatusBadge
                                config={{ bg: "#E6F4EA", color: "#1E7E34", label: "Recommendation Submitted" }}
                            />
                        )
                    }
                >

                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                    <Th className="ps-3">Supplier</Th>
                                    <Th className="text-end">Quoted Total</Th>
                                    <Th className="text-center">Quotation Status</Th>
                                    <Th className="text-center">Review</Th>
                                    <Th className="text-center pe-3">Recommendation</Th>

                                </tr>

                            </thead>

                            <tbody>

                                {quotations.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-4 text-muted">
                                            {isDirectContracting
                                                ? "The selected Direct Contracting supplier has not submitted a quotation yet."
                                                : "No supplier can be recommended yet. There are no submitted quotations for this RFQ."}
                                        </td>
                                    </tr>
                                ) : (
                                    quotations.map((quotation, index) => {
                                        const canRecommend =
                                            !alreadyRecommended &&
                                            ["SUBMITTED", "UNDER_EVALUATION"].includes(quotation.status) &&
                                            (!isDirectContracting || quotations.length === 1);

                                        return (
                                            <tr key={quotation.quotation_id ?? index}>

                                                <td className="ps-3 fw-semibold">
                                                    {quotation.company_name || "Unnamed Supplier"}
                                                </td>

                                                <td className="text-end text-nowrap fw-bold">
                                                    {formatCurrency(quotation.total_amount)}
                                                </td>

                                                <td className="text-center">
                                                    <StatusBadge
                                                        config={getPillConfig(quotationStatusColors, quotation.status)}
                                                    />
                                                </td>

                                                <td className="text-center">
                                                    <ActionButton
                                                        onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                        disabled={loadingQuotation}
                                                    >
                                                        VIEW DETAILS
                                                    </ActionButton>
                                                </td>

                                                <td className="text-center pe-3">
                                                    {quotation.status === "NOT_RECOMMENDED" ? (
                                                        <RecommendText label="NOT RECOMMENDED" tone="red" />
                                                    ) : quotation.status === "RECOMMENDED" ? (
                                                        <RecommendText label="RECOMMENDED" tone="green" />
                                                    ) : alreadyRecommended ? (
                                                        <RecommendText label="RECOMMENDATION SUBMITTED" tone="muted" />
                                                    ) : (
                                                        <RecommendText
                                                            label="RECOMMEND"
                                                            tone="green"
                                                            disabled={!canRecommend || recommending}
                                                            onClick={() => {
                                                                setSelectedQuotation(quotation);
                                                                setShowRecommendModal(true);
                                                            }}
                                                        />
                                                    )}
                                                </td>

                                            </tr>
                                        );
                                    })
                                )}

                            </tbody>

                        </table>
                    </div>

                    <NoteCallout title="Before you recommend">
                        {isDirectContracting
                            ? "Review the single submitted quotation for this Direct Contracting request, then submit the BAC recommendation to the Procurement Head."
                            : "Select the quotation the BAC will recommend to the Procurement Head. Review the supplier's complete quotation before submitting the recommendation."}
                    </NoteCallout>

                </TableCard>
            )}

            <ViewQuotationModal
                tenantTheme
                show={showQuotationModal}
                quotation={selectedQuotation}
                onViewDocument={handleViewDocument}
                onClose={() => {
                    setShowQuotationModal(false);
                    setSelectedQuotation(null);
                }}
            />

            <QuotationDocumentModal
                show={showDocumentModal}
                quotation={documentQuotation}
                onClose={handleCloseDocument}
            />

            <RecommendSupplierModal
                show={showRecommendModal}
                quotation={selectedQuotation}
                onClose={() => {
                    if (!recommending) {
                        setShowRecommendModal(false);
                        setSelectedQuotation(null);
                    }
                }}
                onSubmit={handleRecommendSupplier}
            />

            <style>{`
                .bac-recommend-text:hover {
                    text-decoration: underline;
                }

                @media (max-width: 900px) {
                    .bac-doc-body {
                        grid-template-columns: 1fr !important;
                    }
                }

                @media (max-width: 1100px) {
                    .bac-eval-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .bac-eval-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </BACLayout>
    );
};

export default EvaluationDetails;

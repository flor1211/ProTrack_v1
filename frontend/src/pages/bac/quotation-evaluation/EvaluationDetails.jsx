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

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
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
    },
    statValue: {
        fontSize: "28px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "6px 0 0 0",
        fontFamily,
    },

    /* ---------- Header info card ---------- */
    headerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        padding: "20px 22px",
        marginBottom: "16px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        textTransform: "uppercase",
        margin: "0 0 4px 0",
        fontFamily,
    },
    infoValue: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: INK,
        margin: 0,
        fontFamily,
    },

    /* ---------- Tabs ---------- */
    tabBar: {
        display: "flex",
        gap: "4px",
        borderBottom: `2px solid ${BORDER}`,
        marginBottom: "16px",
        flexWrap: "wrap",
    },
    tabBtn: (active) => ({
        border: "none",
        background: "none",
        padding: "10px 16px",
        fontSize: "14px",
        fontWeight: 600,
        fontFamily,
        color: active ? CRIMSON : MUTED,
        borderBottom: active ? `2px solid ${CRIMSON}` : "2px solid transparent",
        marginBottom: "-2px",
        cursor: "pointer",
    }),

    /* ---------- Section card (Overview info blocks) ---------- */
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        marginBottom: "16px",
        overflow: "hidden",
    },
    sectionHeader: {
        padding: "14px 20px",
        borderBottom: `1px solid ${BORDER}`,
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
        fontSize: "15px",
    },
    sectionBody: {
        padding: "20px",
    },

    actionBtn: {
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
    },
    actionBtnDisabled: {
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#8A8A8A",
        backgroundColor: "#EAEAEA",
        whiteSpace: "nowrap",
        cursor: "not-allowed",
        fontFamily,
    },
};

/* ---------- Icons ---------- */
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
            <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const IconBuildings = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="#8B0000" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="#8B0000" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="#8B0000" strokeWidth="1.7" />
    </svg>
);

const IconEnvelope = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M4 6.5l8 6 8-6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconFileText = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M8 9h8M8 13h8M8 17h5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconEye = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="3" stroke="#FFFFFF" strokeWidth="1.8" />
    </svg>
);

const IconSearch = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="7" stroke="#FFFFFF" strokeWidth="2" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

/* ---------- Badge helpers (pastel pills, same pattern as FiscalYear pages) ---------- */
const rfqStatusBadge = (status) => {
    switch (status) {
        case "DRAFT":
            return { label: "Draft", bg: "#EAEAEA", color: "#555555" };
        case "PUBLISHED":
            return { label: "Published", bg: "#E3F0FF", color: "#1560BD" };
        case "CLOSED":
            return { label: "Closed", bg: "#FFF3CD", color: "#8A6D00" };
        case "UNDER_EVALUATION":
            return { label: "Under Evaluation", bg: "#FDE9D9", color: "#B15C00" };
        case "RECOMMENDED":
            return { label: "Recommended", bg: "#E6F4EA", color: "#1E7E34" };
        case "AWARDED":
            return { label: "Awarded", bg: "#E6F4EA", color: "#1E7E34" };
        case "CANCELLED":
            return { label: "Cancelled", bg: "#FDEAEA", color: "#B00020" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
};

const quotationStatusBadge = (status) => {
    switch (status) {
        case "SUBMITTED":
            return { label: "Submitted", bg: "#E3F0FF", color: "#1560BD" };
        case "UNDER_EVALUATION":
            return { label: "Under Evaluation", bg: "#FFF3CD", color: "#8A6D00" };
        case "RECOMMENDED":
            return { label: "Recommended", bg: "#E6F4EA", color: "#1E7E34" };
        case "AWARDED":
            return { label: "Awarded", bg: "#E6F4EA", color: "#1E7E34" };
        case "NOT_RECOMMENDED":
            return { label: "Not Recommended", bg: "#EAEAEA", color: "#555555" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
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

    const [comparison, setComparison] = useState(null);
    const [loadingComparison, setLoadingComparison] = useState(false);

    const [showRecommendModal, setShowRecommendModal] = useState(false);
    const [recommending, setRecommending] = useState(false);

    useEffect(() => {
        fetchRFQ();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        if (activeTab === "comparison" && comparison === null) {
            fetchComparison();
        }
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

    const handleRecommendSupplier = async (data) => {
        if (!rfq?.id || recommending) return;

        try {
            setRecommending(true);
            setError("");
            await recommendSupplier(rfq.id, data);

            setShowRecommendModal(false);
            setSelectedQuotation(null);
            navigate("/bac/evaluation", { replace: true });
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

    const formatDate = (date, withTime = false) => {
        if (!date) return "-";

        return new Intl.DateTimeFormat("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            ...(withTime
                ? {
                    hour: "2-digit",
                    minute: "2-digit",
                }
                : {}),
        }).format(new Date(date));
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        }).format(Number(amount || 0));
    };

    const getQuotationBadge = (status) => quotationStatusBadge(status);
    const headerBadge = rfq ? rfqStatusBadge(rfq.status) : rfqStatusBadge("");
    const alreadyRecommended = rfq?.status === "RECOMMENDED";

    const normalizedProcurementMethod = String(
        rfq?.procurement_method || ""
    )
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
            const prItemId = baseItem.pr_item_id;

            return {
                pr_item_id: prItemId,
                requested_item: baseItem.requested_item,
                requested_specification: baseItem.requested_specification,
                quantity: baseItem.quantity,
                unit: baseItem.unit,
                quotations: comparison.quotations.map((quotation) => ({
                    quotation,
                    item:
                        quotation.items?.find(
                            (item) =>
                                String(item.pr_item_id) ===
                                String(prItemId)
                        ) || null,
                })),
            };
        })
        : [];

    if (loading) {
        return (
            <BACLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/bac/evaluation")} />
                    <div>
                        <h4
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                        >
                            Quotation Evaluation Details
                        </h4>
                        <p
                            className="mb-0 text-muted"
                            style={{ fontSize: "0.88rem", fontFamily }}
                        >
                            Review submitted quotations and evaluate supplier offers.
                        </p>
                    </div>
                </div>

                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                    <p className="mt-3 mb-0 text-muted" style={{ fontFamily }}>
                        Loading evaluation details...
                    </p>
                </div>
            </BACLayout>
        );
    }

    if (!rfq) {
        return (
            <BACLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/bac/evaluation")} />
                    <div>
                        <h4
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                        >
                            Quotation Evaluation Details
                        </h4>
                        <p
                            className="mb-0 text-muted"
                            style={{ fontSize: "0.88rem", fontFamily }}
                        >
                            Review submitted quotations and evaluate supplier offers.
                        </p>
                    </div>
                </div>

                <div className="alert alert-danger" style={{ fontFamily }}>
                    {error || "Evaluation record not found."}
                </div>
            </BACLayout>
        );
    }

    return (
        <BACLayout>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap" style={{ gap: "12px" }}>
                <div className="d-flex align-items-center gap-3">
                    <BackButton onClick={() => navigate("/bac/evaluation")} />
                    <div>
                        <h4
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                        >
                            Quotation Evaluation Details
                        </h4>
                        <p
                            className="mb-0 text-muted"
                            style={{ fontSize: "0.88rem", fontFamily }}
                        >
                            Review supplier offers, compare quoted products and specifications,
                            then prepare the BAC recommendation.
                        </p>
                    </div>
                </div>

                <span
                    className="badge rounded-pill px-3 py-2"
                    style={{
                        backgroundColor: headerBadge.bg,
                        color: headerBadge.color,
                        fontWeight: 700,
                        fontSize: "0.76rem",
                        fontFamily,
                    }}
                >
                    {headerBadge.label}
                </span>
            </div>

            {error && (
                <div
                    className="alert alert-danger d-flex justify-content-between align-items-center"
                    style={{ fontFamily }}
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setError("")}
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* ========================= */}
            {/* RFQ SUMMARY */}
            {/* ========================= */}
            <div style={styles.headerCard}>
                <div className="row g-4 align-items-end">
                    <div className="col-lg-7">
                        <p style={styles.infoLabel}>RFQ</p>
                        <h3
                            className="mb-2"
                            style={{
                                fontFamily,
                                color: INK,
                                fontSize: "1.5rem",
                                fontWeight: 800,
                            }}
                        >
                            {rfq.rfq_number}
                        </h3>
                        <p
                            className="mb-0"
                            style={{
                                color: MUTED,
                                fontSize: "14px",
                                fontFamily,
                                lineHeight: 1.6,
                            }}
                        >
                            {rfq.title}
                        </p>
                        <div
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "7px",
                                marginTop: "10px",
                                padding: "6px 10px",
                                borderRadius: "999px",
                                backgroundColor: isDirectContracting
                                    ? "#FDEDEE"
                                    : "#F5F5F5",
                                color: isDirectContracting ? CRIMSON : INK,
                                fontSize: "11.5px",
                                fontWeight: 750,
                                fontFamily,
                            }}
                        >
                            Procurement Method: {procurementMethodLabel}
                        </div>
                    </div>

                    <div className="col-sm-6 col-lg-2">
                        <p style={styles.infoLabel}>Closing Date</p>
                        <p style={{ ...styles.infoValue, fontWeight: 600 }}>
                            {formatDate(rfq.closing_date, true)}
                        </p>
                    </div>

                    <div className="col-sm-6 col-lg-3">
                        <p style={styles.infoLabel}>Purchase Request</p>
                        <p style={{ ...styles.infoValue, fontWeight: 600 }}>
                            {rfq.purchase_request?.pr_number || "-"}
                        </p>
                        <small className="text-muted" style={{ fontFamily }}>
                            {rfq.purchase_request?.department_name || "-"}
                        </small>
                    </div>
                </div>
            </div>

            {/* ========================= */}
            {/* KPI CARDS */}
            {/* ========================= */}
            <div style={styles.cardGrid}>
                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconBuildings />
                        <p style={styles.statLabel}>INVITED SUPPLIERS</p>
                    </div>
                    <p style={styles.statValue}>{rfq.summary?.supplier_count ?? 0}</p>
                    <p style={styles.statSubtext}>Suppliers invited to this RFQ</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconEnvelope />
                        <p style={styles.statLabel}>QUOTATIONS RECEIVED</p>
                    </div>
                    <p style={styles.statValue}>{quotations.length}</p>
                    <p style={styles.statSubtext}>Submitted quotations available for evaluation</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFileText />
                        <p style={styles.statLabel}>LOWEST QUOTATION</p>
                    </div>
                    <p style={{ ...styles.statValue, fontSize: "24px" }}>
                        {lowestQuotation
                            ? formatCurrency(lowestQuotation.total_amount)
                            : "₱ 0.00"}
                    </p>
                    <p style={styles.statSubtext}>
                        {lowestQuotation?.company_name || "No quotation submitted"}
                    </p>
                </div>
            </div>

            {/* ========================= */}
            {/* TABS */}
            {/* ========================= */}
            <div style={styles.tabBar}>
                {[
                    ["overview", "Overview"],
                    ["items", `Procurement Items (${items.length})`],
                    ["quotations", `Submitted Quotations (${quotations.length})`],
                    ["comparison", "Comparison"],
                    ["recommendation", "Recommendation"],
                ].map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        style={styles.tabBtn(activeTab === key)}
                        onClick={() => setActiveTab(key)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* ========================= */}
            {/* OVERVIEW */}
            {/* ========================= */}
            {activeTab === "overview" && (
                <>
                    <div style={styles.sectionCard}>
                        <div style={styles.sectionHeader}>Evaluation Overview</div>
                        <div style={styles.sectionBody}>
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>RFQ Number</p>
                                    <p style={styles.infoValue}>{rfq.rfq_number}</p>
                                </div>
                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Status</p>
                                    <span
                                        className="badge rounded-pill px-3 py-2"
                                        style={{
                                            backgroundColor: headerBadge.bg,
                                            color: headerBadge.color,
                                            fontWeight: 700,
                                            fontSize: "0.75rem",
                                        }}
                                    >
                                        {headerBadge.label}
                                    </span>
                                </div>
                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Procurement Method</p>
                                    <p
                                        style={{
                                            ...styles.infoValue,
                                            color: isDirectContracting ? CRIMSON : INK,
                                        }}
                                    >
                                        {procurementMethodLabel}
                                    </p>
                                </div>
                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Supplier Requirement</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 600 }}>
                                        {isDirectContracting
                                            ? "Exactly one supplier"
                                            : isSVP
                                                ? "Multiple suppliers permitted"
                                                : "Based on procurement method"}
                                    </p>
                                </div>
                                <div className="col-md-12">
                                    <p style={styles.infoLabel}>RFQ Description</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500, lineHeight: 1.7 }}>
                                        {rfq.description || "-"}
                                    </p>
                                </div>
                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>PR Purpose</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500, lineHeight: 1.7 }}>
                                        {rfq.purchase_request?.purpose || "-"}
                                    </p>
                                </div>
                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>PR Estimated Amount</p>
                                    <p style={styles.infoValue}>
                                        {formatCurrency(rfq.purchase_request?.total_amount)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={styles.sectionCard}>
                        <div style={styles.sectionHeader}>Evaluation Summary</div>
                        <div style={styles.sectionBody}>
                            {quotations.length === 0 ? (
                                <div className="text-center py-4 text-muted" style={{ fontFamily }}>
                                    No supplier quotations have been submitted yet.
                                </div>
                            ) : (
                                <div className="row g-3">
                                    <div className="col-md-4">
                                        <div className="border rounded p-3 h-100">
                                            <div className="small text-muted mb-1">Suppliers</div>
                                            <div className="fs-4 fw-bold" style={{ color: INK }}>
                                                {quotations.length}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-4">
                                        <div className="border rounded p-3 h-100">
                                            <div className="small text-muted mb-1">Lowest Quote</div>
                                            <div className="fw-bold" style={{ color: CRIMSON, fontSize: "1.15rem" }}>
                                                {lowestQuotation
                                                    ? formatCurrency(lowestQuotation.total_amount)
                                                    : "-"}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-4">
                                        <div className="border rounded p-3 h-100">
                                            <div className="small text-muted mb-1">Highest Quote</div>
                                            <div className="fw-bold" style={{ color: INK, fontSize: "1.15rem" }}>
                                                {highestQuotation
                                                    ? formatCurrency(highestQuotation.total_amount)
                                                    : "-"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            {/* ========================= */}
            {/* PROCUREMENT ITEMS */}
            {/* ========================= */}
            {activeTab === "items" && (
                <div style={styles.sectionCard}>
                    <div className="d-flex justify-content-between align-items-center" style={styles.sectionHeader}>
                        <span>Procurement Items</span>
                        <small style={{ color: MUTED, fontWeight: 600 }}>
                            {items.length} item{items.length === 1 ? "" : "s"}
                        </small>
                    </div>

                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <th className="text-white small py-3 ps-3">#</th>
                                    <th className="text-white small py-3">Item</th>
                                    <th className="text-white small py-3">Requested Specification</th>
                                    <th className="text-white small py-3 text-center">Qty</th>
                                    <th className="text-white small py-3 text-center">Unit</th>
                                    <th className="text-white small py-3 text-center pe-3">Estimated Unit Cost</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={item.id}>
                                        <td className="ps-3">{index + 1}</td>
                                        <td className="fw-semibold">{item.item_name}</td>
                                        <td style={{ minWidth: "280px", whiteSpace: "normal" }}>
                                            {item.specification || "-"}
                                        </td>
                                        <td className="text-center">{item.quantity}</td>
                                        <td className="text-center">{item.unit}</td>
                                        <td className="text-center fw-semibold pe-3">
                                            {formatCurrency(item.unit_cost)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ========================= */}
            {/* SUBMITTED QUOTATIONS */}
            {/* ========================= */}
            {activeTab === "quotations" && (
                <div style={styles.sectionCard}>
                    <div className="d-flex justify-content-between align-items-center" style={styles.sectionHeader}>
                        <span>Submitted Quotations</span>
                        <small style={{ color: MUTED, fontWeight: 600 }}>
                            Review each supplier's complete offer before recommending.
                        </small>
                    </div>

                    {quotations.length === 0 ? (
                        <div className="text-center py-5">
                            <h6 className="fw-bold mb-1" style={{ color: INK }}>
                                No quotations submitted.
                            </h6>
                            <p className="text-muted small mb-0" style={{ fontFamily }}>
                                BAC can begin evaluation once supplier quotations are received and the RFQ is closed.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON }}>
                                        <th className="text-white small py-3 ps-3">Supplier</th>
                                        <th className="text-white small py-3">Contact</th>
                                        <th className="text-white small py-3 text-center">Total Amount</th>
                                        <th className="text-white small py-3 text-center">Submitted</th>
                                        <th className="text-white small py-3 text-center">Status</th>
                                        <th className="text-white small py-3 text-center pe-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {quotations.map((quotation) => {
                                        const qBadge = getQuotationBadge(quotation.status);
                                        const isLowest = lowestQuotation?.quotation_id === quotation.quotation_id;

                                        return (
                                            <tr key={quotation.quotation_id}>
                                                <td className="ps-3 fw-semibold">
                                                    <div>{quotation.company_name}</div>
                                                    {isLowest && (
                                                        <span
                                                            className="badge rounded-pill mt-1"
                                                            style={{
                                                                backgroundColor: "#E6F4EA",
                                                                color: "#1E7E34",
                                                                fontSize: "0.68rem",
                                                            }}
                                                        >
                                                            Lowest Total
                                                        </span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div>{quotation.contact_person || "-"}</div>
                                                    <small className="text-muted">{quotation.email || "-"}</small>
                                                </td>
                                                <td className="text-center fw-bold">
                                                    {formatCurrency(quotation.total_amount)}
                                                </td>
                                                <td className="text-center">
                                                    {formatDate(quotation.submitted_at)}
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: qBadge.bg,
                                                            color: qBadge.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.72rem",
                                                        }}
                                                    >
                                                        {qBadge.label}
                                                    </span>
                                                </td>
                                                <td className="text-center pe-3">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm"
                                                        onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                        disabled={loadingQuotation}
                                                        style={{
                                                            backgroundColor: CRIMSON,
                                                            color: "#FFFFFF",
                                                            borderRadius: "6px",
                                                            padding: "0.4rem 0.85rem",
                                                            fontSize: "0.78rem",
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        View Quotation
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ========================= */}
            {/* COMPARISON */}
            {/* ========================= */}
            {activeTab === "comparison" && (
                <div style={styles.sectionCard}>
                    <div style={styles.sectionHeader}>
                        Supplier Quotation Comparison
                    </div>

                    <div style={{ padding: "14px 20px", backgroundColor: "#FAFAFA", borderBottom: `1px solid ${BORDER}` }}>
                        <p className="mb-0 small text-muted" style={{ fontFamily, lineHeight: 1.6 }}>
                            Compare the institution's requested item and specification against each supplier's
                            actual quoted product, specification, and price.
                        </p>
                    </div>

                    {loadingComparison ? (
                        <div className="text-center py-5">
                            <div className="spinner-border" style={{ color: CRIMSON }} />
                            <p className="mt-3 mb-0 text-muted" style={{ fontFamily }}>
                                Preparing comparison...
                            </p>
                        </div>
                    ) : !comparison || comparisonRows.length === 0 ? (
                        <div className="text-center py-5 text-muted" style={{ fontFamily }}>
                            No comparison data is available.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0" style={{ minWidth: "1180px" }}>
                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON }}>
                                        <th className="text-white small py-3 ps-3" style={{ minWidth: "220px" }}>
                                            Requested Item
                                        </th>
                                        <th className="text-white small py-3" style={{ minWidth: "280px" }}>
                                            Requested Specification
                                        </th>
                                        <th className="text-white small py-3 text-center" style={{ minWidth: "100px" }}>
                                            Qty / Unit
                                        </th>
                                        {comparison.quotations.map((quotation) => (
                                            <th
                                                key={quotation.id}
                                                className="text-white small py-3"
                                                style={{ minWidth: "330px" }}
                                            >
                                                <div>{quotation.company_name}</div>
                                                <small style={{ opacity: 0.8, fontWeight: 500 }}>
                                                    {formatCurrency(quotation.total_amount)} total
                                                </small>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {comparisonRows.map((row) => (
                                        <tr key={row.pr_item_id}>
                                            <td className="ps-3 fw-semibold" style={{ verticalAlign: "top" }}>
                                                {row.requested_item || "-"}
                                            </td>
                                            <td style={{ whiteSpace: "normal", verticalAlign: "top" }}>
                                                {row.requested_specification || "-"}
                                            </td>
                                            <td className="text-center" style={{ verticalAlign: "top", whiteSpace: "nowrap" }}>
                                                {row.quantity} {row.unit}
                                            </td>
                                            {row.quotations.map(({ quotation, item }) => (
                                                <td key={quotation.id} style={{ verticalAlign: "top", whiteSpace: "normal" }}>
                                                    {item ? (
                                                        <div>
                                                            <div className="fw-bold" style={{ color: INK }}>
                                                                {item.item_name || "-"}
                                                            </div>
                                                            <div className="small mt-1" style={{ color: MUTED, lineHeight: 1.5 }}>
                                                                {item.specifications || "No supplier specification provided"}
                                                            </div>
                                                            <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                                                                <span className="small text-muted">Unit Price</span>
                                                                <strong style={{ color: CRIMSON }}>
                                                                    {formatCurrency(item.unit_price)}
                                                                </strong>
                                                            </div>
                                                            <div className="d-flex justify-content-between align-items-center mt-1">
                                                                <span className="small text-muted">Line Total</span>
                                                                <span className="fw-semibold">
                                                                    {formatCurrency(item.line_total)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="badge rounded-pill" style={{ backgroundColor: "#FDEAEA", color: "#B00020" }}>
                                                            Item not quoted
                                                        </span>
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <th colSpan={3} className="text-end py-3" style={{ color: CRIMSON }}>
                                            Grand Total
                                        </th>
                                        {comparison.quotations.map((quotation) => (
                                            <th key={quotation.id} className="py-3" style={{ color: CRIMSON }}>
                                                {formatCurrency(quotation.total_amount)}
                                            </th>
                                        ))}
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ========================= */}
            {/* RECOMMENDATION */}
            {/* ========================= */}
            {activeTab === "recommendation" && (
                <div style={styles.sectionCard}>
                    <div className="d-flex justify-content-between align-items-center" style={styles.sectionHeader}>
                        <span>Supplier Recommendation</span>
                        {alreadyRecommended && (
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{ backgroundColor: "#E6F4EA", color: "#1E7E34" }}
                            >
                                Recommendation Submitted
                            </span>
                        )}
                    </div>

                    <div style={{ padding: "14px 20px", backgroundColor: "#FAFAFA", borderBottom: `1px solid ${BORDER}` }}>
                        <p className="mb-0 small text-muted" style={{ fontFamily, lineHeight: 1.6 }}>
                            {isDirectContracting
                                ? "Review the single submitted quotation for this Direct Contracting request, then submit the BAC recommendation to the Procurement Head."
                                : "Select the quotation the BAC will recommend to the Procurement Head. Review the supplier's complete quotation before submitting the recommendation."}
                        </p>
                    </div>

                    {quotations.length === 0 ? (
                        <div className="text-center py-5">
                            <h6 className="fw-bold mb-1" style={{ color: INK }}>
                                No supplier can be recommended yet.
                            </h6>
                            <p className="text-muted small mb-0" style={{ fontFamily }}>
                                {isDirectContracting
                                    ? "The selected Direct Contracting supplier has not submitted a quotation yet."
                                    : "There are no submitted quotations for this RFQ."}
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON }}>
                                        <th className="text-white small py-3 ps-3">Supplier</th>
                                        <th className="text-white small py-3 text-center">Quoted Total</th>
                                        <th className="text-white small py-3 text-center">Quotation Status</th>
                                        <th className="text-white small py-3 text-center">Review</th>
                                        <th className="text-white small py-3 text-center pe-3">Recommendation</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {quotations.map((quotation) => {
                                        const qBadge = getQuotationBadge(quotation.status);
                                        const canRecommend =
                                            !alreadyRecommended &&
                                            ["SUBMITTED", "UNDER_EVALUATION"].includes(quotation.status) &&
                                            (!isDirectContracting || quotations.length === 1);

                                        return (
                                            <tr key={quotation.quotation_id}>
                                                <td className="ps-3 fw-semibold">
                                                    {quotation.company_name}
                                                </td>
                                                <td className="text-center fw-bold">
                                                    {formatCurrency(quotation.total_amount)}
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: qBadge.bg,
                                                            color: qBadge.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.72rem",
                                                        }}
                                                    >
                                                        {qBadge.label}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                        disabled={loadingQuotation}
                                                        style={{ fontWeight: 600, fontFamily }}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                                <td className="text-center pe-3">
                                                    <button
                                                        type="button"
                                                        style={canRecommend ? styles.actionBtn : styles.actionBtnDisabled}
                                                        disabled={!canRecommend || recommending}
                                                        onClick={() => {
                                                            setSelectedQuotation(quotation);
                                                            setShowRecommendModal(true);
                                                        }}
                                                    >
                                                        {alreadyRecommended
                                                            ? "Recommendation Submitted"
                                                            : quotation.status === "RECOMMENDED"
                                                                ? "Recommended"
                                                                : quotation.status === "NOT_RECOMMENDED"
                                                                    ? "Not Recommended"
                                                                    : isDirectContracting
                                                                        ? "Recommend Selected Supplier"
                                                                        : "Recommend"}
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            <ViewQuotationModal
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {
                    setShowQuotationModal(false);
                    setSelectedQuotation(null);
                }}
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
        </BACLayout>
    );
};

export default EvaluationDetails;

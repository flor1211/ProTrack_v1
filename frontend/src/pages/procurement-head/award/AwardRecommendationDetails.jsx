import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAlert } from "../../../contexts/useAlert";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import {
    approveRecommendation,
    getAwardRecommendationDetails,
} from "../../../services/procurementService";

/* Route of the award recommendation list page. Change here if your route differs. */
const RECOMMENDATIONS_LIST_ROUTE = "/head/recommendations";

/* ---------- Design tokens (same as AwardedRFQDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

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
    smallBtn: {
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        textDecoration: "none",
    },
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    textarea: {
        width: "100%",
        boxSizing: "border-box",
        borderRadius: "6px",
        border: `1px solid ${BORDER}`,
        padding: "10px 14px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        backgroundColor: "#ffffff",
        fontFamily,
        resize: "vertical",
    },
    label: {
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        display: "block",
        marginBottom: "8px",
        fontFamily,
    },
};

/* ---------- Status palettes (same colors as the other pages) ---------- */
const statusColors = {
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Awaiting Approval" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    CLOSED: { bg: "#FFF3CD", color: "#8A6D00", label: "Closed" },
    UNDER_EVALUATION: { bg: "#FFF3CD", color: "#8A6D00", label: "Under Evaluation" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B", label: "Cancelled" },
};

const quotationStatusColors = {
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    NOT_RECOMMENDED: { bg: "#EAEAEA", color: "#555555", label: "Not Recommended" },
    UNDER_EVALUATION: { bg: "#FFF3CD", color: "#8A6D00", label: "Under Evaluation" },
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86", label: "Submitted" },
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
const IconPeso = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="var(--brand-primary)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
    </svg>
);

const IconFile = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconChevron = ({ up = false }) => (
    <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ transform: up ? "rotate(180deg)" : "none", flexShrink: 0 }}
    >
        <path d="M6 9l6 6 6-6" stroke="var(--brand-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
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

const formatStatus = (status) => {
    if (!status) return "-";

    return status
        .toString()
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

const getQuotationItemForPRItem = (quotation, prItemId) => {
    return (
        quotation?.items?.find(
            (item) => String(item.pr_item_id) === String(prItemId)
        ) || null
    );
};

/* ---------- Shared UI pieces ---------- */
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
                Award Recommendation Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Review the BAC recommendation and supplier quotations before recording the Procurement Head decision.
            </p>
        </div>
    </div>
);

const InfoField = ({ label, children, cols = "col-md-3", plain = false }) => (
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
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                fontFamily,
            }}
        >
            {children}
        </div>
    </div>
);

const SectionHeader = ({ title, children }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
    >
        <span className="fw-bold" style={{ fontFamily }}>{title}</span>
        {children}
    </div>
);

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3  ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

const InfoCard = ({ title, right, children }) => (
    <div className="border rounded mb-4" style={{ fontFamily }}>
        <SectionHeader title={title}>{right}</SectionHeader>
        <div className="px-4 pb-3 pt-2">
            <div className="row g-4">{children}</div>
        </div>
    </div>
);

const TableCard = ({ title, right, children }) => (
    <div className="border rounded mb-4" style={{ fontFamily }}>
        <SectionHeader title={title}>{right}</SectionHeader>
        <div className="table-responsive">{children}</div>
    </div>
);

/* ---------- Page ---------- */
const AwardRecommendationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("overview");
    const [approvalRemarks, setApprovalRemarks] = useState("");
    const [approving, setApproving] = useState(false);
    const [expandedQuotationId, setExpandedQuotationId] = useState("AUTO");

    const goBack = () => navigate(RECOMMENDATIONS_LIST_ROUTE);

    useEffect(() => {
        loadRecommendation();
    }, [id]);

    const loadRecommendation = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAwardRecommendationDetails(id);
            setRFQ(response?.data || null);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load the award recommendation."
            );
        } finally {
            setLoading(false);
        }
    };

    const recommendedQuotation = useMemo(() => {
        return (
            rfq?.quotations?.find(
                (quotation) => quotation.status === "RECOMMENDED"
            ) || null
        );
    }, [rfq]);

    const items = Array.isArray(rfq?.items) ? rfq.items : [];
    const quotations = Array.isArray(rfq?.quotations) ? rfq.quotations : [];
    const summary = rfq?.summary || {};
    const recommendation = rfq?.recommendation || null;
    const award = rfq?.award || null;
    const purchaseOrder = rfq?.purchase_order || null;

    const canApprove =
        rfq?.status === "RECOMMENDED" && Boolean(recommendedQuotation);

    const toggleQuotation = (quotationId) => {
        setExpandedQuotationId((current) =>
            current === quotationId ? null : quotationId
        );
    };

    const handleApprove = async () => {
        if (!recommendedQuotation) {
            showAlert({ type: "warning", message: "No recommended quotation was found for this RFQ." });
            return;
        }

        const confirmed = window.confirm(
            `Approve the supplier recommendation for ${rfq.rfq_number}?\n\nSupplier: ${recommendedQuotation.company_name}\nAmount: ${formatCurrency(recommendedQuotation.total_amount)}\n\nThis action will award the RFQ to the recommended supplier.`
        );

        if (!confirmed) return;

        try {
            setApproving(true);

            await approveRecommendation(id, {
                approval_remarks: approvalRemarks.trim(),
            });

            showAlert({ type: "success", message: "Award recommendation approved successfully." });
            navigate("/head/awarded", { replace: true });
        } catch (err) {
            console.error(err);
            showAlert({
                type: "error",
                message: err?.response?.data?.message || "Unable to approve the award recommendation.",
            });
        } finally {
            setApproving(false);
        }
    };

    /* ---------- Loading / not found ---------- */
    if (loading) {
        return (
            <ProcurementHeadLayout>
                <PageTitle onBack={goBack} />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }} />
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error || !rfq) {
        return (
            <ProcurementHeadLayout>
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
                    {error || "Award recommendation not found."}
                </div>
            </ProcurementHeadLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const currentStatus = getPillConfig(statusColors, rfq.status);
    const recommendedAmount =
        recommendedQuotation?.total_amount ?? recommendation?.amount;

    const nextAction = canApprove
        ? {
            title: "Awaiting Procurement Head approval",
            description:
                "Review the BAC recommendation and the submitted quotations, then record your decision at the bottom of this page.",
            tone: "ready",
        }
        : rfq.status === "AWARDED"
            ? {
                title: "Award already approved",
                description:
                    "This recommendation has been approved and the RFQ has been awarded to the recommended supplier.",
                tone: "active",
            }
            : {
                title: "Not available for approval",
                description:
                    "This RFQ needs a recommended quotation and a RECOMMENDED status before it can be approved.",
                tone: "waiting",
            };

    const noticeColors = {
        ready: { bg: "#E6F4EA", color: "#1E7E34" },
        active: { bg: "#E0F3F8", color: "#1E6F86" },
        waiting: { bg: "#FFF3CD", color: "#8A6D00" },
    }[nextAction.tone];

    const tabs = [
        ["overview", "Overview"],
        ["items", "Procurement Items"],
        ["quotations", "Supplier Quotations"],
    ];

    return (
        <ProcurementHeadLayout>

            <PageTitle onBack={goBack} />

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
                    <h3
                        className="mb-0 fw-bold"
                        style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                    >
                        {rfq.rfq_number}
                    </h3>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {rfq.title || "Untitled RFQ"}
                    </p>
                </div>

                <StatusBadge config={currentStatus} />
            </div>

            {/* Stage guidance */}
            <div
                style={{
                    padding: "12px 16px",
                    borderRadius: "10px",
                    backgroundColor: noticeColors.bg,
                    color: noticeColors.color,
                    marginBottom: "16px",
                    fontFamily,
                }}
            >
                <div className="fw-bold" style={{ fontSize: "0.92rem" }}>
                    {nextAction.title}
                </div>
                <div style={{ fontSize: "0.85rem", marginTop: "2px", lineHeight: 1.5 }}>
                    {nextAction.description}
                </div>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid} className="award-reco-details-kpi-grid">

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPeso />
                        <p style={styles.statLabel}>RECOMMENDED AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(recommendedAmount)}</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>PR TOTAL AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {formatCurrency(rfq.purchase_request?.total_amount)}
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconDepartments />
                        <p style={styles.statLabel}>SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {Number(summary.supplier_count ?? quotations.length ?? 0)}
                        </p>
                        <p style={styles.statSubtext}>Invited</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFile />
                        <p style={styles.statLabel}>QUOTATIONS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {Number(summary.quotation_count ?? quotations.length ?? 0)}
                        </p>
                        <p style={styles.statSubtext}>Submitted</p>
                    </div>
                </div>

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
                    <InfoCard title="RFQ Information">
                        <InfoField label="RFQ Number">
                            {rfq.rfq_number || "-"}
                        </InfoField>

                        <InfoField label="Status">
                            <StatusBadge config={currentStatus} />
                        </InfoField>

                        <InfoField label="Published Date">
                            {formatDate(rfq.published_at, true)}
                        </InfoField>

                        <InfoField label="Closing Date">
                            {formatDate(rfq.closing_date, true)}
                        </InfoField>

                        <InfoField label="Title" cols="col-12" plain>
                            {rfq.title || "-"}
                        </InfoField>

                        {rfq.description && (
                            <InfoField label="Description" cols="col-12" plain>
                                {rfq.description}
                            </InfoField>
                        )}
                    </InfoCard>

                    <InfoCard title="Purchase Request Information">
                        <InfoField label="PR Number">
                            {rfq.purchase_request?.pr_number || "-"}
                        </InfoField>

                        <InfoField label="Department" cols="col-md-6">
                            {rfq.purchase_request?.department_name || "-"}
                        </InfoField>

                        <InfoField label="PR Total Amount">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(rfq.purchase_request?.total_amount)}
                            </span>
                        </InfoField>
                    </InfoCard>

                    <InfoCard
                        title="BAC Recommendation"
                        right={
                            recommendedQuotation && (
                                <StatusBadge
                                    config={getPillConfig(quotationStatusColors, "RECOMMENDED")}
                                />
                            )
                        }
                    >
                        {recommendedQuotation ? (
                            <>
                                <InfoField label="Recommended Supplier" cols="col-md-6">
                                    {recommendedQuotation.company_name || "-"}
                                </InfoField>

                                <InfoField label="Recommended Quotation" cols="col-md-6">
                                    <span style={{ color: CRIMSON }}>
                                        {formatCurrency(recommendedQuotation.total_amount)}
                                    </span>
                                </InfoField>

                                <InfoField label="Contact Person">
                                    {recommendedQuotation.contact_person || "-"}
                                </InfoField>

                                <InfoField label="Email">
                                    {recommendedQuotation.email || "-"}
                                </InfoField>

                                <InfoField label="Quotation Status">
                                    <StatusBadge
                                        config={getPillConfig(quotationStatusColors, recommendedQuotation.status)}
                                    />
                                </InfoField>

                                <InfoField label="Submitted">
                                    {formatDate(recommendedQuotation.submitted_at, true)}
                                </InfoField>

                                {recommendation?.recommended_by && (
                                    <InfoField label="Recommended By" cols="col-md-6">
                                        {recommendation.recommended_by}
                                    </InfoField>
                                )}

                                {recommendation?.recommended_at && (
                                    <InfoField label="Recommendation Date" cols="col-md-6">
                                        {formatDate(recommendation.recommended_at, true)}
                                    </InfoField>
                                )}

                                {recommendation?.evaluation_summary && (
                                    <InfoField label="BAC Evaluation Summary" cols="col-12" plain>
                                        {recommendation.evaluation_summary}
                                    </InfoField>
                                )}

                                {recommendation?.recommendation_remarks && (
                                    <InfoField label="BAC Recommendation Remarks" cols="col-12" plain>
                                        {recommendation.recommendation_remarks}
                                    </InfoField>
                                )}

                                {recommendedQuotation.remarks && (
                                    <InfoField label="Supplier Remarks" cols="col-12" plain>
                                        {recommendedQuotation.remarks}
                                    </InfoField>
                                )}

                                {recommendedQuotation.file_url && (
                                    <div className="col-12">
                                        <a
                                            href={recommendedQuotation.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-sm"
                                            style={styles.smallBtn}
                                        >
                                            View Recommended Quotation
                                        </a>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="col-12">
                                <div
                                    style={{
                                        padding: "12px 16px",
                                        borderRadius: "10px",
                                        backgroundColor: "#FFF3CD",
                                        color: "#8A6D00",
                                        fontFamily,
                                    }}
                                >
                                    <div className="fw-bold" style={{ fontSize: "0.92rem" }}>
                                        No recommended quotation found
                                    </div>
                                    <div style={{ fontSize: "0.85rem", marginTop: "2px", lineHeight: 1.5 }}>
                                        The Procurement Head cannot approve this recommendation until a recommended quotation is available.
                                    </div>
                                </div>
                            </div>
                        )}
                    </InfoCard>

                    {rfq.status === "AWARDED" && award && (
                        <InfoCard
                            title="Approved Award"
                            right={<StatusBadge config={getPillConfig(statusColors, "AWARDED")} />}
                        >
                            <InfoField label="Awarded Supplier" cols="col-md-6">
                                {award.supplier || recommendedQuotation?.company_name || "-"}
                            </InfoField>

                            <InfoField label="Awarded Amount" cols="col-md-6">
                                <span style={{ color: CRIMSON }}>
                                    {formatCurrency(award.amount)}
                                </span>
                            </InfoField>

                            {award.awarded_at && (
                                <InfoField label="Awarded Date" cols="col-12">
                                    {formatDate(award.awarded_at, true)}
                                </InfoField>
                            )}
                        </InfoCard>
                    )}
                </>
            )}

            {/* Items */}
            {activeTab === "items" && (
                <TableCard
                    title="Procurement Items"
                    right={
                        <span className="small text-muted fw-normal">
                            {items.length} Item{items.length !== 1 ? "s" : ""}
                        </span>
                    }
                >
                    <table className="table align-middle mb-0">

                        <thead>
                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                <Th className="ps-3">#</Th>
                                <Th>Requested Item</Th>
                                <Th>Required Specification</Th>
                                <Th className="text-center">Quantity</Th>
                                <Th className="text-end">Estimated Unit Cost</Th>
                                <Th className="text-end pe-3">Estimated Total</Th>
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
                                    <tr key={item.id || index}>

                                        <td className="ps-3">{index + 1}</td>

                                        <td className="fw-semibold">{item.item_name || "-"}</td>

                                        <td style={{ minWidth: "250px", lineHeight: 1.5 }}>
                                            {item.specification || "-"}
                                        </td>

                                        <td className="text-center">
                                            {item.quantity || "-"} {item.unit || ""}
                                        </td>

                                        <td className="text-end text-nowrap">
                                            {formatCurrency(item.unit_cost)}
                                        </td>

                                        <td className="text-end text-nowrap fw-bold pe-3">
                                            {formatCurrency(item.estimated_total)}
                                        </td>

                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </TableCard>
            )}

            {/* Quotations */}
            {activeTab === "quotations" && (
                quotations.length === 0 ? (
                    <div className="border rounded mb-4" style={{ fontFamily }}>
                        <SectionHeader title="Supplier Quotations" />
                        <div className="px-4 pb-4 pt-2 text-muted">
                            No supplier quotations were submitted for this RFQ.
                        </div>
                    </div>
                ) : (
                    quotations.map((quotation) => {
                        const quotationBadge = getPillConfig(
                            quotationStatusColors,
                            quotation.status
                        );
                        const isRecommended = quotation.status === "RECOMMENDED";
                        const isExpanded =
                            expandedQuotationId === quotation.quotation_id ||
                            (expandedQuotationId === "AUTO" && isRecommended);
                        const quotationItems = Array.isArray(quotation.items)
                            ? quotation.items
                            : [];

                        return (
                            <div
                                key={quotation.quotation_id}
                                className="border rounded mb-4"
                                style={{
                                    fontFamily,
                                    borderColor: isRecommended ? "#E9C8A8" : undefined,
                                    overflow: "hidden",
                                }}
                            >
                                {/* Header (click to expand / collapse) */}
                                <button
                                    type="button"
                                    onClick={() => toggleQuotation(quotation.quotation_id)}
                                    className="w-100 text-start border-0 px-3 py-3"
                                    style={{
                                        background: isRecommended ? "#FFF8F2" : "#ffffff",
                                        fontFamily,
                                    }}
                                >
                                    <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                                        <div>
                                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                                <span className="fw-bold" style={{ color: CRIMSON }}>
                                                    {quotation.company_name || "Unnamed Supplier"}
                                                </span>
                                                <StatusBadge config={quotationBadge} />
                                            </div>

                                            <div className="small mt-1" style={{ color: MUTED }}>
                                                Submitted {formatDate(quotation.submitted_at, true)}
                                            </div>
                                        </div>

                                        <div className="d-flex align-items-center gap-3">
                                            <div className="text-end">
                                                <div
                                                    className="text-uppercase small fw-bold"
                                                    style={{ letterSpacing: "0.5px", color: MUTED }}
                                                >
                                                    Quoted Total
                                                </div>
                                                <div className="fw-bold" style={{ color: CRIMSON }}>
                                                    {formatCurrency(quotation.total_amount)}
                                                </div>
                                            </div>

                                            <IconChevron up={isExpanded} />
                                        </div>
                                    </div>
                                </button>

                                {isExpanded && (
                                    <div style={{ borderTop: `1px solid ${BORDER}` }}>

                                        <div className="px-4 pb-3 pt-3">
                                            <div className="row g-4">
                                                <InfoField label="Contact Person">
                                                    {quotation.contact_person || "-"}
                                                </InfoField>

                                                <InfoField label="Email">
                                                    {quotation.email || "-"}
                                                </InfoField>

                                                <InfoField label="Status">
                                                    <StatusBadge config={quotationBadge} />
                                                </InfoField>

                                                <div className="col-md-3 d-flex align-items-end">
                                                    {quotation.file_url ? (
                                                        <a
                                                            href={quotation.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-sm"
                                                            style={styles.smallBtn}
                                                        >
                                                            View Document
                                                        </a>
                                                    ) : (
                                                        <span className="small text-muted">
                                                            No quotation document link provided.
                                                        </span>
                                                    )}
                                                </div>

                                                {quotation.remarks && (
                                                    <InfoField label="Supplier Remarks" cols="col-12" plain>
                                                        {quotation.remarks}
                                                    </InfoField>
                                                )}
                                            </div>
                                        </div>

                                        <div
                                            className="table-responsive"
                                            style={{ borderTop: `1px solid ${BORDER}` }}
                                        >
                                            <table className="table align-middle mb-0" style={{ minWidth: "950px" }}>

                                                <thead>
                                                    <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                                        <Th className="ps-3">Requested Item</Th>
                                                        <Th>Quoted Product</Th>
                                                        <Th>Quoted Specifications</Th>
                                                        <Th className="text-center">Qty</Th>
                                                        <Th className="text-end">Unit Price</Th>
                                                        <Th className="text-end pe-3">Line Total</Th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {items.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="6" className="text-center py-4 text-muted">
                                                                No quotation items found.
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        items.map((requestedItem, index) => {
                                                            const quotedItem = getQuotationItemForPRItem(
                                                                quotation,
                                                                requestedItem.id
                                                            );

                                                            return (
                                                                <tr key={`${quotation.quotation_id}-${requestedItem.id || index}`}>

                                                                    <td className="ps-3" style={{ minWidth: "220px" }}>
                                                                        <div className="fw-semibold">
                                                                            {requestedItem.item_name || "-"}
                                                                        </div>
                                                                        <div className="small text-muted mt-1">
                                                                            {requestedItem.specification || "No specification provided."}
                                                                        </div>
                                                                    </td>

                                                                    <td className="fw-semibold" style={{ minWidth: "200px" }}>
                                                                        {quotedItem?.item_name || "Not quoted"}
                                                                    </td>

                                                                    <td style={{ minWidth: "240px", lineHeight: 1.5 }}>
                                                                        {quotedItem?.specifications || "-"}
                                                                    </td>

                                                                    <td className="text-center text-nowrap">
                                                                        {quotedItem?.quantity ?? requestedItem.quantity ?? "-"}{" "}
                                                                        {quotedItem?.unit || requestedItem.unit || ""}
                                                                    </td>

                                                                    <td className="text-end text-nowrap">
                                                                        {quotedItem
                                                                            ? formatCurrency(quotedItem.unit_price)
                                                                            : "-"}
                                                                    </td>

                                                                    <td className="text-end text-nowrap fw-bold pe-3">
                                                                        {quotedItem
                                                                            ? formatCurrency(quotedItem.line_total)
                                                                            : "-"}
                                                                    </td>

                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>

                                                {quotationItems.length > 0 && (
                                                    <tfoot>
                                                        <tr>
                                                            <td colSpan="5" className="text-end fw-bold py-3" style={{ color: CRIMSON }}>
                                                                Quotation Total
                                                            </td>
                                                            <td className="text-end fw-bold py-3 pe-3 text-nowrap" style={{ color: CRIMSON }}>
                                                                {formatCurrency(quotation.total_amount)}
                                                            </td>
                                                        </tr>
                                                    </tfoot>
                                                )}

                                            </table>
                                        </div>

                                    </div>
                                )}
                            </div>
                        );
                    })
                )
            )}

            {/* Procurement Head decision (always visible below the tabs) */}
            <div className="border rounded mb-4" style={{ fontFamily }}>

                <SectionHeader title="Procurement Head Decision" />

                <div className="px-4 pb-4 pt-2">

                    <p className="small mb-3" style={{ color: MUTED, lineHeight: 1.6 }}>
                        Approving this recommendation changes the RFQ to <strong>Awarded</strong>,
                        records the recommended supplier and quotation as the award, and advances
                        the procurement activity.
                    </p>

                    <div className="row g-4 mb-4">
                        <InfoField label="Supplier to be Awarded" cols="col-md-4">
                            {recommendedQuotation?.company_name || "-"}
                        </InfoField>

                        <InfoField label="Award Amount" cols="col-md-4">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(recommendedQuotation?.total_amount)}
                            </span>
                        </InfoField>

                        <InfoField label="Current RFQ Status" cols="col-md-4">
                            <StatusBadge config={currentStatus} />
                        </InfoField>
                    </div>

                    <label style={styles.label}>
                        Approval Remarks{" "}
                        <span className="fw-normal" style={{ color: MUTED }}>(Optional)</span>
                    </label>

                    <textarea
                        rows="4"
                        maxLength={1000}
                        style={{
                            ...styles.textarea,
                            backgroundColor: !canApprove || approving ? "#F6F5F3" : "#ffffff",
                        }}
                        value={approvalRemarks}
                        onChange={(event) => setApprovalRemarks(event.target.value)}
                        placeholder="Enter any remarks or notes for the Procurement Head approval record..."
                        disabled={!canApprove || approving}
                    />

                    <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mt-3">
                        <div className="small" style={{ color: MUTED }}>
                            {approvalRemarks.length}/1000 characters
                        </div>

                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                backgroundColor: canApprove ? CRIMSON : "#D3D3D3",
                                color: canApprove ? "#FFFFFF" : "#777777",
                                opacity: approving ? 0.65 : 1,
                                cursor: !canApprove || approving ? "default" : "pointer",
                            }}
                            onClick={handleApprove}
                            disabled={!canApprove || approving}
                        >
                            {approving ? "Approving..." : "Approve Award Recommendation"}
                        </button>
                    </div>

                    {!canApprove && (
                        <div
                            className="mt-3"
                            style={{
                                padding: "10px 14px",
                                borderRadius: "10px",
                                backgroundColor: "#FFF3CD",
                                color: "#8A6D00",
                                fontSize: "0.85rem",
                            }}
                        >
                            This recommendation is not currently available for approval.
                        </div>
                    )}

                </div>

            </div>

            {purchaseOrder && (
                <div
                    className="small mb-4"
                    style={{ textAlign: "right", color: MUTED, fontFamily }}
                >
                    Purchase Order record: {purchaseOrder.po_number || purchaseOrder.id || "Available"}
                </div>
            )}

            <style>{`
                @media (max-width: 1100px) {
                    .award-reco-details-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .award-reco-details-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementHeadLayout>
    );
};

export default AwardRecommendationDetails;

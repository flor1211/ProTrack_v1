import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAlert } from "../../../contexts/useAlert";

import BACLayout from "../../../layouts/BACLayout";
import PublishRFQModal from "../../../components/department/modals/PublishRFQModal";
import CloseRFQModal from "../../../components/procurement/modals/CloseRFQModal";
import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";

import {
    getRFQDetails,
    publishRFQ,
    closeRFQ,
} from "../../../services/rfqService";

import { getQuotationDetails } from "../../../services/quotationEvaluationService";

/* Route of the BAC RFQ list page (BACRFQList). Change here if your route differs. */
const BAC_RFQ_LIST_ROUTE = "/bac/rfq";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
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
    /* Every action button: red background, white text / icon */
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Status palettes (same colors as the list pages) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555", label: "Draft" },
    PUBLISHED: { bg: "#E0F3F8", color: "#1E6F86", label: "Published" },
    CLOSED: { bg: "#FFF3CD", color: "#8A6D00", label: "Closed" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: "#1E6F86", label: "Under Evaluation" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B", label: "Cancelled" },
};

const supplierStatusColors = {
    INVITED: { bg: "#E0F3F8", color: "#1E6F86", label: "Invited" },
    VIEWED: { bg: "#FFF3CD", color: "#8A6D00", label: "Viewed" },
    RESPONDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Responded" },
    DECLINED: { bg: "#FCE6E6", color: "#C0392B", label: "Declined" },
};

const quotationStatusColors = {
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86", label: "Submitted" },
    UNDER_EVALUATION: { bg: "#FFF3CD", color: "#8A6D00", label: "Under Evaluation" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    NOT_AWARDED: { bg: "#EAEAEA", color: "#555555", label: "Not Awarded" },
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

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconFile = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* White icons - used inside the red buttons */
const IconSend = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconLock = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="11" width="14" height="10" rx="2" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const IconClipboardCheck = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M9 13.5l2 2 4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconEye = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="3" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
);

const IconCalendarClock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="16" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M3 9.5h18" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 3v4M16 3v4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M12 13v3l2 1" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconUsers = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="9" cy="8" r="3" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M3 20v-1a5 5 0 0 1 10 0v1" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="17" cy="9" r="2.5" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M16 14.5a4 4 0 0 1 5 4V20" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* Letter month, same as the Fiscal Year pages */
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

const getItemTotal = (item) =>
    Number(item?.estimated_total ?? item?.line_total ?? 0);

const getItemUnitCost = (item) =>
    Number(item?.unit_cost ?? item?.estimated_unit_cost ?? item?.unit_price ?? 0);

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

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                RFQ Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Review, publish, and manage the BAC stage of the Request for Quotation.
            </p>
        </div>
    </div>
);

const SectionCard = ({ title, children }) => (
    <div className="border rounded mb-4">
        <div
            className="d-flex align-items-center gap-2 px-3 py-3"
            style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <span className="fw-bold">{title}</span>
        </div>

        <div className="px-4 pb-3 pt-2">{children}</div>
    </div>
);

const TableCard = ({ title, subtitle, right, children }) => (
    <div className="border rounded mb-4">
        <div
            className="d-flex align-items-center justify-content-between gap-3 flex-wrap px-3 py-3"
            style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <div>
                <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
                {subtitle && (
                    <div className="small text-muted" style={{ fontFamily }}>{subtitle}</div>
                )}
            </div>

            {right}
        </div>

        {children}
    </div>
);

const BACRFQDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { showAlert } = useAlert();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showPublishModal, setShowPublishModal] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [showCloseModal, setShowCloseModal] = useState(false);
    const [closing, setClosing] = useState(false);

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [error, setError] = useState("");

    const goBack = () => navigate(BAC_RFQ_LIST_ROUTE);

    const fetchRFQ = async () => {
        const response = await getRFQDetails(id);
        const data = response?.data?.data ?? response?.data;
        setRFQ(data);
        return data;
    };

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");
                await fetchRFQ();
            } catch (err) {
                console.error(err);
                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.detail ||
                    "Unable to load the RFQ."
                );
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [id]);

    const items = rfq?.items ?? [];
    const participatingPRs = rfq?.purchase_requests ?? [];
    const isConsolidated = Boolean(
        rfq && (
            rfq.is_consolidated === true ||
            rfq.rfq_type === "CONSOLIDATED" ||
            !rfq.purchase_request ||
            participatingPRs.length > 1
        )
    );
    const suppliers = rfq?.suppliers ?? [];
    const quotations = rfq?.quotations ?? [];
    const summary = rfq?.summary ?? {};

    const normalizedProcurementMethod = String(
        rfq?.procurement_method ||
        rfq?.procurement_activity?.procurement_method ||
        ""
    )
        .trim()
        .toUpperCase()
        .replaceAll("-", "_")
        .replaceAll(" ", "_");

    const isDirectContracting =
        normalizedProcurementMethod === "DIRECT_CONTRACTING";

    const isSVP =
        normalizedProcurementMethod === "SMALL_VALUE_PROCUREMENT";

    const isCompetitiveBidding = [
        "COMPETITIVE_BIDDING",
        "BIDDING",
    ].includes(normalizedProcurementMethod);
    const isLimitedSourceBidding =
        normalizedProcurementMethod === "LIMITED_SOURCE_BIDDING";
    const isCompetitiveDialogue =
        normalizedProcurementMethod === "COMPETITIVE_DIALOGUE";

    const procurementMethodLabel = isDirectContracting
        ? "Direct Contracting"
        : isSVP
            ? "Small Value Procurement"
            : isCompetitiveBidding
                ? "Competitive Bidding"
                : isLimitedSourceBidding
                    ? "Limited Source Bidding"
                    : isCompetitiveDialogue
                        ? "Competitive Dialogue"
                        : String(
                            rfq?.procurement_method ||
                            rfq?.procurement_activity?.procurement_method ||
                            "-"
                        ).replaceAll("_", " ");

    const grandTotal = useMemo(
        () => items.reduce((total, item) => total + getItemTotal(item), 0),
        [items]
    );

    const invitedCount = Number(summary.invited_suppliers ?? suppliers.length ?? 0);
    const respondedCount = Number(summary.responded_suppliers ?? 0);
    const quotationCount = Number(summary.quotation_count ?? quotations.length ?? 0);

    const isDraft = rfq?.status === "DRAFT";
    const isPublished = rfq?.status === "PUBLISHED";

    const supplierRequirementMet = isDirectContracting
        ? suppliers.length === 1
        : suppliers.length > 0;

    const canPublish =
        isDraft &&
        supplierRequirementMet &&
        !publishing;

    const canClose = isPublished && !closing;

    const handlePublish = async () => {
        if (!canPublish) {
            if (suppliers.length === 0) {
                showAlert({
                    type: "warning",
                    message: "At least one supplier must be invited before the RFQ can be published.",
                });
            } else if (isDirectContracting) {
                showAlert({
                    type: "warning",
                    message: "Direct Contracting requires exactly one selected supplier before the RFQ can be published.",
                });
            } else if ((isSVP || isCompetitiveBidding || isLimitedSourceBidding || isCompetitiveDialogue) === 0) {
                showAlert({
                    type: "warning",
                    message: "At least one supplier must be selected before this draft can proceed to publication.",
                });
            }

            return;
        }

        try {
            setPublishing(true);
            setError("");

            await publishRFQ(id);
            setShowPublishModal(false);
            await fetchRFQ();
        } catch (err) {
            console.error(err);
            showAlert({
                type: "error",
                message: err?.response?.data?.message || "Failed to publish RFQ.",
            });
        } finally {
            setPublishing(false);
        }
    };

    const handleCloseRFQ = async () => {
        if (!canClose) return;

        try {
            setClosing(true);
            setError("");

            await closeRFQ(id);
            setShowCloseModal(false);
            await fetchRFQ();
        } catch (err) {
            console.error(err);
            showAlert({
                type: "error",
                message: err?.response?.data?.message || "Unable to close RFQ.",
            });
        } finally {
            setClosing(false);
        }
    };

    const handleViewQuotation = async (quotationId) => {
        if (!quotationId) return;

        try {
            setLoadingQuotation(true);
            setError("");

            const response = await getQuotationDetails(quotationId);
            setSelectedQuotation(response?.data?.data ?? response?.data);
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

    const handlePublishClick = () => {
        if (canPublish) {
            setShowPublishModal(true);
        } else if (isDirectContracting) {
            showAlert({
                type: "warning",
                message: "Direct Contracting requires exactly one selected supplier before the RFQ can be published.",
            });
        } else {
            showAlert({
                type: "warning",
                message: "At least one supplier must be invited before the RFQ can be published.",
            });
        }
    };

    const currentStatus = getPillConfig(statusColors, rfq?.status);
    const nextAction = rfq?.status === "DRAFT"
        ? {
            title: suppliers.length ? "Ready for BAC publication" : "Supplier selection required",
            description: isDirectContracting
                ? "Direct Contracting requires exactly one selected supplier before BAC can publish the RFQ."
                : isCompetitiveBidding
                    ? "Review bidding documents, supplier preparation, and applicable public-notice requirements before publication."
                    : "At least one supplier must be selected before the RFQ can be published.",
            tone: suppliers.length ? "ready" : "waiting",
        }
        : rfq?.status === "PUBLISHED"
            ? { title: "Quotation period is active", description: "Monitor supplier responses and close the RFQ when the submission period ends.", tone: "active" }
            : rfq?.status === "CLOSED"
                ? { title: "Proceed to quotation evaluation", description: "Review submitted quotations and prepare the supplier recommendation.", tone: "ready" }
                : rfq?.status === "RECOMMENDED"
                    ? { title: "Supplier recommendation submitted", description: "The BAC recommendation is ready for Procurement Head award approval.", tone: "waiting" }
                    : null;
    const noticeColors = nextAction ? ({
        ready: { bg: "#E6F4EA", color: "#1E7E34" },
        active: { bg: "#E0F3F8", color: "#1E6F86" },
        waiting: { bg: "#FFF3CD", color: "#8A6D00" },
    }[nextAction.tone]) : null;
    const tabs = [
        ["overview", "Overview"],
        ["items", `Procurement Items (${items.length})`],
        ["suppliers", `Suppliers (${suppliers.length})`],
        ["quotations", `Quotations (${quotations.length})`],
    ];

    if (loading) {
        return <BACLayout><PageTitle onBack={goBack} /><div className="text-center py-5"><div className="spinner-border" style={{ color: CRIMSON }} /></div></BACLayout>;
    }
    if (!rfq) {
        return <BACLayout><PageTitle onBack={goBack} /><div className="alert alert-danger">{error || "RFQ not found."}</div></BACLayout>;
    }

    return (
        <BACLayout>
            <PageTitle onBack={goBack} />
            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <div style={{ ...styles.statCard, marginBottom: 16 }}>
                <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                    <div>
                        <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                            <h4 className="mb-0 fw-bold" style={{ color: INK }}>{rfq.rfq_number || "RFQ Details"}</h4>
                            <StatusBadge config={currentStatus} />
                        </div>
                        <div className="fw-semibold" style={{ color: INK }}>{rfq.title || "Request for Quotation"}</div>
                        <div className="small text-muted mt-1">Procurement method: {procurementMethodLabel}</div>
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                        {isDraft && <button type="button" style={{ ...styles.primaryBtn, opacity: canPublish ? 1 : 0.55 }} onClick={handlePublishClick} disabled={publishing}><IconSend /> Publish RFQ</button>}
                        {isPublished && <button type="button" style={styles.primaryBtn} onClick={() => setShowCloseModal(true)} disabled={!canClose}><IconLock /> Close RFQ</button>}
                        {(rfq.status === "CLOSED" || rfq.status === "RECOMMENDED" || rfq.status === "UNDER_EVALUATION") && <button type="button" style={styles.primaryBtn} onClick={() => navigate(`/bac/evaluation/${rfq.id}`)}><IconEye /> {rfq.status === "CLOSED" ? "Continue to Evaluation" : "View Evaluation"}</button>}
                    </div>
                </div>
                {(isDraft || isPublished) && <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${BORDER}`, color: MUTED, fontSize: 13 }}>
                    {isDraft ? (isDirectContracting ? "Confirm exactly one selected supplier before publication." : "Review supplier invitations and the RFQ details before publication.") : `Closing date: ${formatDate(rfq.closing_date, true)}`}
                </div>}
            </div>

            {nextAction && <div className="mb-3 p-3 rounded" style={{ backgroundColor: noticeColors.bg, color: noticeColors.color }}><div className="fw-bold">{nextAction.title}</div><div className="small mt-1">{nextAction.description}</div></div>}

            <div style={styles.cardGrid} className="bac-rfq-kpi-grid">
                <div style={styles.statCard}><div style={styles.statHeader}><IconClipboard /><p style={styles.statLabel}>PROCUREMENT ITEMS</p></div><div style={styles.statValueRow}><p style={styles.statValue}>{items.length}</p><p style={styles.statSubtext}>{formatCurrency(grandTotal)} estimated</p></div></div>
                <div style={styles.statCard}><div style={styles.statHeader}><IconDepartments /><p style={styles.statLabel}>INVITED SUPPLIERS</p></div><div style={styles.statValueRow}><p style={styles.statValue}>{invitedCount}</p><p style={styles.statSubtext}>Suppliers invited</p></div></div>
                <div style={styles.statCard}><div style={styles.statHeader}><IconCheckCircle /><p style={styles.statLabel}>RESPONSES</p></div><div style={styles.statValueRow}><p style={styles.statValue}>{respondedCount}</p><p style={styles.statSubtext}>Suppliers responded</p></div></div>
                <div style={styles.statCard}><div style={styles.statHeader}><IconFile /><p style={styles.statLabel}>QUOTATIONS</p></div><div style={styles.statValueRow}><p style={styles.statValue}>{quotationCount}</p><p style={styles.statSubtext}>Submitted quotations</p></div></div>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-3" role="tablist" aria-label="RFQ details sections">
                {tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={activeTab === key} onClick={() => setActiveTab(key)} className="btn btn-sm" style={{ border: `1px solid ${activeTab === key ? CRIMSON : BORDER}`, background: activeTab === key ? CRIMSON : "#fff", color: activeTab === key ? "var(--brand-primary-foreground)" : INK, borderRadius: 7, padding: "9px 14px", fontWeight: 600 }}>{label}</button>)}
            </div>

            {activeTab === "overview" && <>
                <SectionCard title="RFQ Information">
                    <div className="row g-4">
                        <InfoField label="RFQ Number">{rfq.rfq_number || "-"}</InfoField>
                        <InfoField label="Status"><StatusBadge config={currentStatus} /></InfoField>
                        <InfoField label="Procurement Method">{procurementMethodLabel}</InfoField>
                        <InfoField label="Closing Date">{formatDate(rfq.closing_date, true)}</InfoField>
                        <InfoField label="Created">{formatDate(rfq.created_at, true)}</InfoField>
                        <InfoField label="Published">{formatDate(rfq.published_at, true)}</InfoField>
                        <InfoField label="Estimated Total">{formatCurrency(grandTotal)}</InfoField>
                        <InfoField label="Supplier Responses">{invitedCount} invited · {respondedCount} responded</InfoField>
                    </div>
                    {rfq.description && <div className="mt-3"><div className="small text-uppercase fw-bold mb-1" style={{ color: MUTED }}>Description</div><p className="mb-0">{rfq.description}</p></div>}
                </SectionCard>
                <SectionCard title="Procurement Activity">
                    <div className="row g-4">
                        <InfoField label="Activity">{rfq.procurement_activity?.title || rfq.procurement_activity?.activity_number || rfq.procurement_activity?.id || "-"}</InfoField>
                        <InfoField label="Procurement Method">{procurementMethodLabel}</InfoField>
                        <InfoField label="Items">{items.length}</InfoField>
                        <InfoField label="Estimated Budget">{formatCurrency(rfq.procurement_activity?.estimated_budget ?? grandTotal)}</InfoField>
                    </div>
                </SectionCard>
                <SectionCard title="Purchase Request Information">
                    {isConsolidated ? (
                        <div className="table-responsive">
                            {participatingPRs.length > 0 ? (
                                <table className="table table-sm table-hover align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th scope="col">PR Number</th>
                                            <th scope="col">Department</th>
                                            <th scope="col">APP ID</th>
                                            <th scope="col">Fiscal Year</th>
                                            <th scope="col">APP Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {participatingPRs.map((pr) => (
                                            <tr key={pr.id}>
                                                <td className="fw-semibold text-nowrap">{pr.pr_number || "-"}</td>
                                                <td>{pr.department || pr.department_name || "-"}</td>
                                                <td className="text-nowrap">{pr.app?.id || "Unavailable"}</td>
                                                <td>{pr.fiscal_year ?? pr.app?.fiscal_year ?? "Unavailable"}</td>
                                                <td>{pr.app?.status || "Unavailable"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="text-muted py-2">No participating purchase requests are available.</div>
                            )}
                        </div>
                    ) : (
                        <div className="row g-4">
                            <InfoField label="PR Number">{rfq.purchase_request?.pr_number || "-"}</InfoField>
                            <InfoField label="Department">{rfq.purchase_request?.department || rfq.purchase_request?.department_name || "-"}</InfoField>
                            <InfoField label="APP ID">{rfq.purchase_request?.app?.id || "Unavailable"}</InfoField>
                            <InfoField label="Fiscal Year">{rfq.purchase_request?.fiscal_year ?? rfq.purchase_request?.app?.fiscal_year ?? "Unavailable"}</InfoField>
                            <InfoField label="APP Status">{rfq.purchase_request?.app?.status || "Unavailable"}</InfoField>
                        </div>
                    )}
                </SectionCard>
            </>}

            {activeTab === "items" && <TableCard title="Procurement Items" subtitle={`${items.length} item${items.length === 1 ? "" : "s"}`}>
                <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><Th className="ps-3">#</Th><Th>Item Name</Th><Th>Specifications</Th><Th>Unit</Th><Th className="text-center">Quantity</Th><Th className="text-end">Unit Cost</Th><Th className="text-end pe-3">Estimated Total</Th></tr></thead>
                    <tbody>{items.length === 0 ? <tr><td colSpan="7" className="text-center py-5 text-muted">No procurement items found.</td>
                    </tr> : items.map((item, index) =>
                        <tr key={item.id ?? index}>
                            <td className="ps-3">{index + 1}</td>
                            <td className="fw-semibold">{item.item_name || item.name || item.requested_item || "-"}</td>
                            <td>{item.specification || item.specifications || item.requested_specification || "-"}</td>
                            <td>{item.unit || "-"}</td>
                            <td className="text-center">{item.quantity ?? "-"}</td>
                            <td className="text-end text-nowrap">{formatCurrency(getItemUnitCost(item))}</td>
                            <td className="text-end text-nowrap fw-bold pe-3">{formatCurrency(getItemTotal(item))}</td>
                        </tr>)}
                    </tbody>
                    <tfoot><tr><td colSpan="6" className="text-end fw-bold" style={{ color: CRIMSON }}>Grand Total</td><td className="text-end fw-bold pe-3" style={{ color: CRIMSON }}>{formatCurrency(grandTotal)}</td></tr></tfoot>
                </table></div>
            </TableCard>}

            {activeTab === "suppliers" && <TableCard title="Invited Suppliers" subtitle={isDirectContracting ? "Direct Contracting uses one selected supplier." : "Supplier invitation and response status."} right={<span className="small text-muted">{invitedCount} invited</span>}>
                <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><Th className="ps-3">Company</Th><Th>Contact Person</Th><Th>Email</Th><Th>Status</Th><Th>Invited</Th></tr></thead><tbody>
                    {suppliers.length === 0 ? <tr><td colSpan="5" className="text-center py-5 text-muted">No suppliers invited yet. {isDirectContracting ? "Select exactly one supplier before publishing." : "Procurement Staff must invite suppliers before publishing."}</td></tr> : suppliers.map((supplier, index) => <tr key={supplier.supplier_id ?? supplier.id ?? index}><td className="ps-3 fw-semibold">{supplier.company_name || supplier.supplier_name || "Unnamed Supplier"}</td><td>{supplier.contact_person || "-"}</td><td>{supplier.email || "-"}</td><td><StatusBadge config={getPillConfig(supplierStatusColors, supplier.status)} /></td><td className="text-nowrap">{formatDate(supplier.invited_at, true)}</td></tr>)}
                </tbody></table></div>
            </TableCard>}

            {activeTab === "quotations" && <TableCard title="Submitted Quotations" subtitle={`${quotations.length} quotation${quotations.length === 1 ? "" : "s"}`}>
                <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><Th className="ps-3">Supplier</Th><Th className="text-end">Total Amount</Th><Th>Submitted</Th><Th>Status</Th><Th className="text-center">Action</Th></tr></thead><tbody>
                    {quotations.length === 0 ? <tr><td colSpan="5" className="text-center py-5 text-muted">No quotations submitted yet.</td></tr> : quotations.map((quotation, index) => <tr key={quotation.quotation_id ?? quotation.id ?? index}><td className="ps-3"><div className="fw-semibold">{quotation.company_name || quotation.supplier_name || "Unnamed Supplier"}</div><div className="small text-muted">{quotation.email || "No email"}</div></td><td className="text-end text-nowrap fw-semibold">{formatCurrency(quotation.total_amount)}</td><td className="text-nowrap">{formatDate(quotation.submitted_at, true)}</td><td><StatusBadge config={getPillConfig(quotationStatusColors, quotation.status)} /></td><td className="text-center"><button type="button" className="btn btn-sm" onClick={() => handleViewQuotation(quotation.quotation_id ?? quotation.id)} disabled={loadingQuotation} style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", fontWeight: 600 }}><IconEye /> View</button></td></tr>)}
                </tbody></table></div>
            </TableCard>}

            <PublishRFQModal tenantTheme show={showPublishModal} onClose={() => setShowPublishModal(false)} onConfirm={handlePublish} loading={publishing} rfqNumber={rfq.rfq_number} />
            <CloseRFQModal tenantTheme show={showCloseModal} onClose={() => setShowCloseModal(false)} onConfirm={handleCloseRFQ} loading={closing} rfqNumber={rfq.rfq_number} />
            <ViewQuotationModal tenantTheme show={showQuotationModal} quotation={selectedQuotation} onClose={() => { setShowQuotationModal(false); setSelectedQuotation(null); }} />
            <style>{`@media (max-width: 1100px) { .bac-rfq-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } } @media (max-width: 600px) { .bac-rfq-kpi-grid { grid-template-columns: 1fr !important; } }`}</style>
        </BACLayout>
    );
};

export default BACRFQDetails;

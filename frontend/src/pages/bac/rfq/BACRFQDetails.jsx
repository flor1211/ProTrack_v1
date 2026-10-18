import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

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
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so cards, tables,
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
        color: "#FFFFFF",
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
            <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </button>
);

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconFile = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

/* White icons — used inside the red buttons */
const IconSend = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconLock = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="11" width="14" height="10" rx="2" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

const IconClipboardCheck = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#FFFFFF" strokeWidth="2"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M9 13.5l2 2 4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconEye = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round"/>
        <circle cx="12" cy="12" r="3" stroke="#FFFFFF" strokeWidth="2"/>
    </svg>
);

const IconCalendarClock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="16" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M3 9.5h18" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 3v4M16 3v4" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
        <path d="M12 13v3l2 1" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconUsers = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="9" cy="8" r="3" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M3 20v-1a5 5 0 0 1 10 0v1" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
        <circle cx="17" cy="9" r="2.5" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M16 14.5a4 4 0 0 1 5 4V20" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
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
        className={`text-uppercase small fw-semibold py-3 text-white ${className}`}
        style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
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
            style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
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
            if (isDirectContracting) {
                alert(
                    "Direct Contracting requires exactly one selected supplier before the RFQ can be published."
                );
            } else if ((isSVP || isCompetitiveBidding || isLimitedSourceBidding || isCompetitiveDialogue) && suppliers.length === 0) {
                alert(
                    "At least one supplier must be selected before this draft can proceed to publication."
                );
            } else if (suppliers.length === 0) {
                alert(
                    "At least one supplier must be invited before the RFQ can be published."
                );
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
            alert(
                err?.response?.data?.message ||
                "Failed to publish RFQ."
            );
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
            alert(
                err?.response?.data?.message ||
                "Unable to close RFQ."
            );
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
            alert(
                "Direct Contracting requires exactly one selected supplier before the RFQ can be published."
            );
        } else {
            alert(
                "At least one supplier must be invited before the RFQ can be published."
            );
        }
    };

    if (loading) {
        return (
            <BACLayout>
                <PageTitle onBack={goBack} />

                <BACPageHeader
                    title={isCompetitiveBidding ? "Competitive Bidding Details" : "RFQ Details"}
                    subtitle={isCompetitiveBidding
                        ? "Review the bidding draft, supplier preparation, and BAC publication stage."
                        : "Review, publish, and manage the BAC stage of the Request for Quotation."}
                />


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
                    {error || "RFQ not found."}
                </div>
            </BACLayout>
        );
    }

    const currentStatus = getPillConfig(statusColors, rfq.status);

    /* One guidance message for the current stage. Other statuses show none. */
    const nextAction =
        rfq.status === "DRAFT"
            ? isDirectContracting
                ? suppliers.length === 1
                    ? {
                        title: "Ready for BAC publication",
                        description:
                            "Exactly one supplier has been selected for this Direct Contracting request. BAC can review the RFQ and publish it.",
                        tone: "ready",
                    }
                    : {
                        title: "Supplier selection required",
                        description:
                            "Direct Contracting requires exactly one selected supplier before BAC can publish the RFQ.",
                        tone: "waiting",
                    }
                : suppliers.length > 0
                    ? {
                        title: "Ready for BAC publication",
                        description: isCompetitiveBidding
                            ? "Supplier invitations are in place. BAC should verify the bidding documents and ensure applicable public-notice and posting requirements are satisfied before publication."
                            : isLimitedSourceBidding
                                ? "Selected supplier invitations are in place. BAC should verify supplier eligibility and applicable limited-source requirements before publication."
                                : "Supplier invitations are in place. Review the RFQ, then publish it to open the quotation period.",
                        tone: "ready",
                    }
                    : {
                        title: "Waiting for supplier preparation",
                        description: isCompetitiveBidding
                            ? "The draft is waiting for supplier preparation. Procurement Staff must select suppliers; required public notice and bidding procedures must also be handled as applicable."
                            : isLimitedSourceBidding
                                ? "The draft is waiting for selected eligible supplier invitations. Procurement Staff must invite at least one supplier before BAC can publish it."
                                : "The RFQ is still a draft. Procurement Staff must invite at least one supplier before BAC can publish it.",
                        tone: "waiting",
                    }
            : rfq.status === "PUBLISHED"
                ? {
                    title: "Quotation period is active",
                    description:
                        "Monitor supplier responses. BAC can close the RFQ according to the configured closing period, then proceed to evaluation.",
                    tone: "active",
                }
                : rfq.status === "CLOSED"
                    ? {
                        title: "Proceed to quotation evaluation",
                        description:
                            "The RFQ is closed. Continue to the BAC evaluation screen to assess submitted quotations and prepare the supplier recommendation.",
                        tone: "ready",
                    }
                    : rfq.status === "RECOMMENDED"
                        ? {
                            title: "Supplier recommendation submitted",
                            description:
                                "The BAC recommendation is ready for Procurement Head award approval.",
                            tone: "waiting",
                        }
                        : null;

    const noticeColors = nextAction && {
        ready: { bg: "#E6F4EA", color: "#1E7E34" },
        active: { bg: "#E0F3F8", color: "#1E6F86" },
        waiting: { bg: "#FFF3CD", color: "#8A6D00" },
    }[nextAction.tone];

    const tabs = [
        ["overview", "Overview"],
        ["items", "Procurement Items"],
        ["suppliers", `Suppliers (${suppliers.length})`],
        ["quotations", `Quotations (${quotations.length})`],
    ];

    return (
        <BACLayout>

            <BACPageHeader
                title={isCompetitiveBidding ? "Competitive Bidding Details" : "RFQ Details"}
                subtitle={isCompetitiveBidding
                    ? "Review the bidding draft, supplier preparation, and BAC publication stage."
                    : "Review, publish, and manage the BAC stage of the Request for Quotation."}
            />

            <PageTitle onBack={goBack} />

            {error && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            )}

            {/* Summary card (RFQ number, status, title + actions) */}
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

//                 <div>
//                     <div className="d-flex align-items-center gap-3 flex-wrap">
//                         <h3
//                             className="mb-0 fw-bold"
//                             style={{ fontSize: "1.4rem", color: INK, fontFamily }}
//                         >
//                             {rfq.rfq_number}
//                         </h3>
//                         <StatusBadge config={currentStatus} />
//                     </div>

                <div style={{ padding: "20px" }}>
                    <div className="row g-4 align-items-center">
                        <div className="col-lg-8">
                            <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                                <span
                                    style={{
                                        color: CRIMSON,
                                        fontSize: "11px",
                                        fontWeight: 800,
                                        letterSpacing: "0.06em",
                                        textTransform: "uppercase",
                                        fontFamily,
                                    }}
                                >
                                    {isCompetitiveBidding ? "BAC · Competitive Bidding" : isLimitedSourceBidding ? "BAC · Limited Source Bidding" : isCompetitiveDialogue ? "BAC · Competitive Dialogue" : "BAC · Request for Quotation"}
                                </span>

                                {renderPill(currentStatus, "lg")}
                            </div>


                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {rfq.title || "Request for Quotation"}
                    </p>
                </div>

                <div className="d-flex gap-2 flex-wrap">
                    {isDraft && (
                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                opacity: canPublish ? 1 : 0.55,
                            }}
                            onClick={handlePublishClick}
                            disabled={publishing}
                        >
                            <IconSend />
                            Publish RFQ
                        </button>
                    )}

                    {isPublished && (
                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                opacity: closing ? 0.65 : 1,
                            }}
                            onClick={() => setShowCloseModal(true)}
                            disabled={closing}
                        >
                            <IconLock />
                            Close RFQ
                        </button>
                    )}


//                     {rfq.status === "CLOSED" && (
//                         <button
//                             type="button"
//                             style={styles.primaryBtn}
//                             onClick={() => navigate(`/bac/evaluation/${rfq.id}`)}
//                         >
//                             <IconClipboardCheck />
//                             Continue to Evaluation
//                         </button>
//                     )}

//                     {rfq.status === "RECOMMENDED" && (
//                         <button
//                             type="button"
//                             style={styles.primaryBtn}
//                             onClick={() => navigate(`/bac/evaluation/${rfq.id}`)}
//                         >
//                             <IconEye />
//                             View Evaluation
//                         </button>
//                     )}
//                 </div>
//             </div>

                {(rfq.status === "DRAFT" || rfq.status === "PUBLISHED") && (
                    <div
                        style={{
                            padding: "12px 20px",
                            borderTop: `1px solid ${BORDER}`,
                            backgroundColor: rfq.status === "DRAFT" ? "#FFF9F9" : "#FAFCFD",
                        }}
                    >
                        <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                            <div
                                className="d-flex align-items-center gap-2"
                                style={{
                                    color: rfq.status === "DRAFT" ? CRIMSON : BLUE,
                                    fontSize: "11.5px",
                                    fontWeight: 700,
                                    fontFamily,
                                }}
                            >
                                {rfq.status === "DRAFT" ? (
                                    <ShieldCheck size={15} />
                                ) : (
                                    <CalendarClock size={15} />
                                )}
                                {rfq.status === "DRAFT"
                                    ? isDirectContracting
                                        ? "Confirm exactly one selected supplier before publication."
                                        : isCompetitiveBidding
                                            ? "Review the bidding documents and supplier preparation; complete required public notice/posting separately as applicable."
                                            : "Check supplier invitations before publication."
                                    : `Closing date: ${formatDate(rfq.closing_date, true)}`}
                            </div>

                            <div className="d-flex gap-2 flex-wrap">
                                {rfq.status === "DRAFT" && (
                                    <button
                                        type="button"
                                        style={{
                                            ...primaryButton,
                                            opacity: canPublish ? 1 : 0.55,
                                        }}
                                        onClick={() => {
                                            if (canPublish) {
                                                setShowPublishModal(true);
                                            } else if (isDirectContracting) {
                                                alert(
                                                    "Direct Contracting requires exactly one selected supplier before the RFQ can be published."
                                                );
                                            } else {
                                                alert(
                                                    "At least one supplier must be invited before the RFQ can be published."
                                                );
                                            }
                                        }}
                                        disabled={publishing}
                                    >
                                        <Send size={14} />
                                        {isCompetitiveBidding ? "Proceed to Publication" : "Publish RFQ"}
                                    </button>
                                )}


            {/* Stage guidance */}
            {nextAction?.tone === "waiting" && (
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
            )}
            
            
            {/* WORKFLOW */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div style={{ padding: "14px 17px" }}>
                    <div className="row g-3 align-items-center">
                        <div className="col-xl-4">
                            <div
                                style={{
                                    color: CRIMSON,
                                    fontWeight: 800,
                                    fontSize: "11px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                    fontFamily,
                                }}
                            >
                                {isDirectContracting
                                    ? "Direct Contracting BAC Workflow"
                                    : isCompetitiveBidding
                                        ? "Competitive Bidding BAC Workflow"
                                        : isLimitedSourceBidding
                                            ? "Limited Source Bidding BAC Workflow"
                                            : isCompetitiveDialogue
                                                ? "Competitive Dialogue BAC Workflow"
                                                : "SVP BAC Workflow"}
                            </div>
                            <div
                                style={{
                                    color: MUTED,
                                    fontSize: "11.5px",
                                    marginTop: "3px",
                                    lineHeight: 1.45,
                                    fontFamily,
                                }}
                            >
                                {isDirectContracting
                                    ? "Staff prepares the RFQ with one selected supplier. BAC reviews and publishes it, then proceeds to quotation evaluation."
                                    : isCompetitiveBidding
                                        ? "Staff prepares the shared RFQ/invitation record. BAC verifies bidding documents and applicable publication requirements, then manages the submission period and evaluation."
                                        : isLimitedSourceBidding
                                            ? "Staff invites the selected eligible suppliers through the shared RFQ workflow. BAC reviews the invitation list and applicable limited-source requirements before opening the submission period."
                                            : "Staff prepares the RFQ. BAC publishes and closes it, then moves the closed RFQ into quotation evaluation."}
                            </div>
                        </div>

                        <div className="col-xl-8">
                            <div className="row g-2">
                                {[
                                    ["01", "RFQ Created", "Draft prepared"],
                                    ["02", "BAC Review", "Check suppliers"],
                                    ["03", "Published", "Quotation period"],
                                    ["04", "Closed", "Ready to evaluate"],
                                    ["05", "Evaluation", "Recommend supplier"],
                                ].map(([number, title, description]) => {
                                    const numericStep = Number(number);
                                    const active = workflowStep === numericStep;
                                    const complete = workflowStep > numericStep;

                                    return (
                                        <div
                                            className="col-6 col-lg"
                                            key={number}
                                        >
                                            <div
                                                style={{
                                                    height: "100%",
                                                    borderRadius: "10px",
                                                    border: `1px solid ${active ? "#DCAEB2" : BORDER
                                                        }`,
                                                    backgroundColor: active
                                                        ? "#FFF7F7"
                                                        : complete
                                                            ? "#F9FBF9"
                                                            : SOFT,
                                                    padding: "9px 10px",
                                                }}
                                            >
                                                <div className="d-flex align-items-center gap-2">
                                                    <div
                                                        style={{
                                                            width: "24px",
                                                            height: "24px",
                                                            borderRadius: "50%",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            backgroundColor: active
                                                                ? CRIMSON
                                                                : complete
                                                                    ? "#E3F6E8"
                                                                    : "#ECEAE7",
                                                            color: active
                                                                ? "#FFF"
                                                                : complete
                                                                    ? GREEN
                                                                    : MUTED,
                                                            fontSize: "8.5px",
                                                            fontWeight: 850,
                                                            flexShrink: 0,
                                                            fontFamily,
                                                        }}
                                                    >
                                                        {complete ? (
                                                            <Check size={12} />
                                                        ) : (
                                                            number
                                                        )}
                                                    </div>

                                                    <div
                                                        style={{
                                                            color: active ? CRIMSON : INK,
                                                            fontWeight: 750,
                                                            fontSize: "10px",
                                                            lineHeight: 1.2,
                                                            fontFamily,
                                                        }}
                                                    >
                                                        {title}
                                                    </div>
                                                </div>



            {/* KPI cards */}
            <div style={styles.cardGrid} className="bac-rfq-kpi-grid"


                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>PROCUREMENT ITEMS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{items.length}</p>
                        <p style={styles.statSubtext}>{formatCurrency(grandTotal)} estimated</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconDepartments />
                        <p style={styles.statLabel}>INVITED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{invitedCount}</p>
                        <p style={styles.statSubtext}>Suppliers invited</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>RESPONDED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{respondedCount}</p>
                        <p style={styles.statSubtext}>Have responded</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFile />
                        <p style={styles.statLabel}>QUOTATIONS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{quotationCount}</p>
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
                <div className="row g-3">

                    <div className="col-xl-7">

                        <SectionCard title="RFQ Information">
                            <div className="row g-4">

                                <InfoField label="RFQ Number" cols="col-md-6">
                                    {rfq.rfq_number}
                                </InfoField>

                                <InfoField label="Status" cols="col-md-6">
                                    <StatusBadge config={currentStatus} />
                                </InfoField>

                                <InfoField label="Procurement Method" cols="col-md-6">
                                    {procurementMethodLabel}
                                </InfoField>

                                <InfoField label="Title" cols="col-12" plain>
                                    {rfq.title || "-"}
                                </InfoField>

                                <InfoField label="Closing Date" cols="col-md-6">
                                    {formatDate(rfq.closing_date, true)}
                                </InfoField>

                                <InfoField label="Published Date" cols="col-md-6">
                                    {formatDate(rfq.published_at, true)}
                                </InfoField>

                            </div>
                        </SectionCard>

                        <SectionCard title="Purchase Request Information">
                            <div className="row g-4">

                                <InfoField label="PR Number" cols="col-md-6">
                                    {rfq.purchase_request?.pr_number || "-"}
                                </InfoField>

                                <InfoField label="Department" cols="col-md-6">
                                    {rfq.purchase_request?.department ||
                                        rfq.purchase_request?.department_name ||
                                        "-"}
                                </InfoField>

                                <InfoField label="Purpose" cols="col-12" plain>
                                    {rfq.purchase_request?.purpose || "-"}
                                </InfoField>

                                <InfoField label="Total Budget" cols="col-md-6">
                                    <span style={{ color: CRIMSON }}>
                                        {formatCurrency(rfq.purchase_request?.total_amount)}
                                    </span>
                                </InfoField>

                            </div>
                        </SectionCard>

                    </div>

                    <div className="col-xl-5">


                        <SectionCard title="RFQ Timing">

                            <div style={{ padding: "16px 17px" }}>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: "#5F6268",
                                        lineHeight: 1.65,
                                        fontFamily,
                                    }}
                                >
                                    {isDirectContracting
                                        ? "BAC owns the publication and closing stages of this Direct Contracting RFQ and takes the closed RFQ into quotation evaluation."
                                        : isCompetitiveBidding
                                            ? "BAC reviews the bidding documents and oversees the applicable publication and submission stages before proceeding to evaluation. The shared supplier-invitation screen does not replace any required public notice or formal bidding steps."
                                            : isLimitedSourceBidding
                                                ? "BAC reviews the selected supplier list and applicable limited-source requirements, then manages the submission period and evaluation using the shared RFQ workflow."
                                                : "BAC owns the publication and closing stages of this RFQ and takes the closed RFQ into quotation evaluation."}
                                </div>

                            <div className="d-flex align-items-start gap-3 mb-4">
                                <IconCalendarClock />
                                <div>
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Closing Date
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>
                                        {formatDate(rfq.closing_date, true)}
                                    </div>
                                </div>
                            </div>

                            <div className="d-flex align-items-start gap-3">
                                <IconUsers />
                                <div>
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        Response Coverage
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>
                                        {invitedCount} invited · {respondedCount} responded
                                    </div>
                                </div>
                            </div>

                        </SectionCard>

                    </div>

                </div>
            )}

            {/* Items */}
            {activeTab === "items" && (
                <TableCard
                    title="Procurement Items"
                    right={
                        <span className="small fw-semibold text-muted" style={{ fontFamily }}>
                            {items.length} item{items.length === 1 ? "" : "s"}
                        </span>
                    }
                >
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: CRIMSON }}>

                                    <Th className="ps-3">#</Th>
                                    <Th>Item Name</Th>
                                    <Th>Specifications</Th>
                                    <Th>Unit</Th>
                                    <Th className="text-center">Quantity</Th>
                                    <Th className="text-end">Estimated Unit Cost</Th>
                                    <Th className="text-end pe-3">Estimated Total</Th>

                                </tr>

                            </thead>

                            <tbody>

                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-5 text-muted">
                                            <div className="fw-bold" style={{ color: "#3A3A3A" }}>
                                                No procurement items found
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item, index) => (
                                        <tr key={item.id ?? index}>

                                            <td className="ps-3">{index + 1}</td>

                                            <td className="fw-semibold">{item.item_name || "-"}</td>

                                            <td style={{ minWidth: "250px" }}>{item.specification || "-"}</td>

                                            <td>{item.unit || "-"}</td>

                                            <td className="text-center">{item.quantity ?? "-"}</td>

                                            <td className="text-end text-nowrap">
                                                {formatCurrency(getItemUnitCost(item))}
                                            </td>

                                            <td className="text-end text-nowrap fw-bold pe-3">
                                                {formatCurrency(getItemTotal(item))}
                                            </td>

                                        </tr>
                                    ))
                                )}

                            </tbody>

                            <tfoot>
                                <tr>
                                    <td colSpan="6" className="text-end fw-bold py-3" style={{ color: CRIMSON }}>
                                        Grand Total
                                    </td>
                                    <td className="text-end fw-bold py-3 pe-3 text-nowrap" style={{ color: CRIMSON }}>
                                        {formatCurrency(grandTotal)}
                                    </td>
                                </tr>
                            </tfoot>

                        </table>
                    </div>
                </TableCard>
            )}

            {/* Suppliers */}
            {activeTab === "suppliers" && (

//                 <TableCard
//                     title="Invited Suppliers"
//                     right={

                <div style={{ ...cardStyle, marginBottom: "16px" }}>
                    <div style={cardHeaderStyle}>
                        <div>
                            <h5 style={cardTitleStyle}>Invited Suppliers</h5>
                            <div
                                style={{
                                    color: MUTED,
                                    fontSize: "11px",
                                    marginTop: "2px",
                                    fontFamily,
                                }}
                            >
                                {isDirectContracting
                                    ? "Single supplier selected for Direct Contracting."
                                    : isCompetitiveBidding
                                        ? "Supplier invitation status prepared by Procurement Staff; verify applicable bidding notice requirements separately."
                                        : isLimitedSourceBidding
                                            ? "Selected supplier invitations prepared by Procurement Staff; verify applicable limited-source eligibility requirements."
                                            : "Supplier invitation status prepared by Procurement Staff."}
                            </div>
                        </div>

                        <span
                            className="badge rounded-pill px-3 py-2"
                            style={{
                                backgroundColor: invitedCount > 0 ? "#E6F4EA" : "#EAEAEA",
                                color: invitedCount > 0 ? "#1E7E34" : "#555555",
                                fontWeight: 600,
                                fontSize: "0.75rem",
                            }}
                        >
                            {invitedCount} invited
                        </span>
                    }
                >
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>


                    {suppliers.length === 0 ? (
                        <div
                            style={{
                                textAlign: "center",
                                padding: "52px 20px",
                                color: "#9A9A9A",
                                fontFamily,
                            }}
                        >
                            <Building2
                                size={37}
                                strokeWidth={1.5}
                                style={{ marginBottom: "12px" }}
                            />
                            <h6
                                style={{
                                    fontWeight: 750,
                                    color: "#3A3A3A",
                                    marginBottom: "5px",
                                    fontFamily,
                                }}
                            >
                                No suppliers invited yet
                            </h6>
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: "12px",
                                    lineHeight: 1.5,
                                    fontFamily,
                                }}
                            >
                                {isDirectContracting
                                    ? "Procurement Staff must select exactly one supplier before BAC can publish this RFQ."
                                    : isCompetitiveBidding
                                        ? "Procurement Staff must select suppliers. BAC must also ensure applicable bidding publication and notice requirements are fulfilled before proceeding."
                                        : isLimitedSourceBidding
                                            ? "Procurement Staff must invite the selected eligible suppliers. BAC should verify applicable limited-source requirements before publication."
                                            : "Procurement Staff must invite suppliers before BAC can publish this RFQ."}
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr style={{ backgroundColor: "#8B0000" }}>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Company
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Contact Person
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Email
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-center"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Status
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Invited
                                        </th>

                                    </tr>
                                ) : (
                                    suppliers.map((supplier, index) => (
                                        <tr key={supplier.supplier_id ?? supplier.id ?? index}>

                                            <td className="ps-3 fw-semibold">
                                                {supplier.company_name || "Unnamed Supplier"}
                                            </td>

                                            <td>{supplier.contact_person || "-"}</td>

                                            <td>{supplier.email || "-"}</td>

                                            <td className="text-center">
                                                <StatusBadge
                                                    config={getPillConfig(supplierStatusColors, supplier.status)}
                                                />
                                            </td>

                                            <td className="text-nowrap">
                                                {formatDate(supplier.invited_at, true)}
                                            </td>

                                        </tr>
                                    ))
                                )}

                            </tbody>

                        </table>
                    </div>
                </TableCard>
            )}

            {/* Quotations */}
            {activeTab === "quotations" && (
                <TableCard
                    title="Submitted Quotations"
                    right={
                        <span className="small fw-semibold text-muted" style={{ fontFamily }}>
                            {quotations.length} quotation{quotations.length === 1 ? "" : "s"}
                        </span>
                    }
                >
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: CRIMSON }}>

                                    <Th className="ps-3">Supplier</Th>
                                    <Th className="text-end">Total Amount</Th>
                                    <Th>Submitted</Th>
                                    <Th>Status</Th>
                                    <Th className="text-center">Action</Th>

                                </tr>

                            </thead>

                            <tbody>

                                {quotations.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            <div className="fw-bold" style={{ color: "#3A3A3A" }}>
                                                No quotations submitted yet
                                            </div>
                                            <div className="small">
                                                Supplier quotations will appear here after submission.
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    quotations.map((quotation, index) => (
                                        <tr key={quotation.quotation_id ?? quotation.id ?? index}>

                                            <td className="ps-3">
                                                <div className="fw-semibold">
                                                    {quotation.company_name || "Unnamed Supplier"}
                                                </div>
                                                <div className="small text-muted">
                                                    {quotation.email || "No email"}
                                                </div>
                                            </td>

                                            <td className="text-end text-nowrap fw-semibold">
                                                {formatCurrency(quotation.total_amount)}
                                            </td>

                                            <td className="text-nowrap">
                                                {formatDate(quotation.submitted_at, true)}
                                            </td>

                                            <td>
                                                <StatusBadge
                                                    config={getPillConfig(quotationStatusColors, quotation.status)}
                                                />
                                            </td>

                                            <td className="text-center">
                                                <button
                                                    className="btn btn-sm d-inline-flex align-items-center gap-2"
                                                    onClick={() =>
                                                        handleViewQuotation(
                                                            quotation.quotation_id ?? quotation.id
                                                        )
                                                    }
                                                    disabled={loadingQuotation}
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
                                                    <IconEye />
                                                    VIEW
                                                </button>
                                            </td>

                                        </tr>
                                    ))
                                )}

                            </tbody>

                        </table>
                    </div>
                </TableCard>
            )}

            <PublishRFQModal
                show={showPublishModal}
                onClose={() => setShowPublishModal(false)}
                onConfirm={handlePublish}
                loading={publishing}
                rfqNumber={rfq.rfq_number}
            />

            <CloseRFQModal
                show={showCloseModal}
                onClose={() => setShowCloseModal(false)}
                onConfirm={handleCloseRFQ}
                loading={closing}
                rfqNumber={rfq.rfq_number}
            />

            <ViewQuotationModal
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {
                    setShowQuotationModal(false);
                    setSelectedQuotation(null);
                }}
            />

            <style>{`
                @media (max-width: 1100px) {
                    .bac-rfq-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .bac-rfq-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </BACLayout>
    );
};

export default BACRFQDetails;
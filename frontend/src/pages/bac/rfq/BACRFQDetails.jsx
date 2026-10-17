import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    CalendarClock,
    Check,
    CheckCircle2,
    ClipboardCheck,
    Eye,
    FileCheck2,
    FileText,
    Lock,
    Mail,
    RefreshCw,
    Send,
    ShieldCheck,
    Users,
} from "lucide-react";

import BACLayout from "../../../layouts/BACLayout";
import BACPageHeader from "../../../components/bac/BACPageHeader";
import PublishRFQModal from "../../../components/department/modals/PublishRFQModal";
import CloseRFQModal from "../../../components/procurement/modals/CloseRFQModal";
import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";

import {
    getRFQDetails,
    publishRFQ,
    closeRFQ,
} from "../../../services/rfqService";

import { getQuotationDetails } from "../../../services/quotationEvaluationService";

const CRIMSON = "#7A1620";
const CRIMSON_DARK = "#64111A";
const INK = "#1F2329";
const MUTED = "#6B7280";
const SOFT_MUTED = "#8A8F98";
const BORDER = "#E9E7E4";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const BLUE = "#1E86A8";
const WARNING = "#B8860B";
const PURPLE = "#6B4BA1";
const RED = "#C0392B";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    border: `1px solid ${BORDER}`,
    boxShadow: "0 2px 10px rgba(0,0,0,0.045)",
    overflow: "hidden",
};

const cardHeaderStyle = {
    padding: "13px 18px",
    borderBottom: `1px solid ${BORDER}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
};

const cardTitleStyle = {
    margin: 0,
    fontWeight: 750,
    color: CRIMSON,
    fontSize: "15px",
    fontFamily,
};

const labelStyle = {
    fontSize: "11px",
    color: "#7A7A7A",
    fontWeight: 600,
    display: "block",
    marginBottom: "5px",
    fontFamily,
};

const valueStyle = {
    fontSize: "14px",
    fontWeight: 650,
    color: INK,
    fontFamily,
};

const primaryButton = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "9px 15px",
    fontWeight: 700,
    fontSize: "12px",
    cursor: "pointer",
    fontFamily,
    whiteSpace: "nowrap",
};

const outlineButton = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    backgroundColor: "#FFFFFF",
    color: CRIMSON,
    border: `1px solid ${CRIMSON}`,
    borderRadius: "8px",
    padding: "8px 14px",
    fontWeight: 700,
    fontSize: "12px",
    cursor: "pointer",
    fontFamily,
    whiteSpace: "nowrap",
};

const statusColors = {
    DRAFT: { bg: "#F1F1F1", color: "#666666", label: "Draft" },
    PUBLISHED: { bg: "#E0F3F8", color: BLUE, label: "Published" },
    CLOSED: { bg: "#FFF4DA", color: WARNING, label: "Closed" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: BLUE, label: "Under Evaluation" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    AWARDED: { bg: "#E3F6E8", color: GREEN, label: "Awarded" },
    CANCELLED: { bg: "#FCE6E6", color: RED, label: "Cancelled" },
};

const supplierStatusColors = {
    INVITED: { bg: "#E0F3F8", color: BLUE, label: "Invited" },
    VIEWED: { bg: "#FFF4DA", color: WARNING, label: "Viewed" },
    RESPONDED: { bg: "#E3F6E8", color: GREEN, label: "Responded" },
    DECLINED: { bg: "#FCE6E6", color: RED, label: "Declined" },
};

const quotationStatusColors = {
    SUBMITTED: { bg: "#E0F3F8", color: BLUE, label: "Submitted" },
    UNDER_EVALUATION: { bg: "#FFF4DA", color: WARNING, label: "Under Evaluation" },
    AWARDED: { bg: "#E3F6E8", color: GREEN, label: "Awarded" },
    NOT_AWARDED: { bg: "#F1F1F1", color: "#666666", label: "Not Awarded" },
    REJECTED: { bg: "#FCE6E6", color: RED, label: "Rejected" },
};

const renderPill = (config, size = "md") => {
    const colors = config || {
        bg: "#F1F1F1",
        color: "#666666",
        label: "Unknown",
    };

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                padding: size === "lg" ? "7px 15px" : "5px 12px",
                borderRadius: "999px",
                fontSize: size === "lg" ? "12px" : "11px",
                fontWeight: 750,
                letterSpacing: "0.2px",
                backgroundColor: colors.bg,
                color: colors.color,
                whiteSpace: "nowrap",
                fontFamily,
            }}
        >
            {colors.label}
        </span>
    );
};

const getPillConfig = (map, status) =>
    map[status] || {
        bg: "#F1F1F1",
        color: "#666666",
        label: String(status || "Unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    };

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDate = (date, includeTime = false) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        ...(includeTime
            ? { hour: "2-digit", minute: "2-digit" }
            : {}),
    });
};

const getItemTotal = (item) =>
    Number(item?.estimated_total ?? item?.line_total ?? 0);

const getItemUnitCost = (item) =>
    Number(item?.unit_cost ?? item?.estimated_unit_cost ?? item?.unit_price ?? 0);

const BACRFQDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    const [showPublishModal, setShowPublishModal] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [showCloseModal, setShowCloseModal] = useState(false);
    const [closing, setClosing] = useState(false);

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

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
                setSuccessMessage("");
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

    const handleRefresh = async () => {
        try {
            setRefreshing(true);
            setError("");
            await fetchRFQ();
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to refresh the RFQ."
            );
        } finally {
            setRefreshing(false);
        }
    };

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
            setSuccessMessage("");

            await publishRFQ(id);
            setShowPublishModal(false);
            setSuccessMessage("RFQ published successfully.");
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
            setSuccessMessage("");

            await closeRFQ(id);
            setShowCloseModal(false);
            setSuccessMessage("RFQ closed successfully.");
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

    if (loading) {
        return (
            <BACLayout>
                <BACPageHeader
                    title={isCompetitiveBidding ? "Competitive Bidding Details" : "RFQ Details"}
                    subtitle={isCompetitiveBidding
                        ? "Review the bidding draft, supplier preparation, and BAC publication stage."
                        : "Review, publish, and manage the BAC stage of the Request for Quotation."}
                />

                <div
                    style={{
                        minHeight: "52vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: "10px",
                        color: MUTED,
                        fontFamily,
                    }}
                >
                    <RefreshCw
                        size={28}
                        color={CRIMSON}
                        style={{
                            animation: "bac-rfq-spin 1s linear infinite",
                        }}
                    />
                    <div style={{ fontWeight: 650 }}>
                        Loading RFQ details...
                    </div>
                </div>

                <style>{`
                    @keyframes bac-rfq-spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}</style>
            </BACLayout>
        );
    }

    if (!rfq) {
        return (
            <BACLayout>
                <BACPageHeader
                    title="RFQ Details"
                    subtitle="Request for Quotation"
                />

                <div
                    className="alert alert-danger d-flex align-items-center gap-2"
                    style={{ fontFamily }}
                >
                    <FileText size={18} />
                    <span>{error || "RFQ not found."}</span>
                </div>

                <button
                    type="button"
                    style={outlineButton}
                    onClick={() => navigate("/bac/rfq")}
                >
                    <ArrowLeft size={15} />
                    Back to RFQs
                </button>
            </BACLayout>
        );
    }

    const currentStatus = getPillConfig(statusColors, rfq.status);

    const workflowStep =
        rfq.status === "DRAFT"
            ? 2
            : rfq.status === "PUBLISHED"
                ? 3
                : rfq.status === "CLOSED"
                    ? 4
                    : 5;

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
                        tone: "evaluate",
                    }
                    : rfq.status === "RECOMMENDED"
                        ? {
                            title: "Supplier recommendation submitted",
                            description:
                                "The BAC recommendation is ready for Procurement Head award approval.",
                            tone: "waiting",
                        }
                        : {
                            title: "RFQ processing continues in the next stage",
                            description:
                                "No BAC RFQ action is required at the current status.",
                            tone: "waiting",
                        };

    return (
        <BACLayout>
            <BACPageHeader
                title={isCompetitiveBidding ? "Competitive Bidding Details" : "RFQ Details"}
                subtitle={isCompetitiveBidding
                    ? "Review the bidding draft, supplier preparation, and BAC publication stage."
                    : "Review, publish, and manage the BAC stage of the Request for Quotation."}
            />

            <div
                className="d-flex justify-content-between align-items-center mb-3"
                style={{ gap: "10px", flexWrap: "wrap" }}
            >
                <button
                    type="button"
                    className="btn btn-link text-decoration-none px-0"
                    onClick={() => navigate("/bac/rfq")}
                    style={{
                        color: CRIMSON,
                        fontWeight: 750,
                        fontFamily,
                    }}
                >
                    <ArrowLeft size={16} className="me-1" />
                    Back to RFQs
                </button>

                <button
                    type="button"
                    style={{
                        ...outlineButton,
                        color: INK,
                        borderColor: "#D9DDE2",
                    }}
                    onClick={handleRefresh}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={15}
                        style={
                            refreshing
                                ? {
                                    animation:
                                        "bac-rfq-spin 1s linear infinite",
                                }
                                : undefined
                        }
                    />
                    Refresh
                </button>
            </div>

            {(error || successMessage) && (
                <div className="mb-3">
                    {error && (
                        <div
                            className="alert alert-danger mb-2"
                            style={{ fontFamily }}
                        >
                            {error}
                        </div>
                    )}
                    {successMessage && (
                        <div
                            className="alert alert-success mb-0"
                            style={{ fontFamily }}
                        >
                            {successMessage}
                        </div>
                    )}
                </div>
            )}

            {/* HERO */}
            <div
                style={{
                    ...cardStyle,
                    marginBottom: "16px",
                    background:
                        "linear-gradient(135deg, #FFFFFF 0%, #FCF7F6 100%)",
                }}
            >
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

                            <div className="d-flex align-items-end gap-3 flex-wrap">
                                <h2
                                    style={{
                                        margin: 0,
                                        color: INK,
                                        fontSize: "25px",
                                        fontWeight: 800,
                                        lineHeight: 1.15,
                                        fontFamily,
                                    }}
                                >
                                    {rfq.rfq_number}
                                </h2>

                                <span
                                    style={{
                                        color: SOFT_MUTED,
                                        fontSize: "12px",
                                        fontFamily,
                                    }}
                                >
                                    BAC Processing Workspace
                                </span>
                            </div>

                            <p
                                style={{
                                    margin: "7px 0 0",
                                    color: "#5E636A",
                                    fontSize: "14px",
                                    lineHeight: 1.5,
                                    fontFamily,
                                    maxWidth: "900px",
                                }}
                            >
                                {rfq.title || "Request for Quotation"}
                            </p>
                        </div>

                        <div className="col-lg-4">
                            <div
                                style={{
                                    padding: "14px 15px",
                                    borderRadius: "11px",
                                    border: `1px solid ${BORDER}`,
                                    backgroundColor: "#FFFFFF",
                                }}
                            >
                                <div style={labelStyle}>BAC Current Action</div>

                                <div className="d-flex align-items-center gap-2">
                                    <div
                                        style={{
                                            width: "36px",
                                            height: "36px",
                                            borderRadius: "10px",
                                            backgroundColor: "#FFF0F0",
                                            color: CRIMSON,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {rfq.status === "DRAFT" ? (
                                            <Send size={17} />
                                        ) : rfq.status === "PUBLISHED" ? (
                                            <Lock size={17} />
                                        ) : rfq.status === "CLOSED" ? (
                                            <ClipboardCheck size={17} />
                                        ) : (
                                            <CheckCircle2 size={17} />
                                        )}
                                    </div>

                                    <div>
                                        <div
                                            style={{
                                                color: INK,
                                                fontWeight: 750,
                                                fontSize: "13px",
                                                fontFamily,
                                            }}
                                        >
                                            {nextAction.title}
                                        </div>
                                        <div
                                            style={{
                                                color: MUTED,
                                                fontSize: "11px",
                                                marginTop: "2px",
                                                fontFamily,
                                            }}
                                        >
                                            BAC-controlled workflow stage
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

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

                                {rfq.status === "PUBLISHED" && (
                                    <button
                                        type="button"
                                        style={primaryButton}
                                        onClick={() => setShowCloseModal(true)}
                                        disabled={closing}
                                    >
                                        <Lock size={14} />
                                        Close RFQ
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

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

                                                <div
                                                    style={{
                                                        color: MUTED,
                                                        fontSize: "9px",
                                                        marginTop: "6px",
                                                        lineHeight: 1.3,
                                                        fontFamily,
                                                    }}
                                                >
                                                    {description}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI */}
            <div className="row g-3" style={{ marginBottom: "16px" }}>
                {[
                    {
                        icon: <FileText size={16} color={CRIMSON} />,
                        label: "PROCUREMENT ITEMS",
                        value: items.length,
                        subtext: `${formatCurrency(grandTotal)} estimated`,
                    },
                    {
                        icon: <Building2 size={16} color={CRIMSON} />,
                        label: "INVITED SUPPLIERS",
                        value: invitedCount,
                        subtext: "Suppliers invited",
                    },
                    {
                        icon: <Mail size={16} color={CRIMSON} />,
                        label: "RESPONDED SUPPLIERS",
                        value: respondedCount,
                        subtext: "Have responded",
                    },
                    {
                        icon: <FileCheck2 size={16} color={CRIMSON} />,
                        label: "QUOTATIONS",
                        value: quotationCount,
                        subtext: "Submitted",
                    },
                ].map((stat) => (
                    <div className="col-6 col-xl-3" key={stat.label}>
                        <div
                            style={{
                                ...cardStyle,
                                padding: "14px 16px",
                                height: "100%",
                            }}
                        >
                            <div className="d-flex align-items-center gap-2 mb-3">
                                {stat.icon}
                                <span
                                    style={{
                                        fontSize: "10.5px",
                                        fontWeight: 800,
                                        letterSpacing: "0.04em",
                                        color: CRIMSON,
                                        fontFamily,
                                    }}
                                >
                                    {stat.label}
                                </span>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "baseline",
                                    gap: "8px",
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: "26px",
                                        lineHeight: 1.1,
                                        fontWeight: 850,
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    {stat.value}
                                </span>
                                <span
                                    style={{
                                        color: "#9A9A9A",
                                        fontSize: "10.5px",
                                        fontFamily,
                                    }}
                                >
                                    {stat.subtext}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ACTION / NEXT STEP */}
            <div
                style={{
                    ...cardStyle,
                    marginBottom: "16px",
                    backgroundColor:
                        nextAction.tone === "ready" || nextAction.tone === "evaluate"
                            ? "#F7FBF8"
                            : nextAction.tone === "active"
                                ? "#FAFCFD"
                                : "#FFF9E8",
                }}
            >
                <div style={{ padding: "14px 17px" }}>
                    <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
                        <div className="d-flex align-items-start gap-2">
                            {nextAction.tone === "ready" || nextAction.tone === "evaluate" ? (
                                <CheckCircle2 size={19} color={GREEN} style={{ marginTop: "1px" }} />
                            ) : nextAction.tone === "active" ? (
                                <CalendarClock size={19} color={BLUE} style={{ marginTop: "1px" }} />
                            ) : (
                                <ShieldCheck size={19} color={WARNING} style={{ marginTop: "1px" }} />
                            )}

                            <div>
                                <div
                                    style={{
                                        color: INK,
                                        fontSize: "12.5px",
                                        fontWeight: 800,
                                        fontFamily,
                                    }}
                                >
                                    {nextAction.title}
                                </div>
                                <div
                                    style={{
                                        color: MUTED,
                                        fontSize: "11px",
                                        lineHeight: 1.55,
                                        marginTop: "3px",
                                        maxWidth: "900px",
                                        fontFamily,
                                    }}
                                >
                                    {nextAction.description}
                                </div>
                            </div>
                        </div>

                        {rfq.status === "CLOSED" && (
                            <button
                                type="button"
                                style={primaryButton}
                                onClick={() => navigate(`/bac/evaluation/${rfq.id}`)}
                            >
                                <ClipboardCheck size={14} />
                                Continue to Evaluation
                            </button>
                        )}

                        {rfq.status === "RECOMMENDED" && (
                            <button
                                type="button"
                                style={outlineButton}
                                onClick={() => navigate(`/bac/evaluation/${rfq.id}`)}
                            >
                                <Eye size={14} />
                                View Evaluation
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* TABS */}
            <div
                style={{
                    display: "flex",
                    gap: "4px",
                    borderBottom: `1px solid ${BORDER}`,
                    marginBottom: "16px",
                    flexWrap: "wrap",
                }}
            >
                {[
                    ["overview", "Overview"],
                    ["items", "Procurement Items"],
                    ["suppliers", `Suppliers (${suppliers.length})`],
                    ["quotations", `Quotations (${quotations.length})`],
                ].map(([key, label]) => (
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
                            padding: "10px 14px",
                            fontSize: "13px",
                            fontWeight: 700,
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

            {/* OVERVIEW */}
            {activeTab === "overview" && (
                <div className="row g-3">
                    <div className="col-xl-7">
                        <div style={{ ...cardStyle, marginBottom: "16px" }}>
                            <div style={cardHeaderStyle}>
                                <h5 style={cardTitleStyle}>RFQ Information</h5>
                            </div>

                            <div style={{ padding: "17px 18px" }}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <span style={labelStyle}>RFQ Number</span>
                                        <div style={valueStyle}>{rfq.rfq_number}</div>
                                    </div>

                                    <div className="col-md-6">
                                        <span style={labelStyle}>Status</span>
                                        {renderPill(currentStatus)}
                                    </div>

                                    <div className="col-md-6">
                                        <span style={labelStyle}>Procurement Method</span>
                                        <div style={valueStyle}>
                                            {procurementMethodLabel}
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <span style={labelStyle}>Title</span>
                                        <div
                                            style={{
                                                fontSize: "14px",
                                                color: "#3A3A3A",
                                                lineHeight: 1.5,
                                                fontFamily,
                                            }}
                                        >
                                            {rfq.title || "-"}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <span style={labelStyle}>Closing Date</span>
                                        <div style={valueStyle}>
                                            {formatDate(rfq.closing_date, true)}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <span style={labelStyle}>Published Date</span>
                                        <div style={valueStyle}>
                                            {formatDate(rfq.published_at, true)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ ...cardStyle, marginBottom: "16px" }}>
                            <div style={cardHeaderStyle}>
                                <h5 style={cardTitleStyle}>Purchase Request Information</h5>
                            </div>

                            <div style={{ padding: "17px 18px" }}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <span style={labelStyle}>PR Number</span>
                                        <div style={valueStyle}>
                                            {rfq.purchase_request?.pr_number || "-"}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <span style={labelStyle}>Department</span>
                                        <div style={valueStyle}>
                                            {rfq.purchase_request?.department ||
                                                rfq.purchase_request?.department_name ||
                                                "-"}
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <span style={labelStyle}>Purpose</span>
                                        <div
                                            style={{
                                                fontSize: "14px",
                                                color: "#3A3A3A",
                                                lineHeight: 1.5,
                                                fontFamily,
                                            }}
                                        >
                                            {rfq.purchase_request?.purpose || "-"}
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <span style={labelStyle}>Total Budget</span>
                                        <div
                                            style={{
                                                ...valueStyle,
                                                color: CRIMSON,
                                                fontSize: "15px",
                                            }}
                                        >
                                            {formatCurrency(
                                                rfq.purchase_request?.total_amount
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-xl-5">
                        <div
                            style={{
                                ...cardStyle,
                                marginBottom: "16px",
                                backgroundColor: "#FFF9F9",
                            }}
                        >
                            <div style={cardHeaderStyle}>
                                <div className="d-flex align-items-center gap-2">
                                    <ShieldCheck size={17} color={CRIMSON} />
                                    <h5 style={cardTitleStyle}>BAC Responsibility</h5>
                                </div>
                            </div>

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

                                <div className="mt-3">
                                    {[
                                        [
                                            rfq.status !== "DRAFT",
                                            isDirectContracting
                                                ? "Review single-supplier preparation"
                                                : "Review supplier preparation",
                                        ],
                                        [rfq.status !== "DRAFT", "Publish RFQ"],
                                        [!isDraft && !isPublished, "Monitor quotation period"],
                                        [!["DRAFT", "PUBLISHED"].includes(rfq.status), "Close and evaluate"],
                                    ].map(([complete, textValue]) => (
                                        <div
                                            className="d-flex align-items-center gap-2 mb-2"
                                            key={textValue}
                                        >
                                            <div
                                                style={{
                                                    width: "22px",
                                                    height: "22px",
                                                    borderRadius: "50%",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    backgroundColor: complete
                                                        ? "#E3F6E8"
                                                        : "#EFEDEA",
                                                    color: complete ? GREEN : "#9B9B9B",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {complete ? (
                                                    <Check size={12} />
                                                ) : (
                                                    <CalendarClock size={12} />
                                                )}
                                            </div>

                                            <span
                                                style={{
                                                    fontSize: "11.5px",
                                                    fontWeight: complete ? 650 : 550,
                                                    color: complete ? INK : MUTED,
                                                    fontFamily,
                                                }}
                                            >
                                                {textValue}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={cardStyle}>
                            <div style={cardHeaderStyle}>
                                <h5 style={cardTitleStyle}>RFQ Timing</h5>
                            </div>

                            <div style={{ padding: "16px 17px" }}>
                                <div className="d-flex align-items-start gap-3 mb-3">
                                    <CalendarClock
                                        size={18}
                                        color={CRIMSON}
                                        style={{ marginTop: "2px" }}
                                    />
                                    <div>
                                        <div style={labelStyle}>Closing Date</div>
                                        <div style={valueStyle}>
                                            {formatDate(rfq.closing_date, true)}
                                        </div>
                                    </div>
                                </div>

                                <div className="d-flex align-items-start gap-3">
                                    <Users
                                        size={18}
                                        color={CRIMSON}
                                        style={{ marginTop: "2px" }}
                                    />
                                    <div>
                                        <div style={labelStyle}>Response Coverage</div>
                                        <div style={valueStyle}>
                                            {invitedCount} invited · {respondedCount} responded
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ITEMS */}
            {activeTab === "items" && (
                <div style={{ ...cardStyle, marginBottom: "16px" }}>
                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>Procurement Items</h5>
                        <span
                            style={{
                                color: SOFT_MUTED,
                                fontSize: "12px",
                                fontWeight: 650,
                                fontFamily,
                            }}
                        >
                            {items.length} item{items.length === 1 ? "" : "s"}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    {[
                                        "#",
                                        "Item Name",
                                        "Specifications",
                                        "Unit",
                                        "Quantity",
                                        "Estimated Unit Cost",
                                        "Estimated Total",
                                    ].map((heading, index) => (
                                        <th
                                            key={heading}
                                            className={`text-uppercase small fw-semibold py-3 text-white ${index === 0 ? "ps-3" : ""
                                                } ${[4, 5, 6].includes(index)
                                                    ? "text-end"
                                                    : ""
                                                }`}
                                            style={{
                                                backgroundColor: "#8B0000",
                                                whiteSpace: "nowrap",
                                                paddingRight:
                                                    index === 6 ? "18px" : undefined,
                                                textAlign:
                                                    index === 4 ? "center" : undefined,
                                            }}
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {items.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center py-5 text-muted"
                                            style={{ fontFamily }}
                                        >
                                            No procurement items found.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item, index) => (
                                        <tr key={item.id ?? index}>
                                            <td className="ps-3">{index + 1}</td>
                                            <td
                                                className="fw-semibold"
                                                style={{ color: INK, fontFamily }}
                                            >
                                                {item.item_name || "-"}
                                            </td>
                                            <td
                                                style={{
                                                    minWidth: "250px",
                                                    color: "#4F5358",
                                                    fontFamily,
                                                }}
                                            >
                                                {item.specification || "-"}
                                            </td>
                                            <td style={{ fontFamily }}>
                                                {item.unit || "-"}
                                            </td>
                                            <td
                                                className="text-center"
                                                style={{ fontFamily }}
                                            >
                                                {item.quantity ?? "-"}
                                            </td>
                                            <td
                                                className="text-end"
                                                style={{
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                {formatCurrency(
                                                    getItemUnitCost(item)
                                                )}
                                            </td>
                                            <td
                                                className="text-end fw-bold"
                                                style={{
                                                    color: INK,
                                                    paddingRight: "18px",
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                {formatCurrency(getItemTotal(item))}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>

                            <tfoot>
                                <tr style={{ borderTop: "2px solid #F0F0F0" }}>
                                    <td
                                        colSpan="6"
                                        style={{
                                            padding: "15px 18px",
                                            textAlign: "right",
                                            fontWeight: 750,
                                            color: CRIMSON,
                                            fontFamily,
                                        }}
                                    >
                                        Grand Total
                                    </td>
                                    <td
                                        className="text-end"
                                        style={{
                                            padding: "15px 18px",
                                            fontWeight: 800,
                                            fontSize: "15px",
                                            color: CRIMSON,
                                            fontFamily,
                                        }}
                                    >
                                        {formatCurrency(grandTotal)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}

            {/* SUPPLIERS */}
            {activeTab === "suppliers" && (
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
                            style={{
                                backgroundColor:
                                    invitedCount > 0 ? "#E3F6E8" : "#F1F1F1",
                                color: invitedCount > 0 ? GREEN : MUTED,
                                borderRadius: "999px",
                                padding: "5px 10px",
                                fontSize: "10.5px",
                                fontWeight: 800,
                                fontFamily,
                            }}
                        >
                            {invitedCount} invited
                        </span>
                    </div>

                    {isDirectContracting && suppliers.length === 1 && (
                        <div
                            style={{
                                margin: "0 17px 14px",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                backgroundColor: "#F7FBF8",
                                border: "1px solid #CFE8D7",
                                color: "#246B3E",
                                fontSize: "11.5px",
                                lineHeight: 1.5,
                                fontFamily,
                            }}
                        >
                            Direct Contracting supplier requirement is satisfied: exactly one supplier has been selected.
                        </div>
                    )}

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
                                </thead>
                                <tbody>
                                    {suppliers.map((supplier, index) => (
                                        <tr
                                            key={
                                                supplier.supplier_id ??
                                                supplier.id ??
                                                index
                                            }
                                        >
                                            <td
                                                className="ps-3 fw-semibold"
                                                style={{ color: INK, fontFamily }}
                                            >
                                                {supplier.company_name || "Unnamed Supplier"}
                                            </td>
                                            <td style={{ fontFamily }}>
                                                {supplier.contact_person || "-"}
                                            </td>
                                            <td style={{ fontFamily }}>
                                                {supplier.email || "-"}
                                            </td>
                                            <td className="text-center">
                                                {renderPill(
                                                    getPillConfig(
                                                        supplierStatusColors,
                                                        supplier.status
                                                    )
                                                )}
                                            </td>
                                            <td style={{ fontFamily }}>
                                                {formatDate(supplier.invited_at, true)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* QUOTATIONS */}
            {activeTab === "quotations" && (
                <div style={{ ...cardStyle, marginBottom: "16px" }}>
                    <div style={cardHeaderStyle}>
                        <div>
                            <h5 style={cardTitleStyle}>Submitted Quotations</h5>
                            <div
                                style={{
                                    color: MUTED,
                                    fontSize: "11px",
                                    marginTop: "2px",
                                    fontFamily,
                                }}
                            >
                                Review submitted quotation details before entering the evaluation workflow.
                            </div>
                        </div>
                        <span
                            style={{
                                color: SOFT_MUTED,
                                fontSize: "11px",
                                fontWeight: 700,
                                fontFamily,
                            }}
                        >
                            {quotations.length} quotation
                            {quotations.length === 1 ? "" : "s"}
                        </span>
                    </div>

                    {quotations.length === 0 ? (
                        <div
                            style={{
                                textAlign: "center",
                                padding: "52px 20px",
                                color: "#9A9A9A",
                                fontFamily,
                            }}
                        >
                            <FileCheck2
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
                                No quotations submitted yet
                            </h6>
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: "12px",
                                    fontFamily,
                                }}
                            >
                                Supplier quotations will appear here after submission.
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
                                            Supplier
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-end"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Total Amount
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Submitted
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Status
                                        </th>
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-center"
                                            style={{ backgroundColor: "#8B0000" }}
                                        >
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {quotations.map((quotation, index) => (
                                        <tr
                                            key={
                                                quotation.quotation_id ??
                                                quotation.id ??
                                                index
                                            }
                                        >
                                            <td className="ps-3">
                                                <div
                                                    className="fw-semibold"
                                                    style={{ color: INK, fontFamily }}
                                                >
                                                    {quotation.company_name ||
                                                        "Unnamed Supplier"}
                                                </div>
                                                <div
                                                    style={{
                                                        color: SOFT_MUTED,
                                                        fontSize: "10.5px",
                                                        marginTop: "2px",
                                                        fontFamily,
                                                    }}
                                                >
                                                    {quotation.email || "No email"}
                                                </div>
                                            </td>
                                            <td
                                                className="text-end fw-semibold"
                                                style={{
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                {formatCurrency(quotation.total_amount)}
                                            </td>
                                            <td
                                                style={{
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                {formatDate(quotation.submitted_at, true)}
                                            </td>
                                            <td>
                                                {renderPill(
                                                    getPillConfig(
                                                        quotationStatusColors,
                                                        quotation.status
                                                    )
                                                )}
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    type="button"
                                                    style={{
                                                        ...outlineButton,
                                                        padding: "6px 11px",
                                                        fontSize: "11px",
                                                    }}
                                                    onClick={() =>
                                                        handleViewQuotation(
                                                            quotation.quotation_id ??
                                                            quotation.id
                                                        )
                                                    }
                                                    disabled={loadingQuotation}
                                                >
                                                    <Eye size={13} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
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
                @keyframes bac-rfq-spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 767px) {
                    .table {
                        min-width: 900px;
                    }
                }
            `}</style>
        </BACLayout>
    );
};

export default BACRFQDetails;

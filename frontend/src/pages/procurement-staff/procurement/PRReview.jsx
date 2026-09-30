import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock3,
    FileText,
    Loader2,
    Search,
    Wallet,
} from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ReviewPRModal from "../../../components/procurement/modals/ReviewPRModal";

import {
    getPRDetails,
    getProcurementMethodCandidates,
    recommendProcurementMethod,
} from "../../../services/procurementService";

const CRIMSON = "#7A1620";
const INK = "#2B2B2B";
const MUTED = "#777777";
const BORDER = "#E9E5E0";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const WARNING = "#B8860B";
const BLUE = "#1E6F86";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const cardStyle = {
    backgroundColor: "#FFFFFF",
    border: `1px solid ${BORDER}`,
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
    overflow: "hidden",
};

const sectionHeaderStyle = {
    padding: "14px 18px",
    borderBottom: `1px solid ${BORDER}`,
};

const labelStyle = {
    display: "block",
    marginBottom: "4px",
    fontSize: "11px",
    fontWeight: 700,
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    fontFamily,
};

const valueStyle = {
    fontSize: "14px",
    fontWeight: 600,
    color: INK,
    fontFamily,
};

const primaryButton = {
    border: "none",
    borderRadius: "8px",
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    padding: "9px 15px",
    fontSize: "13px",
    fontWeight: 700,
    fontFamily,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
};

const secondaryButton = {
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    color: INK,
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
};

const statusConfig = {
    DRAFT: { label: "Draft", bg: "#F1F1F1", color: "#666666" },
    SUBMITTED: { label: "Submitted", bg: "#FFF4DA", color: WARNING },
    UNDER_REVIEW: { label: "Under Review", bg: "#E0F3F8", color: BLUE },
    APPROVED: { label: "Approved", bg: "#E3F6E8", color: GREEN },
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: "#C0392B" },
};

const procurementStatusConfig = {
    PENDING_MODE: {
        label: "Select Procurement Method",
        bg: "#FFF4DA",
        color: WARNING,
    },
    MODE_RECOMMENDED: {
        label: "Waiting for Head Approval",
        bg: "#E0F3F8",
        color: BLUE,
    },
    MODE_APPROVED: {
        label: "Method Approved",
        bg: "#E3F6E8",
        color: GREEN,
    },
    AWAITING_BAC: {
        label: "Waiting for BAC",
        bg: "#FFF4DA",
        color: WARNING,
    },
    BAC_IN_PROGRESS: {
        label: "BAC Processing",
        bg: "#EFE8F8",
        color: "#6B4BA1",
    },
    IN_PROGRESS: {
        label: "Procurement In Progress",
        bg: "#E8F2FF",
        color: "#2867A8",
    },
    AWARD_RECOMMENDED: {
        label: "Waiting for Award Approval",
        bg: "#F4EAFB",
        color: "#7B4A9E",
    },
    AWARDED: {
        label: "Awarded",
        bg: "#E3F6E8",
        color: GREEN,
    },
    COMPLETED: {
        label: "Completed",
        bg: "#E3F6E8",
        color: GREEN,
    },
    CANCELLED: {
        label: "Cancelled",
        bg: "#FCE6E6",
        color: "#C0392B",
    },
};

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const formatMethod = (method) => {
    if (!method) return "Not selected";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatRuleType = (type) => {
    if (!type) return "";

    return String(type)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const statusPill = (status, configMap = statusConfig) => {
    const config = configMap[status] || {
        label: String(status || "Unknown").replaceAll("_", " "),
        bg: "#F1F1F1",
        color: "#666666",
    };

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "5px 11px",
                borderRadius: "20px",
                backgroundColor: config.bg,
                color: config.color,
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontFamily,
            }}
        >
            {config.label}
        </span>
    );
};

const PRReview = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);
    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [error, setError] = useState("");

    const [showReviewModal, setShowReviewModal] = useState(false);

    const [candidates, setCandidates] = useState([]);
    const [selectedRuleId, setSelectedRuleId] = useState("");
    const [expandedRuleId, setExpandedRuleId] = useState(null);

    const [loadingCandidates, setLoadingCandidates] = useState(false);
    const [candidateError, setCandidateError] = useState("");
    const [recommending, setRecommending] = useState(false);
    const [actionMessage, setActionMessage] = useState("");

    useEffect(() => {
        loadPurchaseRequest();
    }, [id]);

    const loadPurchaseRequest = async () => {
        try {
            setLoading(true);
            setError("");
            setCandidateError("");
            setActionMessage("");
            setCandidates([]);
            setSelectedRuleId("");
            setExpandedRuleId(null);

            const response = await getPRDetails(id);
            const data = response.data?.data ?? response.data;

            setPurchaseRequest(data);

            const activity = data?.procurement_activity;

            if (data?.status === "APPROVED" && activity?.status === "PENDING_MODE") {
                await loadMethodCandidates();
            }
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to load Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    const loadMethodCandidates = async () => {
        try {
            setLoadingCandidates(true);
            setCandidateError("");

            const response = await getProcurementMethodCandidates(id);
            const data = response.data?.data ?? response.data;

            const list = Array.isArray(data?.candidates) ? data.candidates : [];

            setCandidates(list);

            if (list.length === 1) {
                setSelectedRuleId(String(list[0].id));
            }
        } catch (err) {
            console.error(err);

            setCandidates([]);
            setSelectedRuleId("");

            setCandidateError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to load applicable procurement methods."
            );
        } finally {
            setLoadingCandidates(false);
        }
    };

    const handleRecommend = async () => {
        if (!selectedRuleId || recommending) return;

        const selectedCandidate = candidates.find(
            (candidate) => String(candidate.id) === String(selectedRuleId)
        );

        const methodName = formatMethod(selectedCandidate?.procurement_method);

        const confirmed = window.confirm(
            `Recommend "${methodName}" for ${purchaseRequest?.pr_number}?`
        );

        if (!confirmed) return;

        try {
            setRecommending(true);
            setError("");
            setActionMessage("");

            const response = await recommendProcurementMethod(
                id,
                selectedRuleId
            );

            const data = response.data?.data ?? response.data;
            const currentActivity = purchaseRequest?.procurement_activity || {};

            const updatedActivity = {
                ...currentActivity,
                id: data.procurement_activity_id,
                procurement_method: data.procurement_method,
                procurement_rule: data.procurement_rule,
                requires_bac: data.requires_bac,
                status: data.status,
                method_recommended_by: data.recommended_by,
                method_recommended_at: data.recommended_at,
            };

            setPurchaseRequest((current) => ({
                ...current,
                procurement_activity: updatedActivity,
            }));

            setCandidates([]);
            setSelectedRuleId("");
            setExpandedRuleId(null);

            setActionMessage(
                response.data?.message ??
                "Procurement method recommended successfully."
            );
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to recommend the procurement method."
            );
        } finally {
            setRecommending(false);
        }
    };

    const activity = purchaseRequest?.procurement_activity;
    const activityStatus = activity?.status || "PENDING_MODE";
    const items = purchaseRequest?.items || [];

    const normalizedMethod = String(
        activity?.procurement_method || ""
    )
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "_");

    /*
     * BAC_IN_PROGRESS is already the gate that means BAC processing has
     * started. Keep the SVP method check, but do not hide the action merely
     * because requires_bac arrived as a string or is not included by the
     * current serializer.
     */

    const canCreateRFQ =
        ["SMALL_VALUE_PROCUREMENT", "DIRECT_CONTRACTING"].includes(
            normalizedMethod
        ) &&
        activityStatus === "BAC_IN_PROGRESS";

    const selectedCandidate = candidates.find(
        (candidate) => String(candidate.id) === String(selectedRuleId)
    );

    if (loading) {
        return (
            <ProcurementStaffLayout>
                <div
                    style={{
                        minHeight: "55vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: "10px",
                        color: MUTED,
                        fontFamily,
                    }}
                >
                    <Loader2
                        size={26}
                        color={CRIMSON}
                        style={{ animation: "spin 1s linear infinite" }}
                    />
                    Loading Purchase Request...
                </div>

                <style>{`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}</style>
            </ProcurementStaffLayout>
        );
    }

    if (error && !purchaseRequest) {
        return (
            <ProcurementStaffLayout>
                <div style={{ marginBottom: "18px" }}>
                    <button
                        type="button"
                        onClick={() => navigate("/staff/pr")}
                        style={secondaryButton}
                    >
                        <ArrowLeft size={14} />
                        Back
                    </button>
                </div>

                <div
                    style={{
                        ...cardStyle,
                        padding: "24px",
                        textAlign: "center",
                    }}
                >
                    <AlertCircle size={34} color="#C0392B" />
                    <h5
                        style={{
                            margin: "12px 0 6px",
                            color: INK,
                            fontFamily,
                        }}
                    >
                        Unable to Load
                    </h5>
                    <p
                        style={{
                            margin: 0,
                            color: MUTED,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        {error}
                    </p>
                </div>
            </ProcurementStaffLayout>
        );
    }

    return (
        <ProcurementStaffLayout>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "18px",
                }}
            >
                <button
                    type="button"
                    onClick={() => navigate("/staff/pr")}
                    style={secondaryButton}
                >
                    <ArrowLeft size={14} />
                    Back
                </button>

                <div>
                    <h4
                        style={{
                            margin: 0,
                            fontWeight: 700,
                            color: INK,
                            fontFamily,
                        }}
                    >
                        Purchase Request
                    </h4>

                    <div
                        style={{
                            marginTop: "2px",
                            fontSize: "12px",
                            color: MUTED,
                            fontFamily,
                        }}
                    >
                        View the request and continue its procurement process.
                    </div>
                </div>
            </div>

            {error && (
                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    <AlertCircle size={17} style={{ marginTop: "2px" }} />
                    <span>{error}</span>
                </div>
            )}

            {actionMessage && (
                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: "#E3F6E8",
                        border: "1px solid #C8E6D1",
                        color: "#1E6F3C",
                        fontFamily,
                    }}
                >
                    <CheckCircle2 size={17} style={{ marginTop: "2px" }} />
                    <span>{actionMessage}</span>
                </div>
            )}

            {/* PR HEADER */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        padding: "18px",
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "16px",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                flexWrap: "wrap",
                            }}
                        >
                            <h3
                                style={{
                                    margin: 0,
                                    fontSize: "22px",
                                    fontWeight: 700,
                                    color: INK,
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.pr_number}
                            </h3>

                            {statusPill(purchaseRequest?.status)}
                        </div>

                        <div
                            style={{
                                marginTop: "5px",
                                color: MUTED,
                                fontSize: "13px",
                                fontFamily,
                            }}
                        >
                            Purchase Request
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                        }}
                    >
                        {purchaseRequest?.status === "SUBMITTED" && (
                            <button
                                type="button"
                                onClick={() => setShowReviewModal(true)}
                                style={primaryButton}
                            >
                                <Search size={14} />
                                Review Request
                            </button>
                        )}

                        {canCreateRFQ && (
                            <button
                                type="button"
                                onClick={() =>
                                    navigate(`/staff/rfq/create/${id}`)
                                }
                                style={primaryButton}
                            >
                                Create RFQ Draft
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.55fr) minmax(260px, 0.8fr)",
                    gap: "16px",
                    marginBottom: "16px",
                }}
            >
                {/* REQUEST DETAILS */}
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontWeight: 700,
                                fontSize: "15px",
                                fontFamily,
                            }}
                        >
                            Request Details
                        </h5>
                    </div>

                    <div style={{ padding: "18px" }}>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "16px",
                            }}
                        >
                            <div>
                                <span style={labelStyle}>Department</span>
                                <div style={valueStyle}>
                                    {purchaseRequest?.department_name || "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>Fiscal Year</span>
                                <div style={valueStyle}>
                                    FY {purchaseRequest?.fiscal_year || "-"}
                                </div>
                            </div>

                            <div style={{ gridColumn: "1 / -1" }}>
                                <span style={labelStyle}>Purpose</span>
                                <div
                                    style={{
                                        ...valueStyle,
                                        fontWeight: 500,
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {purchaseRequest?.purpose || "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>Created By</span>
                                <div style={valueStyle}>
                                    {purchaseRequest?.created_by_name || "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>Date Created</span>
                                <div style={valueStyle}>
                                    {formatDate(purchaseRequest?.created_at)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* BUDGET */}
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontWeight: 700,
                                fontSize: "15px",
                                fontFamily,
                            }}
                        >
                            Budget
                        </h5>
                    </div>

                    <div
                        style={{
                            padding: "14px",
                            display: "grid",
                            gap: "9px",
                        }}
                    >
                        <div
                            style={{
                                padding: "11px 12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>APP Budget</span>
                            <div style={valueStyle}>
                                {formatCurrency(purchaseRequest?.app_budget)}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "11px 12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>Current PR</span>
                            <div
                                style={{
                                    ...valueStyle,
                                    color: CRIMSON,
                                    fontSize: "16px",
                                }}
                            >
                                {formatCurrency(purchaseRequest?.total_amount)}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "11px 12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>Remaining Budget</span>
                            <div style={valueStyle}>
                                {formatCurrency(
                                    purchaseRequest?.remaining_budget
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ITEMS */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        ...sectionHeaderStyle,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                    }}
                >
                    <h5
                        style={{
                            margin: 0,
                            color: CRIMSON,
                            fontWeight: 700,
                            fontSize: "15px",
                            fontFamily,
                        }}
                    >
                        Procurement Items
                    </h5>

                    <span
                        style={{
                            padding: "5px 10px",
                            borderRadius: "20px",
                            backgroundColor: SOFT,
                            border: `1px solid ${BORDER}`,
                            color: MUTED,
                            fontSize: "11px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        {items.length} {items.length === 1 ? "Item" : "Items"}
                    </span>
                </div>

                {items.length === 0 ? (
                    <div
                        style={{
                            padding: "36px 18px",
                            textAlign: "center",
                            color: MUTED,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        No procurement items found.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th
                                        className="small text-uppercase"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Item
                                    </th>
                                    <th
                                        className="small text-uppercase"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Specification
                                    </th>
                                    <th
                                        className="small text-uppercase text-center"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Qty
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Unit Cost
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Total
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {item.item_name}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontSize: "13px",
                                                color: "#4B4B4B",
                                            }}
                                        >
                                            {item.specification}
                                        </td>
                                        <td
                                            className="text-center"
                                            style={{ padding: "12px 14px" }}
                                        >
                                            {item.quantity}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {formatCurrency(item.unit_cost)}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {formatCurrency(item.line_total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* PROCUREMENT PROCESS */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div style={sectionHeaderStyle}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                        }}
                    >
                        <FileText size={17} color={CRIMSON} />
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontWeight: 700,
                                fontSize: "15px",
                                fontFamily,
                            }}
                        >
                            Procurement Process
                        </h5>
                    </div>
                </div>

                <div style={{ padding: "18px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(3, minmax(0, 1fr))",
                            gap: "10px",
                            marginBottom: "18px",
                        }}
                    >
                        <div
                            style={{
                                padding: "12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>PR Status</span>
                            {statusPill(purchaseRequest?.status)}
                        </div>

                        <div
                            style={{
                                padding: "12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>Method</span>
                            <div style={valueStyle}>
                                {formatMethod(activity?.procurement_method)}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>Process Status</span>
                            {statusPill(
                                activityStatus,
                                procurementStatusConfig
                            )}
                        </div>
                    </div>

                    {/* METHOD SELECTION */}
                    {purchaseRequest?.status === "APPROVED" &&
                        activityStatus === "PENDING_MODE" && (
                            <div
                                style={{
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: "11px",
                                    padding: "15px",
                                }}
                            >
                                <div style={{ marginBottom: "13px" }}>
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            color: INK,
                                            fontSize: "15px",
                                            fontFamily,
                                        }}
                                    >
                                        Select Procurement Method
                                    </div>
                                    <div
                                        style={{
                                            marginTop: "3px",
                                            color: MUTED,
                                            fontSize: "12.5px",
                                            fontFamily,
                                        }}
                                    >
                                        Choose one of the applicable methods
                                        for this Purchase Request.
                                    </div>
                                </div>

                                {loadingCandidates ? (
                                    <div
                                        style={{
                                            padding: "32px 15px",
                                            textAlign: "center",
                                            color: MUTED,
                                            fontFamily,
                                        }}
                                    >
                                        <Loader2
                                            size={23}
                                            color={CRIMSON}
                                            style={{
                                                animation:
                                                    "spin 1s linear infinite",
                                                marginBottom: "7px",
                                            }}
                                        />
                                        <div style={{ fontWeight: 600 }}>
                                            Loading applicable methods...
                                        </div>
                                    </div>
                                ) : candidateError ? (
                                    <div
                                        style={{
                                            padding: "12px 13px",
                                            borderRadius: "8px",
                                            backgroundColor: "#FFF8F2",
                                            border: "1px solid #F1D6BC",
                                            color: "#8A5A2B",
                                            fontSize: "12.5px",
                                            fontFamily,
                                        }}
                                    >
                                        {candidateError}
                                    </div>
                                ) : candidates.length === 0 ? (
                                    <div
                                        style={{
                                            padding: "12px 13px",
                                            borderRadius: "8px",
                                            backgroundColor: "#FFF8F2",
                                            border: "1px solid #F1D6BC",
                                            color: "#8A5A2B",
                                            fontSize: "12.5px",
                                            fontFamily,
                                        }}
                                    >
                                        No applicable procurement methods were
                                        found for this Purchase Request.
                                    </div>
                                ) : (
                                    <>
                                        <div
                                            style={{
                                                display: "grid",
                                                gap: "9px",
                                            }}
                                        >
                                            {candidates.map((candidate) => {
                                                const isSelected =
                                                    String(
                                                        candidate.id
                                                    ) ===
                                                    String(selectedRuleId);

                                                const isExpanded =
                                                    String(
                                                        candidate.id
                                                    ) ===
                                                    String(expandedRuleId);

                                                return (
                                                    <div
                                                        key={candidate.id}
                                                        style={{
                                                            border: isSelected
                                                                ? `2px solid ${CRIMSON}`
                                                                : `1px solid ${BORDER}`,
                                                            borderRadius: "10px",
                                                            backgroundColor:
                                                                isSelected
                                                                    ? "#FFF9F8"
                                                                    : "#FFFFFF",
                                                        }}
                                                    >
                                                        <label
                                                            style={{
                                                                display: "flex",
                                                                gap: "11px",
                                                                alignItems:
                                                                    "flex-start",
                                                                padding: "13px",
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="procurementRule"
                                                                value={
                                                                    candidate.id
                                                                }
                                                                checked={
                                                                    isSelected
                                                                }
                                                                onChange={() =>
                                                                    setSelectedRuleId(
                                                                        String(
                                                                            candidate.id
                                                                        )
                                                                    )
                                                                }
                                                                style={{
                                                                    marginTop:
                                                                        "3px",
                                                                    accentColor:
                                                                        CRIMSON,
                                                                }}
                                                            />

                                                            <div
                                                                style={{
                                                                    flex: 1,
                                                                    minWidth: 0,
                                                                }}
                                                            >
                                                                <div
                                                                    style={{
                                                                        display:
                                                                            "flex",
                                                                        justifyContent:
                                                                            "space-between",
                                                                        alignItems:
                                                                            "flex-start",
                                                                        gap: "10px",
                                                                    }}
                                                                >
                                                                    <div>
                                                                        <div
                                                                            style={{
                                                                                fontSize:
                                                                                    "14px",
                                                                                fontWeight: 700,
                                                                                color: INK,
                                                                                fontFamily,
                                                                            }}
                                                                        >
                                                                            {formatMethod(
                                                                                candidate.procurement_method
                                                                            )}
                                                                        </div>

                                                                        <div
                                                                            style={{
                                                                                display:
                                                                                    "flex",
                                                                                gap: "6px",
                                                                                flexWrap:
                                                                                    "wrap",
                                                                                marginTop:
                                                                                    "7px",
                                                                            }}
                                                                        >
                                                                            {candidate.requires_bac ? (
                                                                                <span
                                                                                    style={{
                                                                                        padding:
                                                                                            "4px 7px",
                                                                                        borderRadius:
                                                                                            "6px",
                                                                                        backgroundColor:
                                                                                            "#FFF0E6",
                                                                                        color: "#B35A00",
                                                                                        fontSize:
                                                                                            "10.5px",
                                                                                        fontWeight: 700,
                                                                                        fontFamily,
                                                                                    }}
                                                                                >
                                                                                    BAC Required
                                                                                </span>
                                                                            ) : (
                                                                                <span
                                                                                    style={{
                                                                                        padding:
                                                                                            "4px 7px",
                                                                                        borderRadius:
                                                                                            "6px",
                                                                                        backgroundColor:
                                                                                            "#E3F6E8",
                                                                                        color: GREEN,
                                                                                        fontSize:
                                                                                            "10.5px",
                                                                                        fontWeight: 700,
                                                                                        fontFamily,
                                                                                    }}
                                                                                >
                                                                                    BAC Not Required
                                                                                </span>
                                                                            )}

                                                                            {candidate.minimum_amount !=
                                                                                null &&
                                                                                candidate.maximum_amount !=
                                                                                null && (
                                                                                    <span
                                                                                        style={{
                                                                                            padding:
                                                                                                "4px 7px",
                                                                                            borderRadius:
                                                                                                "6px",
                                                                                            backgroundColor:
                                                                                                SOFT,
                                                                                            color: MUTED,
                                                                                            fontSize:
                                                                                                "10.5px",
                                                                                            fontWeight: 600,
                                                                                            fontFamily,
                                                                                        }}
                                                                                    >
                                                                                        {formatCurrency(
                                                                                            candidate.minimum_amount
                                                                                        )}{" "}
                                                                                        –{" "}
                                                                                        {formatCurrency(
                                                                                            candidate.maximum_amount
                                                                                        )}
                                                                                    </span>
                                                                                )}
                                                                        </div>
                                                                    </div>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setExpandedRuleId(
                                                                                isExpanded
                                                                                    ? null
                                                                                    : String(
                                                                                        candidate.id
                                                                                    )
                                                                            )
                                                                        }
                                                                        style={{
                                                                            border: "none",
                                                                            background:
                                                                                "none",
                                                                            color: CRIMSON,
                                                                            padding:
                                                                                "2px",
                                                                            cursor: "pointer",
                                                                            flexShrink: 0,
                                                                        }}
                                                                        title="View rule details"
                                                                    >
                                                                        {isExpanded ? (
                                                                            <ChevronUp
                                                                                size={
                                                                                    17
                                                                                }
                                                                            />
                                                                        ) : (
                                                                            <ChevronDown
                                                                                size={
                                                                                    17
                                                                                }
                                                                            />
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </label>

                                                        {isExpanded && (
                                                            <div
                                                                style={{
                                                                    borderTop: `1px solid ${BORDER}`,
                                                                    padding: "12px 14px 14px 39px",
                                                                    backgroundColor:
                                                                        SOFT,
                                                                }}
                                                            >
                                                                {candidate.rule_type_display && (
                                                                    <div
                                                                        style={{
                                                                            marginBottom:
                                                                                "8px",
                                                                        }}
                                                                    >
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Rule Type
                                                                        </span>
                                                                        <div
                                                                            style={
                                                                                valueStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                candidate.rule_type_display
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.rule_type &&
                                                                    !candidate.rule_type_display && (
                                                                        <div
                                                                            style={{
                                                                                marginBottom:
                                                                                    "8px",
                                                                            }}
                                                                        >
                                                                            <span
                                                                                style={
                                                                                    labelStyle
                                                                                }
                                                                            >
                                                                                Rule Type
                                                                            </span>
                                                                            <div
                                                                                style={
                                                                                    valueStyle
                                                                                }
                                                                            >
                                                                                {formatRuleType(
                                                                                    candidate.rule_type
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                {candidate.legal_reference && (
                                                                    <div
                                                                        style={{
                                                                            marginBottom:
                                                                                "8px",
                                                                        }}
                                                                    >
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Legal Reference
                                                                        </span>
                                                                        <div
                                                                            style={
                                                                                valueStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                candidate.legal_reference
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.description && (
                                                                    <div
                                                                        style={{
                                                                            marginBottom:
                                                                                "8px",
                                                                        }}
                                                                    >
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Description
                                                                        </span>
                                                                        <div
                                                                            style={{
                                                                                color: "#4B4B4B",
                                                                                fontSize:
                                                                                    "12.5px",
                                                                                lineHeight: 1.55,
                                                                                fontFamily,
                                                                            }}
                                                                        >
                                                                            {
                                                                                candidate.description
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.applicability_conditions && (
                                                                    <div>
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Applicability
                                                                        </span>
                                                                        <div
                                                                            style={{
                                                                                color: "#4B4B4B",
                                                                                fontSize:
                                                                                    "12.5px",
                                                                                lineHeight: 1.55,
                                                                                fontFamily,
                                                                            }}
                                                                        >
                                                                            {
                                                                                candidate.applicability_conditions
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div
                                            style={{
                                                marginTop: "14px",
                                                paddingTop: "14px",
                                                borderTop: `1px solid ${BORDER}`,
                                                display: "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems: "center",
                                                gap: "10px",
                                                flexWrap: "wrap",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    color: MUTED,
                                                    fontSize: "12px",
                                                    fontFamily,
                                                }}
                                            >
                                                {selectedCandidate
                                                    ? `Selected: ${formatMethod(
                                                        selectedCandidate.procurement_method
                                                    )}`
                                                    : "Select one method to continue."}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={handleRecommend}
                                                disabled={
                                                    !selectedRuleId ||
                                                    recommending
                                                }
                                                style={{
                                                    ...primaryButton,
                                                    opacity:
                                                        !selectedRuleId ||
                                                            recommending
                                                            ? 0.55
                                                            : 1,
                                                    cursor:
                                                        !selectedRuleId ||
                                                            recommending
                                                            ? "not-allowed"
                                                            : "pointer",
                                                }}
                                            >
                                                {recommending ? (
                                                    <>
                                                        <Loader2
                                                            size={14}
                                                            style={{
                                                                animation:
                                                                    "spin 1s linear infinite",
                                                            }}
                                                        />
                                                        Recommending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 size={14} />
                                                        Recommend Method
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                    {/* WAITING FOR HEAD */}
                    {purchaseRequest?.status === "APPROVED" &&
                        activityStatus === "MODE_RECOMMENDED" && (
                            <div
                                style={{
                                    padding: "13px",
                                    borderRadius: "9px",
                                    backgroundColor: "#F2FAFD",
                                    border: "1px solid #CFE9F0",
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        color: BLUE,
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        fontFamily,
                                    }}
                                >
                                    <Clock3 size={15} />
                                    Waiting for Procurement Head approval
                                </div>

                                <div
                                    style={{
                                        marginTop: "5px",
                                        color: MUTED,
                                        fontSize: "12.5px",
                                        fontFamily,
                                    }}
                                >
                                    Recommended method:{" "}
                                    <strong>
                                        {formatMethod(
                                            activity?.procurement_method
                                        )}
                                    </strong>
                                </div>
                            </div>
                        )}

                    {/* WAITING FOR BAC */}
                    {activityStatus === "AWAITING_BAC" && (
                        <div
                            style={{
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#FFF9F0",
                                border: "1px solid #F0DFC0",
                            }}
                        >
                            <div
                                style={{
                                    fontWeight: 700,
                                    color: WARNING,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                Procurement method approved.
                            </div>

                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                This request is waiting for the BAC to begin
                                processing.
                            </div>
                        </div>
                    )}

                    {/* BAC IN PROGRESS */}
                    {canCreateRFQ && (
                        <div
                            style={{
                                marginTop: "10px",
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#F7FBF8",
                                border: "1px solid #CFE4D5",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    color: GREEN,
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                <CheckCircle2 size={15} />
                                BAC processing has started
                            </div>

                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                BAC processing has started. The Staff can now prepare the Request for
                                Quotation.
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(`/staff/rfq/create/${id}`)
                                }
                                style={{
                                    ...primaryButton,
                                    width: "100%",
                                    marginTop: "11px",
                                }}
                            >
                                Create RFQ Draft
                            </button>
                        </div>
                    )}

                    {/* OTHER IN-PROGRESS STATUS */}
                    {activityStatus === "IN_PROGRESS" && !canCreateRFQ && (
                        <div
                            style={{
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#F7FAFD",
                                border: "1px solid #D8E4F0",
                                color: "#2867A8",
                                fontSize: "12.5px",
                                fontFamily,
                            }}
                        >
                            Procurement processing is in progress for this
                            Purchase Request.
                        </div>
                    )}
                </div>
            </div>

            {/* SIMPLE TIMELINE */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div style={sectionHeaderStyle}>
                    <h5
                        style={{
                            margin: 0,
                            color: CRIMSON,
                            fontWeight: 700,
                            fontSize: "15px",
                            fontFamily,
                        }}
                    >
                        Request History
                    </h5>
                </div>

                <div style={{ padding: "18px" }}>
                    <div
                        style={{
                            display: "grid",
                            gap: "14px",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                alignItems: "flex-start",
                            }}
                        >
                            <CheckCircle2
                                size={17}
                                color={CRIMSON}
                                style={{ marginTop: "2px", flexShrink: 0 }}
                            />
                            <div>
                                <div
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    Created
                                </div>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: MUTED,
                                        marginTop: "2px",
                                        fontFamily,
                                    }}
                                >
                                    {purchaseRequest?.created_by_name || "-"}{" "}
                                    • {formatDate(purchaseRequest?.created_at)}
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                alignItems: "flex-start",
                            }}
                        >
                            {purchaseRequest?.approved_at ? (
                                <CheckCircle2
                                    size={17}
                                    color={GREEN}
                                    style={{
                                        marginTop: "2px",
                                        flexShrink: 0,
                                    }}
                                />
                            ) : (
                                <Clock3
                                    size={17}
                                    color={MUTED}
                                    style={{
                                        marginTop: "2px",
                                        flexShrink: 0,
                                    }}
                                />
                            )}

                            <div>
                                <div
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    Purchase Request Approval
                                </div>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: MUTED,
                                        marginTop: "2px",
                                        fontFamily,
                                    }}
                                >
                                    {purchaseRequest?.approved_at
                                        ? `${purchaseRequest?.approved_by_name ||
                                        "Procurement Head"
                                        } • ${formatDate(
                                            purchaseRequest.approved_at
                                        )}`
                                        : "Waiting for approval"}
                                </div>
                            </div>
                        </div>

                        {activity?.method_recommended_at && (
                            <div
                                style={{
                                    display: "flex",
                                    gap: "10px",
                                    alignItems: "flex-start",
                                }}
                            >
                                <CheckCircle2
                                    size={17}
                                    color={CRIMSON}
                                    style={{
                                        marginTop: "2px",
                                        flexShrink: 0,
                                    }}
                                />
                                <div>
                                    <div
                                        style={{
                                            fontSize: "13px",
                                            fontWeight: 700,
                                            color: INK,
                                            fontFamily,
                                        }}
                                    >
                                        Procurement Method Recommended
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "12px",
                                            color: MUTED,
                                            marginTop: "2px",
                                            fontFamily,
                                        }}
                                    >
                                        {activity?.method_recommended_by ||
                                            "Procurement Staff"}{" "}
                                        •{" "}
                                        {formatMethod(
                                            activity?.procurement_method
                                        )}{" "}
                                        •{" "}
                                        {formatDate(
                                            activity.method_recommended_at
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activity?.method_approved_at && (
                            <div
                                style={{
                                    display: "flex",
                                    gap: "10px",
                                    alignItems: "flex-start",
                                }}
                            >
                                <CheckCircle2
                                    size={17}
                                    color={GREEN}
                                    style={{
                                        marginTop: "2px",
                                        flexShrink: 0,
                                    }}
                                />
                                <div>
                                    <div
                                        style={{
                                            fontSize: "13px",
                                            fontWeight: 700,
                                            color: INK,
                                            fontFamily,
                                        }}
                                    >
                                        Procurement Method Approved
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "12px",
                                            color: MUTED,
                                            marginTop: "2px",
                                            fontFamily,
                                        }}
                                    >
                                        {activity?.method_approved_by ||
                                            "Procurement Head"}{" "}
                                        •{" "}
                                        {formatDate(
                                            activity.method_approved_at
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ReviewPRModal
                show={showReviewModal}
                handleClose={() => setShowReviewModal(false)}
                purchaseRequestId={purchaseRequest?.id}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 900px) {
                    .protrack-pr-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </ProcurementStaffLayout>
    );
};

export default PRReview;

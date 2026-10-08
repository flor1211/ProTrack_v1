import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ReviewPRModal from "../../../components/procurement/modals/ReviewPRModal";

import {
    getPRDetails,
    getProcurementMethodCandidates,
    recommendProcurementMethod,
} from "../../../services/procurementService";
import StaffRFQCreateModal from "./StaffRFQCreateModal";

/* ---------- Design tokens (same as PRApprove) ---------- */
const CRIMSON = "#7A1620";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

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
    fontSize: "1rem",
};

const labelStyle = {
    display: "block",
    fontSize: "0.875rem",
    color: MUTED,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "4px",
};

const valueStyle = {
    fontSize: "1rem",
    fontWeight: 700,
    color: "#000000",
    lineHeight: 1.6,
};

const thStyle = {
    padding: "12px 16px",
    textAlign: "left",
    color: "#FFFFFF",
    fontSize: "0.875rem",
    fontWeight: 600,
    textTransform: "uppercase",
    whiteSpace: "nowrap",
};

const tdStyle = {
    padding: "12px 16px",
    fontSize: "1rem",
    color: "#3A3A3A",
    verticalAlign: "middle",
    borderBottom: "1px solid #F5F5F5",
};

const budgetLabelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    color: MUTED,
    marginBottom: "4px",
};

const budgetValueStyle = {
    fontWeight: 700,
    margin: 0,
    fontSize: "20px",
    lineHeight: 1.2,
    color: "#2B2B2B",
};

const budgetBoxStyle = {
    border: "1px solid #F0F0F0",
    borderRadius: "10px",
    padding: "10px 14px",
};

const noticeStyle = (bg, color, border) => ({
    backgroundColor: bg,
    color,
    border: `1px solid ${border}`,
    borderRadius: "10px",
    padding: "14px 18px",
    fontSize: "1rem",
    fontWeight: 500,
    marginBottom: "20px",
    fontFamily,
});

const actionBtn = (bg, color, border) => ({
    backgroundColor: bg,
    color,
    border: `1px solid ${border}`,
    borderRadius: "8px",
    padding: "10px 18px",
    fontSize: "1rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
});

const headerBtnStyle = {
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    border: `1px solid ${CRIMSON}`,
    borderRadius: "6px",
    padding: "0.4rem 0.9rem",
    fontSize: "0.8rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
};

/* ---------- Status configs ---------- */
const statusConfig = {
    DRAFT: { label: "Draft", bg: "#F1F1F1", color: "#6B6B6B" },
    SUBMITTED: { label: "Submitted", bg: "#FFF4DA", color: "#B8860B" },
    UNDER_REVIEW: { label: "Under Review", bg: "#E0F3F8", color: "#1E86A8" },
    APPROVED: { label: "Approved", bg: "#E3F6E8", color: "#1E8E4C" },
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: "#C0392B" },
};

const procurementStatusConfig = {
    PENDING_MODE: { label: "Select Procurement Method", bg: "#FFF4DA", color: "#B8860B" },
    MODE_RECOMMENDED: { label: "Waiting for Head Approval", bg: "#E0F3F8", color: "#1E86A8" },
    MODE_APPROVED: { label: "Method Approved", bg: "#E3F6E8", color: "#1E8E4C" },
    AWAITING_BAC: { label: "Waiting for BAC", bg: "#FFF4DA", color: "#B8860B" },
    BAC_IN_PROGRESS: { label: "BAC Processing", bg: "#EFE8F8", color: "#6B4BA1" },
    IN_PROGRESS: { label: "Procurement In Progress", bg: "#E8F2FF", color: "#2867A8" },
    AWARD_RECOMMENDED: { label: "Waiting for Award Approval", bg: "#F4EAFB", color: "#7B4A9E" },
    AWARDED: { label: "Awarded", bg: "#E3F6E8", color: "#1E8E4C" },
    COMPLETED: { label: "Completed", bg: "#E3F6E8", color: "#1E8E4C" },
    CANCELLED: { label: "Cancelled", bg: "#FCE6E6", color: "#C0392B" },
};

/* ---------- Helpers ---------- */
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

const toTitleCase = (value) =>
    String(value)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatMethod = (method) => (method ? toTitleCase(method) : "Not selected");

const formatRuleType = (type) => (type ? toTitleCase(type) : "");

const renderPill = (value, configMap, labelOverride) => {
    const config = configMap[value] || {
        label: String(value || "Unknown").replaceAll("_", " "),
        bg: "#F1F1F1",
        color: "#6B6B6B",
    };

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: config.bg,
                color: config.color,
                fontWeight: 600,
                fontSize: "0.75rem",
            }}
        >
            {labelOverride || config.label}
        </span>
    );
};

const miniPill = (text, bg, color) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{ backgroundColor: bg, color, fontWeight: 600, fontSize: "0.75rem" }}
    >
        {text}
    </span>
);

const PageTitleRow = ({ subtitle, onBack }) => (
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
            onClick={onBack}
            title="Back"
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
                Purchase Request Details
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
    const [showRFQModal, setShowRFQModal] = useState(false);
    const [existingRFQ, setExistingRFQ] = useState(null);
    const [rfqExists, setRfqExists] = useState(false);

    const goBack = () => navigate("/staff/pr");

    const loadPurchaseRequest = async () => {
        try {
            setLoading(true);
            setError("");
            setCandidateError("");
            setActionMessage("");
            setCandidates([]);
            setSelectedRuleId("");
            setExpandedRuleId(null);
            setExistingRFQ(null);
            setRfqExists(false);
            setShowRFQModal(false);

            const response = await getPRDetails(id);
            const data = response.data?.data ?? response.data;

            setPurchaseRequest(data);
            setExistingRFQ(data?.existing_rfq?.id ? data.existing_rfq : null);
            if (data?.existing_rfq?.id) setRfqExists(true);
            try {
                const savedRFQ = localStorage.getItem(`staff-rfq-for-pr:${data?.id}`);
                if (savedRFQ && !data?.existing_rfq?.id) {
                    setExistingRFQ(JSON.parse(savedRFQ));
                    setRfqExists(true);
                }
            } catch (storageError) {
                console.error("Unable to read the saved RFQ link:", storageError);
            }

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

    useEffect(() => {
        loadPurchaseRequest();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleRecommend = async () => {
        if (!selectedRuleId || recommending) return;

        const selectedCandidateForConfirm = candidates.find(
            (candidate) => String(candidate.id) === String(selectedRuleId)
        );

        const methodName = formatMethod(selectedCandidateForConfirm?.procurement_method);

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

    const canSubmitRFQ =
        purchaseRequest?.status === "APPROVED" &&
        canCreateRFQ &&
        (activity?.requires_bac === true ||
            String(activity?.requires_bac).toLowerCase() === "true");

    const canReviewPR = purchaseRequest?.status === "SUBMITTED";

    /* True once an RFQ draft exists (created now, loaded, or reported by the backend) */
    const hasRFQ = Boolean(existingRFQ?.id) || rfqExists;

    const showRFQAction = canCreateRFQ || hasRFQ;

    /* Button label: "Create RFQ Draft" before, "Created RFQ Draft" after the draft exists */
    const rfqButtonLabel = hasRFQ ? "Created RFQ Draft" : "Create RFQ Draft";

    const grandTotal = useMemo(
        () =>
            items.reduce(
                (total, item) => total + Number(item?.line_total || 0),
                0
            ),
        [items]
    );

    const handleRFQCreated = (rfq, message) => {
        setExistingRFQ(rfq);
        setRfqExists(true);
        try {
            localStorage.setItem(
                `staff-rfq-for-pr:${purchaseRequest.id}`,
                JSON.stringify(rfq)
            );
        } catch (storageError) {
            console.error("Unable to save the RFQ link for this Purchase Request:", storageError);
        }
        setActionMessage(message);
    };

    /* Re-fetch the PR to find the RFQ that already exists */
    const syncExistingRFQ = async () => {
        try {
            const response = await getPRDetails(id);
            const data = response.data?.data ?? response.data;

            if (data) setPurchaseRequest(data);

            if (data?.existing_rfq?.id) {
                handleRFQCreated(
                    data.existing_rfq,
                    "An RFQ draft already exists for this Purchase Request."
                );
                return true;
            }
        } catch (refreshError) {
            console.error(refreshError);
        }

        return false;
    };

    /* The backend said "RFQ already exists": switch the page to "Created RFQ Draft" */
    const handleRFQAlreadyExists = async (rfqFromError) => {
        setRfqExists(true);
        setError("");

        if (rfqFromError?.id) {
            handleRFQCreated(
                rfqFromError,
                "An RFQ draft already exists for this Purchase Request."
            );
            return;
        }

        const found = await syncExistingRFQ();

        if (!found) {
            setActionMessage("An RFQ draft already exists for this Purchase Request.");
        }
    };

    const handleRFQAction = async () => {
        if (existingRFQ?.id) {
            navigate(`/staff/rfq/${existingRFQ.id}`);
            return;
        }

        if (rfqExists) {
            const found = await syncExistingRFQ();

            if (!found) {
                setError("The RFQ exists, but its link could not be loaded. Please refresh the page.");
            }
            return;
        }

        setShowRFQModal(true);
    };

    const selectedCandidate = candidates.find(
        (candidate) => String(candidate.id) === String(selectedRuleId)
    );

    /* ---------- Loading ---------- */
    if (loading) {
        return (
            <ProcurementStaffLayout>
                <PageTitleRow subtitle="Loading..." onBack={goBack} />

                <div style={{ textAlign: "center", padding: "60px 0" }}>
                    <div className="spinner-border" style={{ color: CRIMSON }} />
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

    /* ---------- Error ---------- */
    if (error && !purchaseRequest) {
        return (
            <ProcurementStaffLayout>
                <PageTitleRow subtitle="Details" onBack={goBack} />

                <div
                    style={{
                        backgroundColor: "#FCE6E6",
                        color: CRIMSON,
                        borderRadius: "10px",
                        padding: "16px 20px",
                        fontSize: "1rem",
                        fontWeight: 500,
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            </ProcurementStaffLayout>
        );
    }

    /* ---------- Timeline steps ---------- */
    const timeline = [
        {
            title: "Created",
            by: purchaseRequest?.created_by_name || "-",
            when: formatDate(purchaseRequest?.created_at),
            done: true,
        },
        {
            title: "Purchase Request Approved",
            by: purchaseRequest?.approved_at
                ? purchaseRequest?.approved_by_name || "Procurement Head"
                : null,
            when: purchaseRequest?.approved_at
                ? formatDate(purchaseRequest.approved_at)
                : "Waiting for Approval",
            done: Boolean(purchaseRequest?.approved_at),
        },
    ];

    if (activity?.method_recommended_at) {
        timeline.push({
            title: "Procurement Method Recommended",
            by: `${activity.method_recommended_by || "Procurement Staff"} • ${formatMethod(
                activity.procurement_method
            )}`,
            when: formatDate(activity.method_recommended_at),
            done: true,
        });
    }

    if (activity?.method_approved_at) {
        timeline.push({
            title: "Procurement Method Approved",
            by: activity.method_approved_by || "Procurement Head",
            when: formatDate(activity.method_approved_at),
            done: true,
        });
    }

    const bacText =
        activity?.requires_bac === undefined || activity?.requires_bac === null
            ? "-"
            : activity.requires_bac === true || activity.requires_bac === "true" || activity.requires_bac === 1
                ? "Required"
                : "Not Required";

    return (
        <ProcurementStaffLayout>

            <PageTitleRow
                subtitle="View the request and continue its procurement process."
                onBack={goBack}
            />

            {error && (
                <div style={noticeStyle("#FCE6E6", CRIMSON, "#F1C8C8")}>
                    {error}
                </div>
            )}

            {actionMessage && (
                <div style={noticeStyle("#E3F6E8", "#1E6F3C", "#C8E6D1")}>
                    {actionMessage}
                </div>
            )}

            {/* ========================= */}
            {/* Header */}
            {/* ========================= */}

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
                            <h3
                                style={{
                                    fontWeight: 700,
                                    margin: 0,
                                    color: INK,
                                    fontSize: "1.4rem",
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.pr_number || "-"}
                            </h3>

                            <p
                                style={{
                                    margin: "4px 0 0",
                                    color: MUTED,
                                    fontSize: "0.88rem",
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.department_name || "Department"} • FY {purchaseRequest?.fiscal_year || "-"} • {formatCurrency(purchaseRequest?.total_amount)}
                            </p>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            {renderPill(purchaseRequest?.status, statusConfig)}

                            {canReviewPR && (
                                <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={() => setShowReviewModal(true)}
                                    style={headerBtnStyle}
                                >
                                    Review Request
                                </button>
                            )}

                            {showRFQAction && (
                                <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={handleRFQAction}
                                    style={headerBtnStyle}
                                >
                                    {rfqButtonLabel}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                    marginBottom: "20px",
                }}
            >

                {/* ===================================== */}
                {/* Purchase Request Information */}
                {/* ===================================== */}

                <div style={{ flex: "1 1 620px", minWidth: "320px" }}>
                    <div style={cardStyle}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>Purchase Request Information</h5>
                        </div>

                        <div style={{ padding: "16px 18px" }}>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >
                                <div>
                                    <span style={labelStyle}>Purchase Request No.</span>
                                    <div style={valueStyle}>
                                        {purchaseRequest?.pr_number || "-"}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Fiscal Year</span>
                                    <div style={valueStyle}>
                                        FY {purchaseRequest?.fiscal_year || "-"}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Department</span>
                                    <div style={valueStyle}>
                                        {purchaseRequest?.department_name || "-"}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Status</span>
                                    <div>{renderPill(purchaseRequest?.status, statusConfig)}</div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>Purpose</span>
                                    <div
                                        style={{
                                            fontSize: "1rem",
                                            color: "#000000",
                                            lineHeight: 1.6,
                                        }}
                                    >
                                        {purchaseRequest?.purpose || "-"}
                                    </div>
                                </div>
                            </div>

                            <hr
                                style={{
                                    border: "none",
                                    borderTop: "1px solid #F0F0F0",
                                    margin: "16px 0",
                                }}
                            />

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >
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
                </div>

                {/* ===================================== */}
                {/* Budget Summary */}
                {/* ===================================== */}

                <div style={{ flex: "1 1 280px", minWidth: "260px" }}>
                    <div style={cardStyle}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>APP Budget Summary</h5>
                        </div>

                        <div
                            style={{
                                padding: "14px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                            }}
                        >
                            <div style={budgetBoxStyle}>
                                <span style={budgetLabelStyle}>Approved APP Budget</span>
                                <h4 style={budgetValueStyle}>
                                    {formatCurrency(purchaseRequest?.app_budget)}
                                </h4>
                            </div>

                            <div style={budgetBoxStyle}>
                                <span style={budgetLabelStyle}>Current Purchase Request</span>
                                <h4 style={budgetValueStyle}>
                                    {formatCurrency(purchaseRequest?.total_amount)}
                                </h4>
                            </div>

                            <div style={budgetBoxStyle}>
                                <span style={budgetLabelStyle}>Remaining Budget</span>
                                <h4 style={{ ...budgetValueStyle, color: CRIMSON }}>
                                    {formatCurrency(purchaseRequest?.remaining_budget)}
                                </h4>
                            </div>
                        </div>

                    </div>
                </div>

            </div>

            {/* ===================================== */}
            {/* Procurement Method */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div style={cardHeaderStyle}>
                    <h5 style={cardTitleStyle}>Procurement Method</h5>
                </div>

                <div style={{ padding: "16px 18px" }}>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                            gap: "8px",
                        }}
                    >
                        <div style={budgetBoxStyle}>
                            <span style={budgetLabelStyle}>Method</span>
                            <h4 style={{ ...budgetValueStyle, fontSize: "1rem" }}>
                                {formatMethod(activity?.procurement_method)}
                            </h4>
                        </div>

                        <div style={budgetBoxStyle}>
                            <span style={budgetLabelStyle}>BAC</span>
                            <h4 style={{ ...budgetValueStyle, fontSize: "1rem" }}>
                                {bacText}
                            </h4>
                        </div>

                        <div style={budgetBoxStyle}>
                            <span style={budgetLabelStyle}>Status</span>
                            {renderPill(activityStatus, procurementStatusConfig)}
                        </div>
                    </div>

                    {/* METHOD SELECTION */}
                    {purchaseRequest?.status === "APPROVED" &&
                        activityStatus === "PENDING_MODE" && (
                            <div
                                style={{
                                    marginTop: "14px",
                                    border: "1px solid #F0F0F0",
                                    borderRadius: "10px",
                                    padding: "16px",
                                }}
                            >
                                <div style={{ fontWeight: 700, color: INK, fontSize: "1rem", fontFamily }}>
                                    Select Procurement Method
                                </div>
                                <div style={{ color: "#6B6B6B", fontSize: "0.88rem", marginBottom: "14px", fontFamily }}>
                                    Choose one of the applicable methods for this Purchase Request.
                                </div>

                                {loadingCandidates ? (
                                    <div style={{ textAlign: "center", padding: "24px 0", color: MUTED, fontFamily }}>
                                        <Loader2
                                            size={22}
                                            color={CRIMSON}
                                            style={{ animation: "spin 1s linear infinite" }}
                                        />
                                        <div style={{ marginTop: "8px", fontWeight: 600, fontSize: "0.88rem" }}>
                                            Loading applicable methods...
                                        </div>
                                    </div>
                                ) : candidateError ? (
                                    <div
                                        style={{
                                            padding: "12px 14px",
                                            borderRadius: "10px",
                                            backgroundColor: "#FFF8F2",
                                            border: "1px solid #F1D6BC",
                                            color: "#8A5A2B",
                                            fontSize: "0.88rem",
                                            fontFamily,
                                        }}
                                    >
                                        {candidateError}
                                    </div>
                                ) : candidates.length === 0 ? (
                                    <div
                                        style={{
                                            padding: "12px 14px",
                                            borderRadius: "10px",
                                            backgroundColor: "#FFF8F2",
                                            border: "1px solid #F1D6BC",
                                            color: "#8A5A2B",
                                            fontSize: "0.88rem",
                                            fontFamily,
                                        }}
                                    >
                                        No applicable procurement methods were found for this Purchase Request.
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ display: "grid", gap: "10px" }}>
                                            {candidates.map((candidate) => {
                                                const isSelected = String(candidate.id) === String(selectedRuleId);
                                                const isExpanded = String(candidate.id) === String(expandedRuleId);

                                                return (
                                                    <div
                                                        key={candidate.id}
                                                        style={{
                                                            border: isSelected
                                                                ? `2px solid ${CRIMSON}`
                                                                : "1px solid #F0F0F0",
                                                            borderRadius: "10px",
                                                            backgroundColor: isSelected ? "#FFF9F8" : "#FFFFFF",
                                                        }}
                                                    >
                                                        <label
                                                            style={{
                                                                display: "flex",
                                                                gap: "12px",
                                                                alignItems: "flex-start",
                                                                padding: "14px",
                                                                margin: 0,
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="procurementRule"
                                                                value={candidate.id}
                                                                checked={isSelected}
                                                                onChange={() => setSelectedRuleId(String(candidate.id))}
                                                                style={{ marginTop: "5px", accentColor: CRIMSON }}
                                                            />

                                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                                <div
                                                                    style={{
                                                                        display: "flex",
                                                                        justifyContent: "space-between",
                                                                        alignItems: "flex-start",
                                                                        gap: "10px",
                                                                    }}
                                                                >
                                                                    <div>
                                                                        <div style={{ fontWeight: 700, color: INK, fontSize: "1rem", fontFamily }}>
                                                                            {formatMethod(candidate.procurement_method)}
                                                                        </div>

                                                                        <div
                                                                            style={{
                                                                                display: "flex",
                                                                                gap: "6px",
                                                                                flexWrap: "wrap",
                                                                                marginTop: "8px",
                                                                            }}
                                                                        >
                                                                            {candidate.requires_bac
                                                                                ? miniPill("BAC Required", "#FFF0E6", "#B35A00")
                                                                                : miniPill("BAC Not Required", "#E3F6E8", "#1E8E4C")}

                                                                            {candidate.minimum_amount != null &&
                                                                                candidate.maximum_amount != null &&
                                                                                miniPill(
                                                                                    `${formatCurrency(candidate.minimum_amount)} – ${formatCurrency(candidate.maximum_amount)}`,
                                                                                    "#F1F1F1",
                                                                                    "#6B6B6B"
                                                                                )}
                                                                        </div>
                                                                    </div>

                                                                    <button
                                                                        type="button"
                                                                        title="View rule details"
                                                                        onClick={(e) => {
                                                                            e.preventDefault();
                                                                            setExpandedRuleId(
                                                                                isExpanded ? null : String(candidate.id)
                                                                            );
                                                                        }}
                                                                        style={{
                                                                            border: "none",
                                                                            background: "none",
                                                                            color: CRIMSON,
                                                                            padding: "2px",
                                                                            cursor: "pointer",
                                                                            flexShrink: 0,
                                                                        }}
                                                                    >
                                                                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </label>

                                                        {isExpanded && (
                                                            <div
                                                                style={{
                                                                    borderTop: "1px solid #F0F0F0",
                                                                    padding: "14px 18px 16px 40px",
                                                                    backgroundColor: "#FAFAFA",
                                                                    display: "grid",
                                                                    gap: "12px",
                                                                }}
                                                            >
                                                                {(candidate.rule_type_display || candidate.rule_type) && (
                                                                    <div>
                                                                        <span style={labelStyle}>Rule Type</span>
                                                                        <div style={{ ...valueStyle, fontSize: "0.95rem" }}>
                                                                            {candidate.rule_type_display || formatRuleType(candidate.rule_type)}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.legal_reference && (
                                                                    <div>
                                                                        <span style={labelStyle}>Legal Reference</span>
                                                                        <div style={{ ...valueStyle, fontSize: "0.95rem" }}>
                                                                            {candidate.legal_reference}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.description && (
                                                                    <div>
                                                                        <span style={labelStyle}>Description</span>
                                                                        <div style={{ fontSize: "0.95rem", color: "#000000", lineHeight: 1.6 }}>
                                                                            {candidate.description}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.applicability_conditions && (
                                                                    <div>
                                                                        <span style={labelStyle}>Applicability</span>
                                                                        <div style={{ fontSize: "0.95rem", color: "#000000", lineHeight: 1.6 }}>
                                                                            {candidate.applicability_conditions}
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
                                                borderTop: "1px solid #F0F0F0",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                flexWrap: "wrap",
                                                gap: "10px",
                                            }}
                                        >
                                            <div style={{ color: "#6B6B6B", fontSize: "0.88rem", fontFamily }}>
                                                {selectedCandidate
                                                    ? `Selected: ${formatMethod(selectedCandidate.procurement_method)}`
                                                    : "Select one method to continue."}
                                            </div>

                                            <button
                                                type="button"
                                                className="btn"
                                                onClick={handleRecommend}
                                                disabled={!selectedRuleId || recommending}
                                                style={{
                                                    ...actionBtn(CRIMSON, "#FFFFFF", CRIMSON),
                                                    opacity: !selectedRuleId || recommending ? 0.55 : 1,
                                                    cursor: !selectedRuleId || recommending ? "not-allowed" : "pointer",
                                                }}
                                            >
                                                {recommending ? (
                                                    <>
                                                        <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />
                                                        Recommending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 size={15} />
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
                                    marginTop: "14px",
                                    padding: "12px 14px",
                                    borderRadius: "10px",
                                    backgroundColor: "#E0F3F8",
                                    color: "#1E86A8",
                                    fontFamily,
                                }}
                            >
                                <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                                    Waiting for Procurement Head approval.
                                </div>

                                <div style={{ marginTop: "2px", fontSize: "0.88rem", color: "#6B6B6B" }}>
                                    Recommended method:{" "}
                                    <strong>{formatMethod(activity?.procurement_method)}</strong>
                                </div>
                            </div>
                        )}

                    {/* WAITING FOR BAC */}
                    {activityStatus === "AWAITING_BAC" && (
                        <div
                            style={{
                                marginTop: "14px",
                                padding: "12px 14px",
                                borderRadius: "10px",
                                backgroundColor: "#FFF4DA",
                                color: "#B8860B",
                                fontFamily,
                            }}
                        >
                            <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                                Procurement method approved.
                            </div>

                            <div style={{ marginTop: "2px", fontSize: "0.88rem", color: "#6B6B6B" }}>
                                This request is waiting for the BAC to begin processing.
                            </div>
                        </div>
                    )}

                    {/* BAC IN PROGRESS */}
                    {showRFQAction && (
                        <div
                            style={{
                                marginTop: "14px",
                                padding: "12px 14px",
                                borderRadius: "10px",
                                backgroundColor: "#E3F6E8",
                                color: "#1E8E4C",
                                fontFamily,
                            }}
                        >
                            <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                                BAC processing has started.
                            </div>

                            <div style={{ marginTop: "2px", fontSize: "0.88rem", color: "#6B6B6B" }}>
                                The Staff can now prepare the Request for Quotation.
                            </div>

                            <button
                                type="button"
                                className="btn"
                                onClick={handleRFQAction}
                                style={{
                                    ...actionBtn(CRIMSON, "#FFFFFF", CRIMSON),
                                    width: "100%",
                                    justifyContent: "center",
                                    marginTop: "12px",
                                }}
                            >
                                {rfqButtonLabel}
                            </button>
                        </div>
                    )}

                    {/* OTHER IN-PROGRESS STATUS */}
                    {activityStatus === "IN_PROGRESS" && !canCreateRFQ && (
                        <div
                            style={{
                                marginTop: "14px",
                                padding: "12px 14px",
                                borderRadius: "10px",
                                backgroundColor: "#E8F2FF",
                                color: "#2867A8",
                                fontSize: "1rem",
                                fontWeight: 500,
                                fontFamily,
                            }}
                        >
                            Procurement processing is in progress for this Purchase Request.
                        </div>
                    )}

                </div>

            </div>

            {/* ===================================== */}
            {/* Procurement Items */}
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
                    <h5 style={cardTitleStyle}>Procurement Items</h5>

                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{
                            backgroundColor: CRIMSON,
                            color: "#FFFFFF",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                        }}
                    >
                        {items.length} {items.length === 1 ? "Item" : "Items"}
                    </span>
                </div>

                <div>
                    {items.length === 0 ? (
                        <div
                            style={{
                                textAlign: "center",
                                padding: "60px 0",
                                color: "#9A9A9A",
                                fontSize: "1rem",
                            }}
                        >
                            No Procurement Items

                            <div style={{ fontSize: "0.875rem", marginTop: "4px" }}>
                                This Purchase Request does not contain any procurement items.
                            </div>
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>

                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON }}>
                                        <th style={{ ...thStyle, paddingLeft: "18px", width: "15%" }}>Item</th>
                                        <th style={{ ...thStyle, width: "40%" }}>Specification</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>Qty</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>Unit</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "14%" }}>Unit Cost</th>
                                        <th
                                            style={{
                                                ...thStyle,
                                                textAlign: "center",
                                                paddingRight: "18px",
                                                width: "15%",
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
                                                    ...tdStyle,
                                                    paddingLeft: "18px",
                                                    fontWeight: 600,
                                                    color: "#2B2B2B",
                                                }}
                                            >
                                                {item.item_name}
                                            </td>

                                            <td style={tdStyle}>{item.specification}</td>

                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {item.quantity}
                                            </td>

                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {item.unit || "-"}
                                            </td>

                                            <td style={{ ...tdStyle, textAlign: "center", whiteSpace: "nowrap" }}>
                                                {formatCurrency(item.unit_cost)}
                                            </td>

                                            <td
                                                style={{
                                                    ...tdStyle,
                                                    textAlign: "center",
                                                    paddingRight: "18px",
                                                    fontWeight: 700,
                                                    color: "#2B2B2B",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatCurrency(item.line_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                                <tfoot>
                                    <tr style={{ borderTop: "2px solid #F0F0F0" }}>
                                        <td
                                            colSpan="5"
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "right",
                                                fontWeight: 700,
                                                fontSize: "1rem",
                                                color: "#2B2B2B",
                                            }}
                                        >
                                            Grand Total
                                        </td>

                                        <td
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "center",
                                                fontWeight: 700,
                                                fontSize: "1.1rem",
                                                color: CRIMSON,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {formatCurrency(grandTotal)}
                                        </td>
                                    </tr>
                                </tfoot>

                            </table>
                        </div>
                    )}
                </div>

            </div>

            {/* ===================================== */}
            {/* Activity Timeline */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div style={cardHeaderStyle}>
                    <h5 style={cardTitleStyle}>Activity Timeline</h5>
                </div>

                <div style={{ padding: "20px" }}>
                    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>

                        {timeline.map((step, index) => {
                            const isLast = index === timeline.length - 1;

                            return (
                                <li key={step.title} style={{ display: "flex", gap: "16px" }}>
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            width: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                width: "12px",
                                                height: "12px",
                                                borderRadius: "50%",
                                                backgroundColor: step.done ? CRIMSON : "#FFFFFF",
                                                border: step.done ? "none" : "2px solid #D9D9D9",
                                                flexShrink: 0,
                                                marginTop: "6px",
                                                boxSizing: "border-box",
                                            }}
                                        />

                                        {!isLast && (
                                            <span
                                                style={{
                                                    flex: 1,
                                                    width: "2px",
                                                    backgroundColor: "#E8DADA",
                                                    marginTop: "4px",
                                                    marginBottom: "4px",
                                                }}
                                            />
                                        )}
                                    </div>

                                    <div style={{ paddingBottom: isLast ? 0 : "24px" }}>
                                        <div style={{ fontWeight: 700, color: "#000000", fontSize: "1rem" }}>
                                            {step.title}
                                        </div>

                                        {step.by && (
                                            <div style={{ color: "#6B6B6B", fontSize: "0.88rem", marginTop: "2px" }}>
                                                {step.by}
                                            </div>
                                        )}

                                        <div style={{ color: MUTED, fontSize: "0.88rem", marginTop: "2px" }}>
                                            {step.when}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}

                    </ul>
                </div>

            </div>

            <ReviewPRModal
                show={showReviewModal}
                handleClose={() => setShowReviewModal(false)}
                purchaseRequestId={purchaseRequest?.id}
            />

            <StaffRFQCreateModal
                show={showRFQModal}
                purchaseRequest={purchaseRequest}
                canCreate={canSubmitRFQ}
                onClose={() => setShowRFQModal(false)}
                onCreated={handleRFQCreated}
                onAlreadyExists={handleRFQAlreadyExists}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>

        </ProcurementStaffLayout>
    );
};

export default PRReview;
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import ApprovePRModal from "../../../components/procurement/modals/ApprovePRModal";
import RejectPRModal from "../../../components/procurement/modals/RejectPRModal";

import {
    getPRDetails,
    approveProcurementMethod,
} from "../../../services/procurementService";

/* ---------- Design tokens (same as PurchaseRequestDetails) ---------- */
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

/* ---------- Status configs ---------- */
const statusConfig = {
    DRAFT: { label: "Draft", bg: "#F1F1F1", color: "#6B6B6B" },
    SUBMITTED: { label: "Submitted", bg: "#FFF4DA", color: "#B8860B" },
    UNDER_REVIEW: { label: "Under Review", bg: "#E0F3F8", color: "#1E86A8" },
    APPROVED: { label: "Approved", bg: "#E3F6E8", color: "#1E8E4C" },
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: "#C0392B" },
};

const procurementStatusConfig = {
    PENDING_MODE: { label: "Waiting for Staff Recommendation", bg: "#FFF4DA", color: "#B8860B" },
    MODE_RECOMMENDED: { label: "Method Awaiting Approval", bg: "#E0F3F8", color: "#1E86A8" },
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

const formatMethod = (method) => {
    if (!method) return "Not selected";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

// Pill sizing matches PurchaseRequestDetails (0.75rem, 600, px-3 py-2)
const renderPill = (value, configMap) => {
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
            {config.label}
        </span>
    );
};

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

const PRApprove = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);
    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [error, setError] = useState("");

    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

    const [approvingMethod, setApprovingMethod] = useState(false);
    const [methodMessage, setMethodMessage] = useState("");

    const goBack = () => navigate("/head/pr");

    useEffect(() => {
        loadPurchaseRequest();
    }, [id]);

    const loadPurchaseRequest = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPRDetails(id);
            const data = response.data?.data ?? response.data;

            setPurchaseRequest(data);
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

    const handleApproveMethod = async () => {
        const activity = purchaseRequest?.procurement_activity;

        if (!activity) {
            setError("The procurement method information is not available.");
            return;
        }

        if (activity.status !== "MODE_RECOMMENDED") {
            setError("The procurement method is not currently awaiting approval.");
            return;
        }

        const confirmed = window.confirm(
            `Approve "${formatMethod(activity.procurement_method)}" for ${purchaseRequest.pr_number}?`
        );

        if (!confirmed) return;

        try {
            setApprovingMethod(true);
            setError("");
            setMethodMessage("");

            const response = await approveProcurementMethod(id);

            setMethodMessage(
                response.data?.message ??
                "Procurement method approved successfully."
            );

            await loadPurchaseRequest();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to approve the procurement method."
            );
        } finally {
            setApprovingMethod(false);
        }
    };

    const items = purchaseRequest?.items || [];
    const activity = purchaseRequest?.procurement_activity;

    /* ---------- Loading ---------- */
    if (loading) {
        return (
            <ProcurementHeadLayout>
                <PageTitleRow subtitle="Loading..." onBack={goBack} />

                <div style={{ textAlign: "center", padding: "60px 0" }}>
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    /* ---------- Error ---------- */
    if (error && !purchaseRequest) {
        return (
            <ProcurementHeadLayout>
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
            </ProcurementHeadLayout>
        );
    }

    const grandTotal = items.reduce(
        (sum, item) => sum + Number(item.line_total || 0),
        0
    );

    const canReviewPR = purchaseRequest?.status === "UNDER_REVIEW";
    const canApproveMethod =
        purchaseRequest?.status === "APPROVED" &&
        activity?.status === "MODE_RECOMMENDED";
    const hasActions = canReviewPR || canApproveMethod;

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

    return (
        <ProcurementHeadLayout>

            <PageTitleRow
                subtitle="Review the request and take the next required action."
                onBack={goBack}
            />

            {error && (
                <div style={noticeStyle("#FCE6E6", CRIMSON, "#F1C8C8")}>
                    {error}
                </div>
            )}

            {methodMessage && (
                <div style={noticeStyle("#E3F6E8", "#1E6F3C", "#C8E6D1")}>
                    {methodMessage}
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
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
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
                                {purchaseRequest?.pr_number}
                            </h3>

                            {/* Any action showing: status sits beside the PR number */}
                            {hasActions &&
                                renderPill(purchaseRequest?.status, statusConfig)}
                        </div>

                        <p
                            style={{
                                margin: "4px 0 0",
                                color: MUTED,
                                fontSize: "0.88rem",
                                fontFamily,
                            }}
                        >
                            Purchase Request
                        </p>
                    </div>

                    {hasActions ? (
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                flexWrap: "wrap",
                            }}
                        >
                            {canReviewPR && (
                                <>
                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={() => setShowRejectModal(true)}
                                        style={{
                                            backgroundColor: "#FFFFFF",
                                            color: CRIMSON,
                                            border: `1px solid ${CRIMSON}`,
                                            borderRadius: "8px",
                                            padding: "10px 18px",
                                            fontSize: "1rem",
                                            cursor: "pointer",
                                        }}
                                    >
                                        Reject
                                    </button>

                                    <button
                                        type="button"
                                        className="btn"
                                        onClick={() => setShowApproveModal(true)}
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            border: `1px solid ${CRIMSON}`,
                                            borderRadius: "8px",
                                            padding: "10px 18px",
                                            fontSize: "1rem",
                                            cursor: "pointer",
                                        }}
                                    >
                                        Approve Purchase Request
                                    </button>
                                </>
                            )}

                            {canApproveMethod && (
                                <button
                                    type="button"
                                    className="btn"
                                    onClick={handleApproveMethod}
                                    disabled={approvingMethod}
                                    style={{
                                        backgroundColor: CRIMSON,
                                        color: "#FFFFFF",
                                        border: `1px solid ${CRIMSON}`,
                                        borderRadius: "8px",
                                        padding: "10px 18px",
                                        fontSize: "1rem",
                                        cursor: approvingMethod ? "not-allowed" : "pointer",
                                        opacity: approvingMethod ? 0.6 : 1,
                                    }}
                                >
                                    {approvingMethod ? "Approving..." : "Approve Method"}
                                </button>
                            )}
                        </div>
                    ) : (
                        /* No action needed: status on the right */
                        renderPill(purchaseRequest?.status, statusConfig)
                    )}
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
                            <h5 style={cardTitleStyle}>
                                Purchase Request Information
                            </h5>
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
                                    <div>
                                        {renderPill(purchaseRequest?.status, statusConfig)}
                                    </div>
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

                    {!activity ? (
                        <div
                            style={{
                                color: MUTED,
                                fontSize: "1rem",
                                fontFamily,
                            }}
                        >
                            Procurement method has not been created yet.
                        </div>
                    ) : (
                        <>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fit, minmax(180px, 1fr))",
                                    gap: "8px",
                                }}
                            >
                                <div style={budgetBoxStyle}>
                                    <span style={budgetLabelStyle}>Method</span>
                                    <h4 style={{ ...budgetValueStyle, fontSize: "1rem" }}>
                                        {formatMethod(activity.procurement_method)}
                                    </h4>
                                </div>

                                <div style={budgetBoxStyle}>
                                    <span style={budgetLabelStyle}>BAC</span>
                                    <h4 style={{ ...budgetValueStyle, fontSize: "1rem" }}>
                                        {activity.requires_bac ? "Required" : "Not Required"}
                                    </h4>
                                </div>

                                <div style={budgetBoxStyle}>
                                    <span style={budgetLabelStyle}>Status</span>
                                    {renderPill(activity.status, procurementStatusConfig)}
                                </div>
                            </div>

                            {activity.status === "MODE_RECOMMENDED" && (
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
                                        Procurement method is awaiting your approval.
                                    </div>

                                    <div
                                        style={{
                                            marginTop: "2px",
                                            fontSize: "0.88rem",
                                            color: "#6B6B6B",
                                        }}
                                    >
                                        Recommended by{" "}
                                        <strong>
                                            {activity.method_recommended_by || "Procurement Staff"}
                                        </strong>
                                        {activity.method_recommended_at
                                            ? ` on ${formatDate(activity.method_recommended_at)}`
                                            : ""}
                                    </div>
                                </div>
                            )}

                            {activity.status === "PENDING_MODE" && (
                                <div
                                    style={{
                                        marginTop: "14px",
                                        padding: "12px 14px",
                                        borderRadius: "10px",
                                        backgroundColor: "#FFF4DA",
                                        color: "#B8860B",
                                        fontSize: "1rem",
                                        fontWeight: 500,
                                        fontFamily,
                                    }}
                                >
                                    The Procurement Staff has not yet recommended a
                                    procurement method.
                                </div>
                            )}

                            {activity.procurement_rule?.description && (
                                <div style={{ marginTop: "14px" }}>
                                    <span style={labelStyle}>Method Basis</span>
                                    <div
                                        style={{
                                            fontSize: "1rem",
                                            color: "#000000",
                                            lineHeight: 1.6,
                                        }}
                                    >
                                        {activity.procurement_rule.description}
                                    </div>
                                </div>
                            )}
                        </>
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
                                        <th style={{ ...thStyle, paddingLeft: "18px", width: "15%" }}>
                                            Item
                                        </th>
                                        <th style={{ ...thStyle, width: "40%" }}>
                                            Specification
                                        </th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>
                                            Qty
                                        </th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>
                                            Unit
                                        </th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "14%" }}>
                                            Unit Cost
                                        </th>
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

                                            <td
                                                style={{
                                                    ...tdStyle,
                                                    textAlign: "center",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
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
                                <li
                                    key={step.title}
                                    style={{ display: "flex", gap: "16px" }}
                                >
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
                                        <div
                                            style={{
                                                fontWeight: 700,
                                                color: "#000000",
                                                fontSize: "1rem",
                                            }}
                                        >
                                            {step.title}
                                        </div>

                                        {step.by && (
                                            <div
                                                style={{
                                                    color: "#6B6B6B",
                                                    fontSize: "0.88rem",
                                                    marginTop: "2px",
                                                }}
                                            >
                                                {step.by}
                                            </div>
                                        )}

                                        <div
                                            style={{
                                                color: MUTED,
                                                fontSize: "0.88rem",
                                                marginTop: "2px",
                                            }}
                                        >
                                            {step.when}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}

                    </ul>
                </div>

            </div>

            {/* ===================================== */}
            {/* Actions (Approve Method only) */}
            {/* ===================================== */}

            {canApproveMethod && (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "12px",
                    }}
                >
                    <button
                        type="button"
                        className="btn"
                        onClick={handleApproveMethod}
                        disabled={approvingMethod}
                        style={{
                            backgroundColor: "#1E8E4C",
                            color: "#FFFFFF",
                            border: "1px solid #1E8E4C",
                            borderRadius: "8px",
                            padding: "10px 18px",
                            fontSize: "1rem",
                            cursor: approvingMethod ? "not-allowed" : "pointer",
                            opacity: approvingMethod ? 0.6 : 1,
                        }}
                    >
                        {approvingMethod ? "Approving..." : "Approve Method"}
                    </button>
                </div>
            )}

            <ApprovePRModal
                show={showApproveModal}
                onHide={() => {
                    setShowApproveModal(false);
                    loadPurchaseRequest();
                }}
                purchaseRequestId={id}
            />

            <RejectPRModal
                show={showRejectModal}
                onHide={() => {
                    setShowRejectModal(false);
                    loadPurchaseRequest();
                }}
                purchaseRequestId={id}
            />

        </ProcurementHeadLayout>
    );
};

export default PRApprove;
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock3,
    FileText,
    Loader2,
    XCircle,
} from "lucide-react";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import ApprovePRModal from "../../../components/procurement/modals/ApprovePRModal";
import RejectPRModal from "../../../components/procurement/modals/RejectPRModal";

import {
    getPRDetails,
    approveProcurementMethod,
} from "../../../services/procurementService";

const CRIMSON = "#7A1620";
const INK = "#2B2B2B";
const MUTED = "#777777";
const BORDER = "#E9E5E0";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const WARNING = "#B8860B";
const BLUE = "#1E6F86";
const RED = "#C0392B";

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

const outlineButton = {
    border: `1px solid ${CRIMSON}`,
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    color: CRIMSON,
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: 700,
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
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: RED },
};

const procurementStatusConfig = {
    PENDING_MODE: {
        label: "Waiting for Staff Recommendation",
        bg: "#FFF4DA",
        color: WARNING,
    },
    MODE_RECOMMENDED: {
        label: "Method Awaiting Approval",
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
        color: RED,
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

const renderPill = (value, configMap) => {
    const config = configMap[value] || {
        label: String(value || "Unknown").replaceAll("_", " "),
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
            setError(
                "The procurement method information is not available."
            );
            return;
        }

        if (activity.status !== "MODE_RECOMMENDED") {
            setError(
                "The procurement method is not currently awaiting approval."
            );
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

    if (loading) {
        return (
            <ProcurementHeadLayout>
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
            </ProcurementHeadLayout>
        );
    }

    if (error && !purchaseRequest) {
        return (
            <ProcurementHeadLayout>
                <button
                    type="button"
                    onClick={() => navigate("/head/pr")}
                    style={outlineButton}
                >
                    <ArrowLeft size={14} />
                    Back
                </button>

                <div
                    style={{
                        ...cardStyle,
                        padding: "24px",
                        marginTop: "16px",
                        textAlign: "center",
                    }}
                >
                    <AlertCircle size={34} color={RED} />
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
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>
            {/* PAGE HEADER */}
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
                    onClick={() => navigate("/head/pr")}
                    style={outlineButton}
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
                            color: MUTED,
                            fontSize: "12px",
                            fontFamily,
                        }}
                    >
                        Review the request and take the next required action.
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

            {methodMessage && (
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
                    <span>{methodMessage}</span>
                </div>
            )}

            {/* HEADER */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        padding: "18px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "16px",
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
                                    color: INK,
                                    fontSize: "22px",
                                    fontWeight: 700,
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.pr_number}
                            </h3>

                            {renderPill(
                                purchaseRequest?.status,
                                statusConfig
                            )}
                        </div>

                        <div
                            style={{
                                marginTop: "5px",
                                fontSize: "13px",
                                color: MUTED,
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
                        {purchaseRequest?.status === "UNDER_REVIEW" && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(true)}
                                    style={outlineButton}
                                >
                                    <XCircle size={14} />
                                    Reject
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowApproveModal(true)}
                                    style={primaryButton}
                                >
                                    <CheckCircle2 size={14} />
                                    Approve PR
                                </button>
                            </>
                        )}

                        {purchaseRequest?.status === "APPROVED" &&
                            activity?.status === "MODE_RECOMMENDED" && (
                                <button
                                    type="button"
                                    onClick={handleApproveMethod}
                                    disabled={approvingMethod}
                                    style={{
                                        ...primaryButton,
                                        opacity: approvingMethod ? 0.6 : 1,
                                        cursor: approvingMethod
                                            ? "not-allowed"
                                            : "pointer",
                                    }}
                                >
                                    {approvingMethod ? (
                                        <>
                                            <Loader2
                                                size={14}
                                                style={{
                                                    animation:
                                                        "spin 1s linear infinite",
                                                }}
                                            />
                                            Approving...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={14} />
                                            Approve Method
                                        </>
                                    )}
                                </button>
                            )}
                    </div>
                </div>
            </div>

            {/* REQUEST + BUDGET */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.5fr) minmax(260px, 0.8fr)",
                    gap: "16px",
                    marginBottom: "16px",
                }}
            >
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontSize: "15px",
                                fontWeight: 700,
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
                                gap: "15px",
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
                        </div>
                    </div>
                </div>

                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontSize: "15px",
                                fontWeight: 700,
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
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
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
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>Current PR</span>
                            <div
                                style={{
                                    ...valueStyle,
                                    fontSize: "16px",
                                    color: CRIMSON,
                                }}
                            >
                                {formatCurrency(
                                    purchaseRequest?.total_amount
                                )}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "11px 12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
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

            {/* PROCUREMENT METHOD */}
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
                                fontSize: "15px",
                                fontWeight: 700,
                                fontFamily,
                            }}
                        >
                            Procurement Method
                        </h5>
                    </div>
                </div>

                <div style={{ padding: "18px" }}>
                    {!activity ? (
                        <div
                            style={{
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#FFF9F0",
                                border: "1px solid #F0DFC0",
                                color: WARNING,
                                fontSize: "12.5px",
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
                                        "repeat(3, minmax(0, 1fr))",
                                    gap: "10px",
                                    marginBottom: "14px",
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
                                    <span style={labelStyle}>Method</span>
                                    <div style={valueStyle}>
                                        {formatMethod(
                                            activity.procurement_method
                                        )}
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
                                    <span style={labelStyle}>BAC</span>
                                    <div style={valueStyle}>
                                        {activity.requires_bac
                                            ? "Required"
                                            : "Not Required"}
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
                                    <span style={labelStyle}>Status</span>
                                    {renderPill(
                                        activity.status,
                                        procurementStatusConfig
                                    )}
                                </div>
                            </div>

                            {activity.status === "MODE_RECOMMENDED" && (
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
                                            gap: "7px",
                                            color: BLUE,
                                            fontWeight: 700,
                                            fontSize: "13px",
                                            fontFamily,
                                        }}
                                    >
                                        <Clock3 size={15} />
                                        Procurement method is awaiting your
                                        approval.
                                    </div>

                                    <div
                                        style={{
                                            marginTop: "5px",
                                            color: MUTED,
                                            fontSize: "12px",
                                            fontFamily,
                                        }}
                                    >
                                        Recommended by{" "}
                                        <strong>
                                            {activity.method_recommended_by ||
                                                "Procurement Staff"}
                                        </strong>
                                        {activity.method_recommended_at
                                            ? ` on ${formatDate(
                                                activity.method_recommended_at
                                            )}`
                                            : ""}
                                    </div>
                                </div>
                            )}

                            {activity.status === "PENDING_MODE" && (
                                <div
                                    style={{
                                        padding: "13px",
                                        borderRadius: "9px",
                                        backgroundColor: "#FFF9F0",
                                        border: "1px solid #F0DFC0",
                                        color: WARNING,
                                        fontSize: "12.5px",
                                        fontFamily,
                                    }}
                                >
                                    The Procurement Staff has not yet
                                    recommended a procurement method.
                                </div>
                            )}

                            {activity.procurement_rule?.description && (
                                <div
                                    style={{
                                        marginTop: "14px",
                                        padding: "12px",
                                        border: `1px solid ${BORDER}`,
                                        borderRadius: "9px",
                                        backgroundColor: "#FFFFFF",
                                    }}
                                >
                                    <span style={labelStyle}>
                                        Method Basis
                                    </span>
                                    <div
                                        style={{
                                            color: "#4B4B4B",
                                            fontSize: "12.5px",
                                            lineHeight: 1.55,
                                            fontFamily,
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
                            fontSize: "15px",
                            fontWeight: 700,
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
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Item
                                    </th>
                                    <th
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Specification
                                    </th>
                                    <th
                                        className="text-center"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Qty
                                    </th>
                                    <th
                                        className="text-end"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Unit Cost
                                    </th>
                                    <th
                                        className="text-end"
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

            {/* SIMPLE HISTORY */}
            <div style={{ ...cardStyle, marginBottom: "20px" }}>
                <div style={sectionHeaderStyle}>
                    <h5
                        style={{
                            margin: 0,
                            color: CRIMSON,
                            fontSize: "15px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        Request History
                    </h5>
                </div>

                <div style={{ padding: "18px", display: "grid", gap: "13px" }}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "9px",
                        }}
                    >
                        <CheckCircle2
                            size={17}
                            color={CRIMSON}
                            style={{ marginTop: "2px" }}
                        />
                        <div>
                            <div
                                style={{
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    color: INK,
                                    fontFamily,
                                }}
                            >
                                Created
                            </div>
                            <div
                                style={{
                                    marginTop: "2px",
                                    color: MUTED,
                                    fontSize: "12px",
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.created_by_name || "-"} •{" "}
                                {formatDate(purchaseRequest?.created_at)}
                            </div>
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "9px",
                        }}
                    >
                        {purchaseRequest?.approved_at ? (
                            <CheckCircle2
                                size={17}
                                color={GREEN}
                                style={{ marginTop: "2px" }}
                            />
                        ) : (
                            <Clock3
                                size={17}
                                color={MUTED}
                                style={{ marginTop: "2px" }}
                            />
                        )}

                        <div>
                            <div
                                style={{
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    color: INK,
                                    fontFamily,
                                }}
                            >
                                Purchase Request Approval
                            </div>

                            <div
                                style={{
                                    marginTop: "2px",
                                    color: MUTED,
                                    fontSize: "12px",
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
                                alignItems: "flex-start",
                                gap: "9px",
                            }}
                        >
                            <CheckCircle2
                                size={17}
                                color={CRIMSON}
                                style={{ marginTop: "2px" }}
                            />

                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    Procurement Method Recommended
                                </div>

                                <div
                                    style={{
                                        marginTop: "2px",
                                        color: MUTED,
                                        fontSize: "12px",
                                        fontFamily,
                                    }}
                                >
                                    {activity.method_recommended_by ||
                                        "Procurement Staff"}{" "}
                                    •{" "}
                                    {formatMethod(
                                        activity.procurement_method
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
                                alignItems: "flex-start",
                                gap: "9px",
                            }}
                        >
                            <CheckCircle2
                                size={17}
                                color={GREEN}
                                style={{ marginTop: "2px" }}
                            />

                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    Procurement Method Approved
                                </div>

                                <div
                                    style={{
                                        marginTop: "2px",
                                        color: MUTED,
                                        fontSize: "12px",
                                        fontFamily,
                                    }}
                                >
                                    {activity.method_approved_by ||
                                        "Procurement Head"}{" "}
                                    •{" "}
                                    {formatDate(activity.method_approved_at)}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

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

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 900px) {
                    .protrack-pr-head-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </ProcurementHeadLayout>
    );
};

export default PRApprove;

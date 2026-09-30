import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock3,
    FileText,
    Loader2,
    PlayCircle,
} from "lucide-react";

import BACLayout from "../../../layouts/BACLayout";
import BACPageHeader from "../../../components/bac/BACPageHeader";

import {
    getPRDetails,
    startBACProcurementActivity,
} from "../../../services/procurementService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E7E2DD";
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

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatMethod = (method) => {
    if (!method) return "-";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const StatusPill = ({ status }) => {
    const config = {
        AWAITING_BAC: {
            label: "Needs BAC Action",
            bg: "#FFF4DA",
            color: WARNING,
        },
        BAC_IN_PROGRESS: {
            label: "BAC Processing",
            bg: "#E0F3F8",
            color: BLUE,
        },
    }[status] || {
        label: String(status || "Unknown").replaceAll("_", " "),
        bg: "#F1F1F1",
        color: "#666666",
    };

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                padding: "6px 11px",
                borderRadius: "20px",
                backgroundColor: config.bg,
                color: config.color,
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "uppercase",
                fontFamily,
            }}
        >
            {status === "AWAITING_BAC" ? (
                <Clock3 size={12} />
            ) : (
                <CheckCircle2 size={12} />
            )}
            {config.label}
        </span>
    );
};

const BACPRDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadPR();
    }, [id]);

    const loadPR = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPRDetails(id);
            const data = response?.data?.data ?? response?.data;

            setPurchaseRequest(data);
        } catch (err) {
            console.error(err);

            setError(
                err?.response?.data?.message ??
                err?.response?.data?.error ??
                "Unable to load the Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleStart = async () => {
        const activity = purchaseRequest?.procurement_activity;

        if (!activity || activity.status !== "AWAITING_BAC") return;

        const confirmed = window.confirm(
            `Start BAC processing for ${purchaseRequest.pr_number}?`
        );

        if (!confirmed) return;

        try {
            setStarting(true);
            setError("");
            setSuccess("");

            const response = await startBACProcurementActivity(id);

            setSuccess(
                response?.data?.message ??
                "BAC processing started successfully."
            );

            await loadPR();
        } catch (err) {
            console.error(err);

            setError(
                err?.response?.data?.message ??
                "Unable to start BAC processing."
            );
        } finally {
            setStarting(false);
        }
    };

    if (loading) {
        return (
            <BACLayout>
                <div
                    style={{
                        minHeight: "50vh",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "10px",
                        color: MUTED,
                        fontFamily,
                    }}
                >
                    <Loader2
                        size={26}
                        color={CRIMSON}
                        style={{
                            animation:
                                "spin 1s linear infinite",
                        }}
                    />
                    Loading BAC processing...
                </div>

                <style>{`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}</style>
            </BACLayout>
        );
    }

    const items = purchaseRequest?.items || [];
    const activity = purchaseRequest?.procurement_activity;

    if (error && !purchaseRequest) {
        return (
            <BACLayout>
                <button
                    type="button"
                    onClick={() => navigate("/bac/pr")}
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "8px",
                        backgroundColor: "#FFFFFF",
                        color: INK,
                        padding: "8px 12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        fontFamily,
                        cursor: "pointer",
                    }}
                >
                    <ArrowLeft size={14} style={{ marginRight: "6px" }} />
                    Back to BAC Queue
                </button>

                <div
                    style={{
                        ...cardStyle,
                        marginTop: "16px",
                        padding: "24px",
                        textAlign: "center",
                        color: RED,
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            </BACLayout>
        );
    }

    return (
        <BACLayout>
            <div style={{ marginBottom: "12px" }}>
                <button
                    type="button"
                    onClick={() => navigate("/bac/procurement")}
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "8px",
                        backgroundColor: "#FFFFFF",
                        color: INK,
                        padding: "8px 12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        fontFamily,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "7px",
                    }}
                >
                    <ArrowLeft size={14} />
                    Back to BAC Queue
                </button>
            </div>

            <BACPageHeader
                title={`BAC Processing — ${purchaseRequest?.pr_number || ""
                    }`}
                subtitle="Review the Purchase Request and continue the BAC procurement process."
            />

            {error && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: RED,
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: "#E3F6E8",
                        border: "1px solid #C8E6D1",
                        color: "#1E6F3C",
                        fontFamily,
                    }}
                >
                    <CheckCircle2
                        size={17}
                        style={{ marginTop: "2px" }}
                    />
                    <span>{success}</span>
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
                        gap: "15px",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "9px",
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

                            {activity && (
                                <StatusPill
                                    status={activity.status}
                                />
                            )}
                        </div>

                        <div
                            style={{
                                marginTop: "5px",
                                color: MUTED,
                                fontSize: "13px",
                                fontFamily,
                            }}
                        >
                            {purchaseRequest?.department_name ||
                                "Department"}{" "}
                            •{" "}
                            {formatCurrency(
                                purchaseRequest?.total_amount
                            )}
                        </div>
                    </div>

                    {activity?.status === "AWAITING_BAC" && (
                        <button
                            type="button"
                            onClick={handleStart}
                            disabled={starting}
                            style={{
                                border: "none",
                                borderRadius: "8px",
                                backgroundColor: CRIMSON,
                                color: "#FFFFFF",
                                padding: "9px 14px",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                fontFamily,
                                cursor: starting
                                    ? "not-allowed"
                                    : "pointer",
                                opacity: starting ? 0.65 : 1,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "7px",
                            }}
                        >
                            {starting ? (
                                <>
                                    <Loader2
                                        size={14}
                                        style={{
                                            animation:
                                                "spin 1s linear infinite",
                                        }}
                                    />
                                    Starting...
                                </>
                            ) : (
                                <>
                                    <PlayCircle size={14} />
                                    Start BAC Processing
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* REQUEST + METHOD */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.4fr) minmax(280px, 0.8fr)",
                    gap: "16px",
                    marginBottom: "16px",
                }}
                className="bac-detail-grid"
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
                            Purchase Request Information
                        </h5>
                    </div>

                    <div style={{ padding: "18px" }}>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "1fr 1fr",
                                gap: "15px",
                            }}
                        >
                            <div>
                                <span style={labelStyle}>
                                    Department
                                </span>
                                <div style={valueStyle}>
                                    {purchaseRequest?.department_name ||
                                        "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>
                                    Fiscal Year
                                </span>
                                <div style={valueStyle}>
                                    FY{" "}
                                    {purchaseRequest?.fiscal_year ||
                                        "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>
                                    Created By
                                </span>
                                <div style={valueStyle}>
                                    {purchaseRequest?.created_by_name ||
                                        "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>
                                    PR Status
                                </span>
                                <div>
                                    {purchaseRequest?.status || "-"}
                                </div>
                            </div>

                            <div
                                style={{
                                    gridColumn: "1 / -1",
                                }}
                            >
                                <span style={labelStyle}>
                                    Purpose
                                </span>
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
                            Procurement Method
                        </h5>
                    </div>

                    <div
                        style={{
                            padding: "18px",
                            display: "grid",
                            gap: "12px",
                        }}
                    >
                        <div
                            style={{
                                padding: "12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>
                                Method
                            </span>
                            <div
                                style={{
                                    ...valueStyle,
                                    fontSize: "15px",
                                }}
                            >
                                {formatMethod(
                                    activity?.procurement_method
                                )}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>
                                BAC Requirement
                            </span>
                            <div style={valueStyle}>
                                {activity?.requires_bac
                                    ? "Required"
                                    : "Not Required"}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>
                                Method Status
                            </span>
                            <StatusPill
                                status={activity?.status}
                            />
                        </div>

                        {activity?.procurement_rule?.description && (
                            <div
                                style={{
                                    padding: "12px",
                                    borderTop: `1px solid ${BORDER}`,
                                }}
                            >
                                <span style={labelStyle}>
                                    Method Basis
                                </span>
                                <div
                                    style={{
                                        color: "#4B4B4B",
                                        fontSize: "12px",
                                        lineHeight: 1.55,
                                        fontFamily,
                                    }}
                                >
                                    {
                                        activity.procurement_rule
                                            .description
                                    }
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ITEMS */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        ...sectionHeaderStyle,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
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
                            fontSize: "10.5px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        {items.length}{" "}
                        {items.length === 1 ? "Item" : "Items"}
                    </span>
                </div>

                {items.length === 0 ? (
                    <div
                        style={{
                            padding: "35px 18px",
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
                                            backgroundColor:
                                                CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 13px",
                                            fontSize: "10.5px",
                                        }}
                                    >
                                        Item
                                    </th>
                                    <th
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 13px",
                                            fontSize: "10.5px",
                                        }}
                                    >
                                        Specification
                                    </th>
                                    <th
                                        className="text-center"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 13px",
                                            fontSize: "10.5px",
                                        }}
                                    >
                                        Qty
                                    </th>
                                    <th
                                        className="text-end"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 13px",
                                            fontSize: "10.5px",
                                        }}
                                    >
                                        Unit Cost
                                    </th>
                                    <th
                                        className="text-end"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 13px",
                                            fontSize: "10.5px",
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
                                                padding: "12px 13px",
                                                fontWeight: 600,
                                                color: INK,
                                                fontFamily,
                                            }}
                                        >
                                            {item.item_name}
                                        </td>

                                        <td
                                            style={{
                                                padding: "12px 13px",
                                                color: "#4B4B4B",
                                                fontSize: "12.5px",
                                                fontFamily,
                                            }}
                                        >
                                            {item.specification}
                                        </td>

                                        <td
                                            className="text-center"
                                            style={{
                                                padding: "12px 13px",
                                                fontFamily,
                                            }}
                                        >
                                            {item.quantity}
                                        </td>

                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 13px",
                                                whiteSpace: "nowrap",
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(
                                                item.unit_cost
                                            )}
                                        </td>

                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 13px",
                                                whiteSpace: "nowrap",
                                                fontWeight: 600,
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(
                                                item.line_total
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* BAC STATUS */}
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
                        BAC Processing
                    </h5>
                </div>

                <div style={{ padding: "18px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(3, minmax(0, 1fr))",
                            gap: "12px",
                        }}
                        className="bac-processing-grid"
                    >
                        <div
                            style={{
                                padding: "12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>
                                Current Status
                            </span>
                            <StatusPill
                                status={activity?.status}
                            />
                        </div>

                        <div
                            style={{
                                padding: "12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>
                                Started By
                            </span>
                            <div style={valueStyle}>
                                {activity?.bac_started_by?.name ||
                                    "-"}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>
                                Started At
                            </span>
                            <div style={valueStyle}>
                                {formatDate(
                                    activity?.bac_started_at
                                )}
                            </div>
                        </div>
                    </div>

                    <div
                        style={{
                            marginTop: "13px",
                            padding: "12px 13px",
                            borderRadius: "9px",
                            backgroundColor:
                                activity?.status ===
                                    "AWAITING_BAC"
                                    ? "#FFF9F0"
                                    : "#F2FAFD",
                            border:
                                activity?.status ===
                                    "AWAITING_BAC"
                                    ? "1px solid #F0DFC0"
                                    : "1px solid #CFE9F0",
                            color:
                                activity?.status ===
                                    "AWAITING_BAC"
                                    ? WARNING
                                    : BLUE,
                            fontSize: "12.5px",
                            fontFamily,
                        }}
                    >
                        {activity?.status === "AWAITING_BAC"
                            ? "This procurement request is ready for the BAC to begin processing."
                            : "BAC processing has started. Continue with the applicable procurement workflow."}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 850px) {
                    .bac-detail-grid {
                        grid-template-columns: 1fr !important;
                    }

                    .bac-processing-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </BACLayout>
    );
};

export default BACPRDetails;

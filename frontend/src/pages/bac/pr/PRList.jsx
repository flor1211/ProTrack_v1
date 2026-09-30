import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CheckCircle2,
    Clock3,
    FileText,
    Loader2,
    RefreshCw,
} from "lucide-react";

import BACLayout from "../../../layouts/BACLayout";
import BACPageHeader from "../../../components/bac/BACPageHeader";

import { getBACProcurementActivities } from "../../../services/procurementService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E7E2DD";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const WARNING = "#B8860B";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const StatusPill = ({ status }) => {
    const awaiting = status === "AWAITING_BAC";

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                padding: "5px 10px",
                borderRadius: "20px",
                backgroundColor: awaiting ? "#FFF4DA" : "#E0F3F8",
                color: awaiting ? WARNING : "#1E6F86",
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                fontFamily,
            }}
        >
            {awaiting ? <Clock3 size={12} /> : <CheckCircle2 size={12} />}
            {awaiting ? "Needs Action" : "In Progress"}
        </span>
    );
};

const BACPRList = () => {
    const navigate = useNavigate();

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadActivities();
    }, []);

    const loadActivities = async (silent = false) => {
        try {
            if (silent) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getBACProcurementActivities();
            const data = response?.data?.data ?? response?.data;

            setActivities(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);

            setError(
                err?.response?.data?.message ??
                "Unable to load BAC procurement activities."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    return (
        <BACLayout>
            <div
                style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginBottom: "18px",
                }}
            >
                <BACPageHeader
                    title="BAC Queue"
                    subtitle="View procurement requests assigned to the BAC."
                />

                <button
                    type="button"
                    onClick={() => loadActivities(true)}
                    disabled={refreshing}
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "8px",
                        backgroundColor: "#FFFFFF",
                        color: INK,
                        padding: "8px 12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        fontFamily,
                        cursor: refreshing ? "not-allowed" : "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "7px",
                    }}
                >
                    <RefreshCw
                        size={14}
                        style={
                            refreshing
                                ? {
                                    animation:
                                        "spin 1s linear infinite",
                                }
                                : undefined
                        }
                    />
                    Refresh
                </button>
            </div>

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

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: "12px",
                    marginBottom: "16px",
                }}
                className="bac-summary-grid"
            >
                <div
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "12px",
                        backgroundColor: "#FFFFFF",
                        padding: "14px 16px",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "7px",
                            color: WARNING,
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            fontFamily,
                        }}
                    >
                        <Clock3 size={14} />
                        Needs Action
                    </div>
                    <div
                        style={{
                            marginTop: "5px",
                            color: INK,
                            fontSize: "24px",
                            fontWeight: 800,
                            fontFamily,
                        }}
                    >
                        {
                            activities.filter(
                                (item) => item.status === "AWAITING_BAC"
                            ).length
                        }
                    </div>
                </div>

                <div
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "12px",
                        backgroundColor: "#FFFFFF",
                        padding: "14px 16px",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "7px",
                            color: "#1E6F86",
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            fontFamily,
                        }}
                    >
                        <FileText size={14} />
                        In Progress
                    </div>
                    <div
                        style={{
                            marginTop: "5px",
                            color: INK,
                            fontSize: "24px",
                            fontWeight: 800,
                            fontFamily,
                        }}
                    >
                        {
                            activities.filter(
                                (item) =>
                                    item.status === "BAC_IN_PROGRESS"
                            ).length
                        }
                    </div>
                </div>
            </div>

            <div
                style={{
                    border: `1px solid ${BORDER}`,
                    borderRadius: "14px",
                    backgroundColor: "#FFFFFF",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        padding: "14px 16px",
                        borderBottom: `1px solid ${BORDER}`,
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                    }}
                >
                    <FileText size={17} color={CRIMSON} />

                    <h5
                        style={{
                            margin: 0,
                            color: INK,
                            fontSize: "15px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        Procurement Requests
                    </h5>
                </div>

                {loading ? (
                    <div
                        style={{
                            padding: "55px 20px",
                            textAlign: "center",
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
                                marginBottom: "8px",
                            }}
                        />
                        <div style={{ fontWeight: 600 }}>
                            Loading BAC queue...
                        </div>
                    </div>
                ) : activities.length === 0 ? (
                    <div
                        style={{
                            padding: "50px 20px",
                            textAlign: "center",
                            color: MUTED,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        <CheckCircle2
                            size={34}
                            color={GREEN}
                            style={{ marginBottom: "8px" }}
                        />
                        <div
                            style={{
                                color: INK,
                                fontWeight: 700,
                                marginBottom: "3px",
                            }}
                        >
                            BAC Queue is clear
                        </div>
                        No procurement requests currently require BAC
                        processing.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table
                            className="table align-middle mb-0"
                            style={{ minWidth: "900px" }}
                        >
                            <thead>
                                <tr>
                                    {[
                                        "PR Number",
                                        "Department",
                                        "Procurement Method",
                                        "Amount",
                                        "Status",
                                        "BAC Started",
                                        "Action",
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            style={{
                                                backgroundColor: CRIMSON,
                                                color: "#FFFFFF",
                                                fontSize: "10.5px",
                                                fontWeight: 700,
                                                textTransform: "uppercase",
                                                letterSpacing: "0.03em",
                                                padding: "12px 13px",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {activities.map((activity) => {
                                    const pr =
                                        activity?.purchase_request || {};

                                    return (
                                        <tr
                                            key={activity.id}
                                            onClick={() =>
                                                navigate(
                                                    `/bac/procurement/${pr.id}`
                                                )
                                            }
                                            style={{
                                                cursor: "pointer",
                                            }}
                                        >
                                            <td
                                                style={{
                                                    padding: "13px",
                                                    fontWeight: 700,
                                                    color: CRIMSON,
                                                    fontFamily,
                                                }}
                                            >
                                                {pr.pr_number || "-"}
                                            </td>

                                            <td
                                                style={{
                                                    padding: "13px",
                                                    color: INK,
                                                    fontSize: "13px",
                                                    fontFamily,
                                                }}
                                            >
                                                {pr.department || "-"}
                                            </td>

                                            <td
                                                style={{
                                                    padding: "13px",
                                                    color: INK,
                                                    fontSize: "13px",
                                                    fontWeight: 600,
                                                    fontFamily,
                                                }}
                                            >
                                                {formatMethod(
                                                    activity.procurement_method
                                                )}
                                            </td>

                                            <td
                                                style={{
                                                    padding: "13px",
                                                    color: INK,
                                                    fontSize: "13px",
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                {formatCurrency(
                                                    pr.total_amount
                                                )}
                                            </td>

                                            <td style={{ padding: "13px" }}>
                                                <StatusPill
                                                    status={activity.status}
                                                />
                                            </td>

                                            <td
                                                style={{
                                                    padding: "13px",
                                                    color: MUTED,
                                                    fontSize: "12px",
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                {activity.bac_started_at
                                                    ? formatDate(
                                                        activity.bac_started_at
                                                    )
                                                    : "-"}
                                            </td>

                                            <td style={{ padding: "13px" }}>
                                                <button
                                                    type="button"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        navigate(
                                                            `/bac/pr/${pr.id}`
                                                        );
                                                    }}
                                                    style={{
                                                        border: `1px solid ${BORDER}`,
                                                        borderRadius: "7px",
                                                        backgroundColor:
                                                            "#FFFFFF",
                                                        color: CRIMSON,
                                                        padding: "6px 10px",
                                                        fontSize: "11px",
                                                        fontWeight: 700,
                                                        fontFamily,
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    Open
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

            <div
                style={{
                    marginTop: "9px",
                    color: MUTED,
                    fontSize: "11.5px",
                    fontFamily,
                }}
            >
                Select a row to open the BAC Processing page.
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 700px) {
                    .bac-summary-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </BACLayout>
    );
};

export default BACPRList;

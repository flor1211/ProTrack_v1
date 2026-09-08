import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import {
    FileText,
    Clock,
    CheckCircle2,
    FolderOpen,
    CheckCircle,
    Bell,
    Info,
    ClipboardList,
    ArrowUpRight,
} from "lucide-react";

import { supplierDashboard } from "../../services/supplierService";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";
const SUBTLE_BG = "#ffffff";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";


const statusStyles = {
    OPEN: { bg: "#dcf0e3", color: "#145c30" },
    CLOSING: { bg: "#fef3cd", color: "#7a5c0a" },
    SUBMITTED: { bg: "#dbeafe", color: "#1d4ed8" },
    AWARDED: { bg: "#dcf0e3", color: "#145c30" },
};

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "28px",
    },
    statCard: {
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        padding: "18px 22px",
    },
    statCardHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "12px",
    },
    statCardLabel: {
        color: CRIMSON,
        fontWeight: 700,
        fontSize: "12px",
        letterSpacing: "0.4px",
        textTransform: "uppercase",
    },
    statCardBottom: {
        display: "flex",
        alignItems: "baseline",
        gap: "10px",
    },
    statValue: {
        fontSize: "28px",
        fontWeight: 700,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
    },
    statNote: {
        display: "flex",
        alignItems: "center",
        gap: "2px",
        fontSize: "12px",
        fontWeight: 600,
    },

    /* ---------- Main grid ---------- */
    mainGrid: {
        display: "grid",
        gridTemplateColumns: "2fr 1fr",
        gap: "24px",
        marginTop: "24px",
        alignItems: "start",
    },
    leftCol: {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    },
    panel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
    },
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${BORDER}`,
        padding: "16px 24px",
    },
    panelTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },
    viewAllBtn: {
        fontSize: "13px",
        fontWeight: 700,
        color: CRIMSON,
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        fontFamily,
    },

    /* ---------- Tables ---------- */
    table: {
        width: "100%",
        borderCollapse: "collapse",
        textAlign: "left",
    },
    thRow: {
        backgroundColor: CRIMSON,
    },
    th: {
        padding: "12px 24px",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: "#ffffff",
    },
    td: {
        padding: "16px 24px",
        borderBottom: "1px solid #f1efe9",
        color: "#374151",
        fontSize: "14px",
        verticalAlign: "top",
    },
    rfqId: {
        margin: 0,
        fontWeight: 700,
        color: INK,
        fontSize: "14px",
    },
    rfqTitle: {
        margin: "3px 0 0",
        fontSize: "13px",
        color: MUTED,
    },
    badge: {
        display: "inline-block",
        borderRadius: "10px",
        padding: "4px 12px",
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
    },

    /* ---------- Activity panel ---------- */
    activityPanel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
    },
    activityList: {
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        position: "relative",
    },
    activityLine: {
        position: "absolute",
        left: "15px",
        top: "8px",
        bottom: "8px",
        width: "1px",
        backgroundColor: BORDER,
    },
    activityItem: {
        display: "flex",
        gap: "16px",
        position: "relative",
    },
    activityIconWrap: {
        width: "32px",
        height: "32px",
        borderRadius: "50%",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        position: "relative",
        zIndex: 1,
    },
    activityTitle: {
        margin: 0,
        fontWeight: 700,
        fontSize: "14px",
        color: INK,
    },
    activityDesc: {
        margin: "4px 0 0",
        fontSize: "13.5px",
        color: MUTED,
        lineHeight: 1.5,
    },
    activityTime: {
        margin: "6px 0 0",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
    },
    auditBtn: {
        marginTop: "24px",
        width: "100%",
        boxSizing: "border-box",
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON_DARK,
        padding: "11px 0",
        fontSize: "13.5px",
        fontWeight: 700,
        color: "#ffffff",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontFamily,
        boxShadow: "0 2px 6px rgba(122,22,32,0.2)",
    },
};

const StatusBadge = ({ status }) => {
    const s = statusStyles[status] || { bg: "#f0f0f0", color: MUTED };
    return (
        <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
            {status}
        </span>
    );
};

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const formatAmount = (amount) => {
    if (amount === null || amount === undefined || amount === "") {
        return "—";
    }

    return Number(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const formatActivityTime = (date) => {
    if (!date) return "—";

    const activityDate = new Date(date);
    const now = new Date();

    const diffMs = now - activityDate;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return "JUST NOW";
    if (diffHours < 24) return `${diffHours} HOUR${diffHours === 1 ? "" : "S"} AGO`;
    if (diffDays === 1) return "YESTERDAY";
    if (diffDays < 7) return `${diffDays} DAYS AGO`;

    return activityDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).toUpperCase();
};

const Dashboard = () => {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await supplierDashboard();

                if (!response.success) {
                    throw new Error(
                        response.message || "Failed to load dashboard."
                    );
                }
                setDashboard(response.data);
                console.log(response.data);
            } catch (err) {
                console.error("Failed to load supplier dashboard:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Failed to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);
    if (loading) {
        return (
            <SupplierLayout>
                <div style={styles.page}>
                    <PageHeader
                        title="Dashboard"
                        subtitle="Here's a summary of your active procurement activities for today."
                    />

                    <div
                        style={{
                            padding: "60px 20px",
                            textAlign: "center",
                            color: MUTED,
                        }}
                    >
                        Loading dashboard...
                    </div>
                </div>
            </SupplierLayout>
        );
    }

    if (error) {
        return (
            <SupplierLayout>
                <div style={styles.page}>
                    <PageHeader
                        title="Dashboard"
                        subtitle="Here's a summary of your active procurement activities for today."
                    />

                    <div
                        style={{
                            marginTop: "28px",
                            padding: "24px",
                            border: `1px solid ${BORDER}`,
                            borderRadius: "14px",
                            backgroundColor: "#ffffff",
                            color: "#991b1b",
                        }}
                    >
                        {error}
                    </div>
                </div>
            </SupplierLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const summary = dashboard.summary || {};

    const recentRFQs = dashboard.recent_rfqs || [];
    const recentQuotations = dashboard.recent_quotations || [];
    const recentActivity = dashboard.recent_activity || [];

    const summaryCards = [
        {
            label: "OPEN RFQS",
            value: summary.open_rfqs ?? 0,
            icon: FileText,
            note: "Currently open",
        },
        {
            label: "CLOSING SOON",
            value: summary.closing_soon ?? 0,
            icon: Clock,
            note: "Action needed",
        },
        {
            label: "AWARDED RFQS",
            value: summary.awarded_rfqs ?? 0,
            icon: CheckCircle2,
            note: "Awarded to you",
        },
        {
            label: "PURCHASE ORDERS",
            value: summary.purchase_orders ?? 0,
            icon: FolderOpen,
            note: "Your purchase orders",
        },
    ];

    return (
        <SupplierLayout>
            <div style={styles.page}>

                <PageHeader
                    title="Dashboard"
                    subtitle="Here's a summary of your active procurement activities for today."
                />

                {/* =====================================================
                    SUMMARY CARDS
                ===================================================== */}

                <div style={styles.cardGrid}>

                    {summaryCards.map(
                        ({
                            label,
                            value,
                            icon: Icon,
                            note,
                        }) => (
                            <div
                                key={label}
                                style={styles.statCard}
                            >
                                <div style={styles.statCardHeader}>

                                    <Icon
                                        size={18}
                                        color={CRIMSON}
                                        strokeWidth={2}
                                    />

                                    <span
                                        style={styles.statCardLabel}
                                    >
                                        {label}
                                    </span>

                                </div>

                                <div
                                    style={styles.statCardBottom}
                                >
                                    <p
                                        style={styles.statValue}
                                    >
                                        {value}
                                    </p>

                                    <span
                                        style={{
                                            ...styles.statNote,
                                            color: MUTED,
                                        }}
                                    >
                                        {note}
                                    </span>
                                </div>
                            </div>
                        )
                    )}

                </div>

                {/* =====================================================
                    MAIN CONTENT
                ===================================================== */}

                <div style={styles.mainGrid}>

                    <div style={styles.leftCol}>

                        {/* =================================================
                            RECENT RFQs
                        ================================================= */}

                        <div style={styles.panel}>

                            <div style={styles.panelHeader}>

                                <h2 style={styles.panelTitle}>
                                    Recent RFQs
                                </h2>

                                <button
                                    style={styles.viewAllBtn}
                                    onClick={() =>
                                        navigate("/supplier/rfqs")
                                    }
                                >
                                    View All
                                </button>

                            </div>

                            <div
                                style={{
                                    overflowX: "auto",
                                }}
                            >
                                <table style={styles.table}>

                                    <thead>

                                        <tr style={styles.thRow}>

                                            <th style={styles.th}>
                                                RFQ DETAILS
                                            </th>

                                            <th style={styles.th}>
                                                STATUS
                                            </th>

                                            <th style={styles.th}>
                                                CLOSING DATE
                                            </th>

                                            <th style={styles.th}>
                                                QUOTATION
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {recentRFQs.length === 0 ? (

                                            <tr>

                                                <td
                                                    colSpan="4"
                                                    style={{
                                                        ...styles.td,
                                                        textAlign: "center",
                                                        color: MUTED,
                                                        padding: "32px 24px",
                                                    }}
                                                >
                                                    No RFQs available.
                                                </td>

                                            </tr>

                                        ) : (

                                            recentRFQs.map((rfq) => {

                                                const displayStatus =
                                                    rfq.status === "PUBLISHED"
                                                        ? (
                                                            rfq.has_submitted
                                                                ? "SUBMITTED"
                                                                : "OPEN"
                                                        )
                                                        : rfq.status;

                                                return (
                                                    <tr key={rfq.id}>

                                                        <td
                                                            style={
                                                                styles.td
                                                            }
                                                        >

                                                            <p
                                                                style={
                                                                    styles.rfqId
                                                                }
                                                            >
                                                                {
                                                                    rfq.rfq_number
                                                                }
                                                            </p>

                                                            <p
                                                                style={
                                                                    styles.rfqTitle
                                                                }
                                                            >
                                                                {
                                                                    rfq.title
                                                                }
                                                            </p>

                                                        </td>

                                                        <td
                                                            style={
                                                                styles.td
                                                            }
                                                        >
                                                            <StatusBadge
                                                                status={
                                                                    displayStatus
                                                                }
                                                            />
                                                        </td>

                                                        <td
                                                            style={
                                                                styles.td
                                                            }
                                                        >
                                                            {
                                                                formatDate(
                                                                    rfq.closing_date
                                                                )
                                                            }
                                                        </td>

                                                        <td
                                                            style={
                                                                styles.td
                                                            }
                                                        >
                                                            {rfq.has_submitted
                                                                ? "Submitted"
                                                                : "Not Submitted"}
                                                        </td>

                                                    </tr>
                                                );
                                            })

                                        )}

                                    </tbody>

                                </table>
                            </div>

                        </div>

                        {/* =================================================
                            RECENT QUOTATIONS
                        ================================================= */}

                        <div style={styles.panel}>

                            <div style={styles.panelHeader}>

                                <h2 style={styles.panelTitle}>
                                    Recent Quotations
                                </h2>

                                <button
                                    style={styles.viewAllBtn}
                                    onClick={() =>
                                        navigate("/supplier/quotations")
                                    }
                                >
                                    View All
                                </button>

                            </div>

                            <div
                                style={{
                                    overflowX: "auto",
                                }}
                            >

                                <table style={styles.table}>

                                    <thead>

                                        <tr style={styles.thRow}>

                                            <th style={styles.th}>
                                                QUOTATION
                                            </th>

                                            <th style={styles.th}>
                                                RFQ REFERENCE
                                            </th>

                                            <th style={styles.th}>
                                                AMOUNT
                                            </th>

                                            <th style={styles.th}>
                                                STATUS
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {recentQuotations.length === 0 ? (

                                            <tr>

                                                <td
                                                    colSpan="4"
                                                    style={{
                                                        ...styles.td,
                                                        textAlign: "center",
                                                        color: MUTED,
                                                        padding: "32px 24px",
                                                    }}
                                                >
                                                    No quotations available.
                                                </td>

                                            </tr>

                                        ) : (

                                            recentQuotations.map((q) => (

                                                <tr key={q.id}>

                                                    <td
                                                        style={{
                                                            ...styles.td,
                                                            fontWeight: 700,
                                                            color: INK,
                                                        }}
                                                    >
                                                        {q.quotation_number}
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        {q.rfq_number}
                                                    </td>

                                                    <td
                                                        style={{
                                                            ...styles.td,
                                                            fontWeight: 700,
                                                            color: INK,
                                                        }}
                                                    >
                                                        {formatAmount(
                                                            q.total_amount
                                                        )}
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        <StatusBadge
                                                            status={
                                                                q.status
                                                            }
                                                        />
                                                    </td>

                                                </tr>

                                            ))

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                    {/* =====================================================
                        RECENT ACTIVITY
                    ===================================================== */}

                    <div style={styles.activityPanel}>

                        <h2
                            style={{
                                ...styles.panelTitle,
                                marginBottom: "20px",
                            }}
                        >
                            Recent Activity
                        </h2>

                        <ul style={styles.activityList}>

                            <div style={styles.activityLine} />

                            {recentActivity.length === 0 ? (

                                <li
                                    style={{
                                        ...styles.activityItem,
                                        color: MUTED,
                                    }}
                                >
                                    No recent activity.
                                </li>

                            ) : (

                                recentActivity.map(
                                    (item) => {

                                        let Icon = Info;

                                        if (
                                            item.notification_type?.includes(
                                                "RFQ"
                                            )
                                        ) {
                                            Icon = FileText;
                                        } else if (
                                            item.notification_type?.includes(
                                                "QUOTATION"
                                            )
                                        ) {
                                            Icon = CheckCircle;
                                        } else if (
                                            item.notification_type?.includes(
                                                "PO"
                                            )
                                        ) {
                                            Icon = ClipboardList;
                                        } else if (
                                            item.notification_type?.includes(
                                                "DOCUMENT"
                                            )
                                        ) {
                                            Icon = FolderOpen;
                                        }

                                        return (
                                            <li
                                                key={item.id}
                                                style={
                                                    styles.activityItem
                                                }
                                            >

                                                <div
                                                    style={
                                                        styles.activityIconWrap
                                                    }
                                                >

                                                    <Icon
                                                        size={16}
                                                        color="#ffffff"
                                                        strokeWidth={2}
                                                    />

                                                </div>

                                                <div>

                                                    <p
                                                        style={
                                                            styles.activityTitle
                                                        }
                                                    >
                                                        {item.title}
                                                    </p>

                                                    <p
                                                        style={
                                                            styles.activityDesc
                                                        }
                                                    >
                                                        {item.message}
                                                    </p>

                                                    <p
                                                        style={
                                                            styles.activityTime
                                                        }
                                                    >
                                                        {formatActivityTime(
                                                            item.created_at
                                                        )}
                                                    </p>

                                                </div>

                                            </li>
                                        );
                                    }
                                )

                            )}

                        </ul>

                        <button
                            style={styles.auditBtn}
                            onClick={() =>
                                navigate("/supplier/notifications")
                            }
                        >
                            <ClipboardList size={14} />
                            View All
                        </button>

                    </div>

                </div>

            </div>
        </SupplierLayout>
    );
};

export default Dashboard;
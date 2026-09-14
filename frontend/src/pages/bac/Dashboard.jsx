import { useEffect, useState } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

import {
    Clock,
    CheckCircle2,
    RotateCcw,
    ClipboardCheck,
    ClipboardList,
} from "lucide-react";

import BACMemberLayout from "../../layouts/BACLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { getBACDashboard } from "../../services/dashboardService";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Tooltip,
    Legend
);

/* ============================================================
   THEME TOKENS
   Matches Department Dashboard / Purchase Request List palette
   so every module reads as one product.
============================================================ */
const CRIMSON = "#8B0000";
const CRIMSON_DARK = "#6e0000";
const MAROON_BRICK = "#A52A2A";
const MAROON_FIREBRICK = "#B22222";
const MAROON_ROSE = "#C97B7F";
const MAROON_DEEP = "#4A0404";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ============================================================
   RESPONSIVE STYLES (container queries, same pattern as Dept Dashboard)
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .bac-container {
            container-type: inline-size;
            container-name: bac;
        }

        @container bac (max-width: 1100px) {
            .bac-card-grid {
                grid-template-columns: repeat(3, 1fr) !important;
            }
        }

        @container bac (max-width: 900px) {
            .bac-page {
                padding: 0 4px;
            }
            .bac-card-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 12px !important;
            }
            .bac-stat-card {
                padding: 14px 16px !important;
            }
            .bac-stat-value {
                font-size: 22px !important;
            }
            .bac-chart-grid {
                grid-template-columns: 1fr !important;
            }
            .bac-status-grid {
                grid-template-columns: 1fr !important;
            }
            .bac-panel-header {
                padding: 14px 16px !important;
            }
            .bac-panel-title {
                font-size: 15px !important;
            }
        }

        @container bac (max-width: 480px) {
            .bac-card-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 10px !important;
            }
            .bac-stat-card {
                padding: 12px !important;
                border-radius: 10px !important;
            }
            .bac-stat-value {
                font-size: 19px !important;
            }
        }
    `}</style>
);

/* ---------- Badge colors (matches Purchase Request List / Dept Dashboard badge system) ---------- */
const badgeColors = {
    secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    info: { bg: "#DBEAFE", color: "#1d4ed8" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const getStatusVariant = (status) => {
    const key = (status || "").toUpperCase();
    if (key.includes("RECOMMEND") || key.includes("APPROVE") || key.includes("COMPLETE")) return "success";
    if (key.includes("RETURN")) return "info";
    if (key.includes("REJECT") || key.includes("DELETE")) return "danger";
    if (key.includes("CREATE") || key.includes("SUBMIT") || key.includes("PENDING")) return "warning";
    return "secondary";
};

const StatusBadge = ({ status, label }) => {
    const { bg, color } = badgeColors[getStatusVariant(status)];
    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: bg,
                color: color,
                fontWeight: 600,
                fontSize: "0.75rem",
                letterSpacing: "0.3px",
                fontFamily,
            }}
        >
            {label}
        </span>
    );
};

const styles = {
    page: { fontFamily },

    sectionTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: CRIMSON,
        margin: "28px 0 14px",
        fontFamily,
    },

    /* ---------- KPI cards (matches Dept Dashboard stat cards) ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "8px",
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
        fontSize: "11.5px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
        textTransform: "uppercase",
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
    },
    statValue: {
        fontSize: "28px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        fontSize: "12px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },

    /* ---------- Chart panels ---------- */
    chartGrid: {
        display: "grid",
        gridTemplateColumns: "2fr 3fr",
        gap: "20px",
        marginTop: "8px",
        marginBottom: "20px",
    },
    panel: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
    },
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 20px",
        backgroundColor: "#ffffff",
        borderRadius: "12px 12px 0 0",
        borderBottom: `1px solid ${BORDER}`,
    },
    panelTitle: {
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
        fontFamily,
        fontSize: "15px",
    },
    chartBody: {
        padding: "20px",
        height: "300px",
    },

    /* ---------- Status details ---------- */
    statusGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
    },
    statusRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "13px 20px",
        borderBottom: "1px solid #f1efe9",
        fontSize: "13.5px",
        color: "#374151",
        fontFamily,
    },
    statusRowLabel: { fontWeight: 600 },
    statusRowValue: { fontWeight: 700, color: INK },

    rowSubtext: {
        fontSize: "12px",
        color: "#6B6B6B",
        fontWeight: 500,
        marginTop: "2px",
        fontFamily,
    },

    stateWrap: {
        padding: "60px 20px",
        textAlign: "center",
        color: MUTED,
        fontFamily,
    },
    errorPanel: {
        marginTop: "20px",
        padding: "24px",
        border: `1px solid ${BORDER}`,
        borderRadius: "12px",
        backgroundColor: "#ffffff",
        color: "#991b1b",
        fontFamily,
    },
    retryBtn: {
        marginTop: "14px",
        border: "none",
        borderRadius: "6px",
        backgroundColor: CRIMSON_DARK,
        padding: "10px 18px",
        fontSize: "13.5px",
        fontWeight: 700,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
    },
};

const PAGE_SIZE = 10;

/* ---------- Reusable pagination footer (matches Dept Dashboard's exactly) ---------- */
const TableFooter = ({ totalCount, page, setPage, itemLabel }) => {
    const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
    const safePage = Math.min(page, pageCount);
    const start = totalCount === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const end = Math.min(safePage * PAGE_SIZE, totalCount);

    return (
        <div className="d-flex justify-content-between align-items-center px-3 py-3">
            <span className="small text-muted" style={{ fontFamily }}>
                Showing {start}-{end} of {totalCount} {itemLabel}
            </span>
            <nav>
                <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                        <button className="page-link" onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>
                            ‹
                        </button>
                    </li>
                    {Array.from({ length: pageCount }, (_, index) => (
                        <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                            <button
                                className="page-link"
                                style={safePage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON } : {}}
                                onClick={() => setPage(index + 1)}
                            >
                                {index + 1}
                            </button>
                        </li>
                    ))}
                    <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                        <button className="page-link" onClick={() => setPage((prev) => Math.min(prev + 1, pageCount))}>
                            ›
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    );
};

const Dashboard = () => {

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activityPage, setActivityPage] = useState(1);
    const [evalPage, setEvalPage] = useState(1);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getBACDashboard();

            setDashboard(response.data.data);

        } catch (err) {
            console.error("Failed to load BAC member dashboard:", err);

            setError(
                err?.response?.data?.message ||
                "Failed to load BAC member dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    useEffect(() => {
        setActivityPage(1);
        setEvalPage(1);
    }, [dashboard]);

    const formatStatus = (status) => {
        if (!status) return "Unknown";

        return status
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    if (loading && !dashboard) {
        return (
            <BACMemberLayout>
                <ResponsiveStyles />
                <div className="bac-container">
                    <div className="bac-page" style={styles.page}>
                        <PageHeader
                            title="BAC Member Dashboard"
                            subtitle="Loading dashboard..."
                        />
                        <div style={styles.stateWrap}>
                            <div className="spinner-border" style={{ color: CRIMSON }} />
                        </div>
                    </div>
                </div>
            </BACMemberLayout>
        );
    }

    if (error && !dashboard) {
        return (
            <BACMemberLayout>
                <ResponsiveStyles />
                <div className="bac-container">
                    <div className="bac-page" style={styles.page}>
                        <PageHeader
                            title="BAC Member Dashboard"
                            subtitle="BAC overview"
                        />
                        <div style={styles.errorPanel}>
                            <p style={{ margin: 0 }}>{error}</p>
                            <button style={styles.retryBtn} onClick={loadDashboard}>
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </BACMemberLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary,
        purchase_requests,
        quotations,
        evaluation_queue,
        recent_activity,
        charts,
    } = dashboard;

    // ============================================================
    // PURCHASE REQUEST CHART (same chart, on-theme color)
    // ============================================================
    const purchaseRequestStatusChartData = {
        labels: (charts.purchase_request_status || []).map((item) => formatStatus(item.status)),
        datasets: [
            {
                label: "Purchase Requests",
                data: (charts.purchase_request_status || []).map((item) => item.count),
                backgroundColor: CRIMSON,
                borderRadius: 6,
                maxBarThickness: 42,
            },
        ],
    };

    // ============================================================
    // QUOTATION CHART (same chart, on-theme color)
    // ============================================================
    const quotationStatusChartData = {
        labels: (charts.quotation_status || []).map((item) => formatStatus(item.status)),
        datasets: [
            {
                label: "Quotations",
                data: (charts.quotation_status || []).map((item) => item.count),
                backgroundColor: MAROON_BRICK,
                borderRadius: 6,
                maxBarThickness: 42,
            },
        ],
    };

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: {
                    color: MUTED,
                    font: { family: fontFamily, size: 11.5 },
                    maxRotation: 0,
                    minRotation: 0,
                    autoSkip: false,
                },
            },
            y: {
                beginAtZero: true,
                ticks: {
                    precision: 0,
                    color: MUTED,
                    font: { family: fontFamily, size: 11.5 },
                },
                grid: { color: "#f1efe9" },
            },
        },
    };

    const summaryCards = [
        {
            label: "PENDING PR REVIEWS",
            value: summary.pending_pr_reviews,
            note: "Awaiting your review",
            icon: Clock,
        },
        {
            label: "RECOMMENDED PRS",
            value: summary.recommended_prs,
            note: "Endorsed by BAC",
            icon: CheckCircle2,
        },
        {
            label: "RETURNED PRS",
            value: summary.returned_prs,
            note: "Sent back for revision",
            icon: RotateCcw,
        },
        {
            label: "PENDING EVALUATIONS",
            value: summary.pending_quotation_evaluations,
            note: "Quotations to evaluate",
            icon: ClipboardList,
        },
        {
            label: "COMPLETED EVALUATIONS",
            value: summary.completed_quotation_evaluations,
            note: "Evaluations finished",
            icon: ClipboardCheck,
        },
    ];

    // ============================================================
    // PAGINATION SLICES
    // ============================================================
    const activityList = recent_activity || [];
    const activityPageCount = Math.max(1, Math.ceil(activityList.length / PAGE_SIZE));
    const safeActivityPage = Math.min(activityPage, activityPageCount);
    const visibleActivity = activityList.slice(
        (safeActivityPage - 1) * PAGE_SIZE,
        safeActivityPage * PAGE_SIZE
    );

    const evalList = evaluation_queue || [];
    const evalPageCount = Math.max(1, Math.ceil(evalList.length / PAGE_SIZE));
    const safeEvalPage = Math.min(evalPage, evalPageCount);
    const visibleEvalQueue = evalList.slice(
        (safeEvalPage - 1) * PAGE_SIZE,
        safeEvalPage * PAGE_SIZE
    );

    return (
        <BACMemberLayout>
            <ResponsiveStyles />
            <div className="bac-container">
                <div className="bac-page" style={styles.page}>

                    <PageHeader
                        title="BAC Member Dashboard"
                        subtitle="Here's a summary of your BAC review activity for today."
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            KPI CARDS
                        ===================================================== */}

                        <div className="bac-card-grid" style={styles.cardGrid}>
                            {summaryCards.map(({ label, value, note, icon: Icon }) => (
                                <div key={label} className="bac-stat-card" style={styles.statCard}>
                                    <div style={styles.statHeader}>
                                        <Icon size={16} color={CRIMSON} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="bac-stat-value" style={styles.statValue}>
                                            {value ?? 0}
                                        </p>
                                        <p style={styles.statSubtext}>{note}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            CHARTS — Purchase Request Status / Quotation Status
                        ===================================================== */}

                        <h2 style={styles.sectionTitle}>Overview</h2>

                        <div className="bac-chart-grid" style={styles.chartGrid}>
                            <div style={styles.panel}>
                                <div className="bac-panel-header" style={styles.panelHeader}>
                                    <h2 className="bac-panel-title" style={styles.panelTitle}>
                                        Purchase Request Status
                                    </h2>
                                </div>
                                <div style={styles.chartBody}>
                                    <Bar data={purchaseRequestStatusChartData} options={commonOptions} />
                                </div>
                            </div>

                            <div style={styles.panel}>
                                <div className="bac-panel-header" style={styles.panelHeader}>
                                    <h2 className="bac-panel-title" style={styles.panelTitle}>
                                        Quotation Status
                                    </h2>
                                </div>
                                <div style={styles.chartBody}>
                                    <Bar data={quotationStatusChartData} options={commonOptions} />
                                </div>
                            </div>
                        </div>

                        {/* =====================================================
                            STATUS DETAILS
                        ===================================================== */}

                        <h2 style={styles.sectionTitle}>Status Details</h2>

                        <div className="bac-status-grid" style={styles.statusGrid}>
                            <div style={styles.panel}>
                                <div className="bac-panel-header" style={styles.panelHeader}>
                                    <h2 className="bac-panel-title" style={styles.panelTitle}>
                                        Purchase Requests
                                    </h2>
                                </div>

                                {Object.entries(purchase_requests || {}).length === 0 ? (
                                    <div style={{ textAlign: "center", color: MUTED, padding: "24px", fontFamily }}>
                                        No data available.
                                    </div>
                                ) : (
                                    Object.entries(purchase_requests || {}).map(([status, count]) => (
                                        <div key={status} style={styles.statusRow}>
                                            <span style={styles.statusRowLabel}>{formatStatus(status)}</span>
                                            <span style={styles.statusRowValue}>{count}</span>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div style={styles.panel}>
                                <div className="bac-panel-header" style={styles.panelHeader}>
                                    <h2 className="bac-panel-title" style={styles.panelTitle}>
                                        Quotations
                                    </h2>
                                </div>

                                {Object.entries(quotations || {}).length === 0 ? (
                                    <div style={{ textAlign: "center", color: MUTED, padding: "24px", fontFamily }}>
                                        No data available.
                                    </div>
                                ) : (
                                    Object.entries(quotations || {}).map(([status, count]) => (
                                        <div key={status} style={styles.statusRow}>
                                            <span style={styles.statusRowLabel}>{formatStatus(status)}</span>
                                            <span style={styles.statusRowValue}>{count}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* =====================================================
                            RECENT BAC ACTIVITY
                            Column order: Date, Module, Description, User, Status
                        ===================================================== */}

                        <div className="border rounded" style={{ marginTop: "28px", marginBottom: "20px", borderColor: `${BORDER} !important` }}>

                            <div className="bac-panel-header" style={styles.panelHeader}>
                                <h2 className="bac-panel-title" style={styles.panelTitle}>
                                    Recent BAC Activity
                                </h2>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Date
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Module
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white"
                                                style={{ backgroundColor: CRIMSON, fontFamily }}
                                            >
                                                Description
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                User
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visibleActivity.length > 0 ? (
                                            visibleActivity.map((activity) => (
                                                <tr key={activity.id}>
                                                    <td className="ps-3" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        <strong style={{ color: "#2B2B2B" }}>
                                                            {formatDate(activity.created_at)}
                                                        </strong>
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily, color: INK }}>
                                                        {activity.module}
                                                    </td>

                                                    <td style={{ fontFamily, color: "#374151" }}>
                                                        {activity.description}
                                                    </td>

                                                    <td style={{ fontFamily, color: "#374151" }}>
                                                        {activity.user || "Unknown"}
                                                    </td>

                                                    <td className="text-center">
                                                        <StatusBadge status={activity.action} label={activity.action} />
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No recent BAC activity.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <TableFooter
                                totalCount={activityList.length}
                                page={safeActivityPage}
                                setPage={setActivityPage}
                                itemLabel="activity entries"
                            />
                        </div>

                        {/* =====================================================
                            EVALUATION QUEUE
                        ===================================================== */}

                        <div className="border rounded" style={{ marginTop: "28px" }}>

                            <div className="bac-panel-header" style={styles.panelHeader}>
                                <h2 className="bac-panel-title" style={styles.panelTitle}>
                                    Evaluation Queue
                                </h2>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Quotation
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                RFQ
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white"
                                                style={{ backgroundColor: CRIMSON, fontFamily }}
                                            >
                                                Supplier
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Total Amount
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Status
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Submitted
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visibleEvalQueue.length > 0 ? (
                                            visibleEvalQueue.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="ps-3" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        <strong style={{ color: "#2B2B2B" }}>
                                                            {item.quotation_number}
                                                        </strong>
                                                    </td>

                                                    <td style={{ fontFamily }}>{item.rfq_number}</td>

                                                    <td style={{ fontFamily }}>{item.supplier || "Unknown"}</td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {Number(item.total_amount).toLocaleString("en-PH", {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}
                                                    </td>

                                                    <td className="text-center">
                                                        <StatusBadge status={item.status} label={formatStatus(item.status)} />
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatDate(item.submitted_at)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No quotations currently require evaluation.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <TableFooter
                                totalCount={evalList.length}
                                page={safeEvalPage}
                                setPage={setEvalPage}
                                itemLabel="quotations"
                            />
                        </div>

                    </div>
                </div>
            </div>
        </BACMemberLayout>
    );
};

export default Dashboard;
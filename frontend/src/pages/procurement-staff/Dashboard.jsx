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
import { Bar, Doughnut } from "react-chartjs-2";
import {
    ClipboardList,
    FileClock,
    SendHorizontal,
    ReceiptText,
    Package,
} from "lucide-react";

import ProcurementStaffLayout from "../../layouts/ProcurementStaffLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { getStaffDashboard } from "../../services/dashboardService";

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
   Matches the Procurement Head Dashboard's palette/sizing so
   every dashboard reads as one product.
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

/* All-maroon chart palette so charts stay on-theme (no blue/orange/green). */
const CHART_PALETTE = [
    CRIMSON,
    MAROON_BRICK,
    MAROON_FIREBRICK,
    MAROON_ROSE,
    CRIMSON_DARK,
    MAROON_DEEP,
];

/* ============================================================
   RESPONSIVE STYLES
   Container queries so the layout reacts to the rendered width
   of the dashboard content area, consistent with the Procurement
   Head Dashboard's approach.
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .psd-container {
            container-type: inline-size;
            container-name: psd;
        }

        @container psd (max-width: 900px) {
            .psd-page {
                padding: 0 4px;
            }
            .psd-card-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 12px !important;
            }
            .psd-stat-card {
                padding: 14px 16px !important;
            }
            .psd-stat-value {
                font-size: 22px !important;
            }
            .psd-chart-grid {
                grid-template-columns: 1fr !important;
            }
            .psd-panel-header {
                padding: 14px 16px !important;
            }
            .psd-panel-title {
                font-size: 15px !important;
            }
            .psd-details-grid {
                grid-template-columns: 1fr !important;
            }
        }

        @container psd (max-width: 480px) {
            .psd-card-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 10px !important;
            }
            .psd-stat-card {
                padding: 12px !important;
                border-radius: 10px !important;
            }
            .psd-stat-value {
                font-size: 19px !important;
            }
        }
    `}</style>
);

/* ---------- Badge colors (matches Procurement Head Dashboard's badge system) ---------- */
const badgeColors = {
    secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    info: { bg: "#DBEAFE", color: "#1d4ed8" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const getStatusVariant = (status) => {
    switch (status) {
        case "DRAFT":
            return "secondary";
        case "PENDING":
        case "PENDING_REVIEW":
            return "warning";
        case "APPROVED":
        case "COMPLETED":
        case "AWARDED":
            return "success";
        case "REJECTED":
        case "CANCELLED":
            return "danger";
        case "SUBMITTED":
            return "info";
        default:
            return "dark";
    }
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
            }}
        >
            {label}
        </span>
    );
};

const styles = {
    page: { fontFamily },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "20px",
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
        textTransform: "uppercase",
        whiteSpace: "nowrap",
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
        fontSize: "12.5px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },

    /* ---------- Chart panels ---------- */
    chartGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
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
    panelBody: {
        padding: "20px",
        height: "300px",
    },
    emptyState: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        color: MUTED,
        fontSize: "13.5px",
        fontFamily,
    },

    /* ---------- Full-width chart panel (department activity) ---------- */
    wideChartPanel: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        marginBottom: "20px",
    },
    wideChartBody: {
        padding: "20px",
        height: "360px",
    },

    /* ---------- Status detail panels ---------- */
    detailsGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
        marginBottom: "20px",
    },
    detailRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 20px",
        borderBottom: `1px solid ${BORDER}`,
    },
    detailCount: {
        fontWeight: 700,
        color: INK,
        fontFamily,
        fontSize: "14px",
    },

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

const RECENT_PAGE_SIZE = 10;

const Dashboard = () => {

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activityPage, setActivityPage] = useState(1);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getStaffDashboard();

            setDashboard(response.data.data);

        } catch (err) {
            console.error(
                "Failed to load procurement staff dashboard:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load procurement staff dashboard."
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
    }, [dashboard]);

    const formatStatus = (status) => {

        if (!status) {
            return "Unknown";
        }

        return status
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) =>
                char.toUpperCase()
            );
    };

    const formatDate = (date) => {

        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString(
            "en-PH",
            {
                year: "numeric",
                month: "short",
                day: "numeric",
            }
        );
    };

    if (loading && !dashboard) {

        return (
            <ProcurementStaffLayout>
                <ResponsiveStyles />
                <div className="psd-container">
                    <div className="psd-page" style={styles.page}>
                        <PageHeader
                            title="Procurement Staff Dashboard"
                            subtitle="Loading dashboard..."
                        />

                        <div style={styles.stateWrap}>
                            <div className="spinner-border" style={{ color: CRIMSON }} />
                        </div>
                    </div>
                </div>
            </ProcurementStaffLayout>
        );
    }

    if (error && !dashboard) {

        return (
            <ProcurementStaffLayout>
                <ResponsiveStyles />
                <div className="psd-container">
                    <div className="psd-page" style={styles.page}>
                        <PageHeader
                            title="Procurement Staff Dashboard"
                            subtitle="Procurement overview"
                        />

                        <div style={styles.errorPanel}>
                            <p style={{ margin: 0 }}>{error}</p>

                            <button
                                style={styles.retryBtn}
                                onClick={loadDashboard}
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </ProcurementStaffLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary,
        ppmp,
        purchase_requests,
        rfqs,
        quotations,
        purchase_orders,
        recent_activity,
        charts,
    } = dashboard;

    const buildDoughnutData = (rows, label) => ({
        labels: (rows || []).map((item) => formatStatus(item.status)),
        datasets: [
            {
                label,
                data: (rows || []).map((item) => item.count),
                backgroundColor: CHART_PALETTE,
                borderWidth: 2,
                borderColor: "#ffffff",
            },
        ],
    });

    const ppmpStatusChartData = buildDoughnutData(charts.ppmp_status, "PPMPs");
    const purchaseRequestStatusChartData = buildDoughnutData(charts.purchase_request_status, "Purchase Requests");
    const rfqStatusChartData = buildDoughnutData(charts.rfq_status, "RFQs");
    const quotationStatusChartData = buildDoughnutData(charts.quotation_status, "Quotations");
    const purchaseOrderStatusChartData = buildDoughnutData(charts.purchase_order_status, "Purchase Orders");

    const departmentActivity = charts.department_activity || [];

    const departmentActivityChartData = {
        labels: departmentActivity.map((item) => item.department),
        datasets: [
            {
                label: "PPMPs",
                data: departmentActivity.map((item) => item.ppmp_count),
                backgroundColor: CRIMSON,
                borderRadius: 4,
                maxBarThickness: 36,
            },
            {
                label: "Purchase Requests",
                data: departmentActivity.map((item) => item.purchase_request_count),
                backgroundColor: MAROON_ROSE,
                borderRadius: 4,
                maxBarThickness: 36,
            },
        ],
    };

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: true,
                position: "bottom",
                labels: {
                    font: { family: fontFamily, size: 12 },
                    color: "#374151",
                    boxWidth: 12,
                    padding: 14,
                },
            },
        },
    };

    const barOptions = {
        ...commonOptions,
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { family: fontFamily, size: 12 }, color: "#374151" },
            },
            y: {
                beginAtZero: true,
                grid: { color: BORDER },
                ticks: { font: { family: fontFamily, size: 12 }, color: "#374151" },
            },
        },
    };

    const summaryCards = [
        {
            label: "PPMPs FOR REVIEW",
            value: summary.ppmp_for_review,
            subtext: "Awaiting your review",
            icon: ClipboardList,
        },
        {
            label: "PRS FOR REVIEW",
            value: summary.purchase_requests_for_review,
            subtext: "Awaiting your review",
            icon: FileClock,
        },
        {
            label: "ACTIVE RFQs",
            value: summary.active_rfqs,
            subtext: "Currently open",
            icon: SendHorizontal,
        },
        {
            label: "PENDING QUOTATIONS",
            value: summary.pending_quotations,
            subtext: "From suppliers",
            icon: ReceiptText,
        },
        {
            label: "PURCHASE ORDERS",
            value: summary.purchase_orders,
            subtext: "All records",
            icon: Package,
        },
    ];

    /*
        Ordered so the grid (2 columns) lays out as:
          Row 1: Purchase Request Status | RFQ Status
          Row 2: Quotation Status        | PPMP Status
          Row 3: Purchase Order Status   (last odd one out)
    */
    const chartPanels = [
        { title: "Purchase Request Status", data: purchaseRequestStatusChartData, rows: charts.purchase_request_status },
        { title: "RFQ Status", data: rfqStatusChartData, rows: charts.rfq_status },
        { title: "Quotation Status", data: quotationStatusChartData, rows: charts.quotation_status },
        { title: "PPMP Status", data: ppmpStatusChartData, rows: charts.ppmp_status },
        { title: "Purchase Order Status", data: purchaseOrderStatusChartData, rows: charts.purchase_order_status },
    ];

    const detailPanels = [
        { title: "PPMP", data: ppmp },
        { title: "Purchase Requests", data: purchase_requests },
        { title: "RFQs", data: rfqs },
        { title: "Quotations", data: quotations },
        { title: "Purchase Orders", data: purchase_orders },
    ];

    const recentActivity = recent_activity || [];
    const activityPageCount = Math.max(1, Math.ceil(recentActivity.length / RECENT_PAGE_SIZE));
    const safeActivityPage = Math.min(activityPage, activityPageCount);
    const visibleActivity = recentActivity.slice(
        (safeActivityPage - 1) * RECENT_PAGE_SIZE,
        safeActivityPage * RECENT_PAGE_SIZE
    );

    return (
        <ProcurementStaffLayout>
            <ResponsiveStyles />
            <div className="psd-container">
                <div className="psd-page" style={styles.page}>

                    <PageHeader
                        title="Procurement Staff Dashboard"
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            KPI CARDS
                        ===================================================== */}

                        <div className="psd-card-grid" style={styles.cardGrid}>
                            {summaryCards.map(({ label, value, subtext, icon: Icon }) => (
                                <div key={label} className="psd-stat-card" style={styles.statCard}>
                                    <div style={styles.statHeader}>
                                        <Icon size={16} color={CRIMSON} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="psd-stat-value" style={styles.statValue}>
                                            {value}
                                        </p>
                                        <p style={styles.statSubtext}>{subtext}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            STATUS CHARTS
                        ===================================================== */}

                        <div className="psd-chart-grid" style={styles.chartGrid}>
                            {chartPanels.map(({ title, data, rows }) => (
                                <div key={title} style={styles.panel}>
                                    <div className="psd-panel-header" style={styles.panelHeader}>
                                        <h2 className="psd-panel-title" style={styles.panelTitle}>
                                            {title}
                                        </h2>
                                    </div>

                                    <div style={styles.panelBody}>
                                        {rows?.length > 0 ? (
                                            <Doughnut data={data} options={commonOptions} />
                                        ) : (
                                            <div style={styles.emptyState}>No data available.</div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            DEPARTMENT PROCUREMENT ACTIVITY
                        ===================================================== */}

                        <div style={styles.wideChartPanel}>
                            <div className="psd-panel-header" style={styles.panelHeader}>
                                <h2 className="psd-panel-title" style={styles.panelTitle}>
                                    Department Procurement Activity
                                </h2>
                            </div>

                            <div style={styles.wideChartBody}>
                                {departmentActivity.length > 0 ? (
                                    <Bar data={departmentActivityChartData} options={barOptions} />
                                ) : (
                                    <div style={styles.emptyState}>No department activity available.</div>
                                )}
                            </div>
                        </div>

                        {/* =====================================================
                            STATUS DETAILS
                        ===================================================== */}

                        <div className="psd-details-grid" style={styles.detailsGrid}>
                            {detailPanels.map(({ title, data }) => {
                                const entries = Object.entries(data || {});

                                return (
                                    <div key={title} style={styles.panel}>
                                        <div className="psd-panel-header" style={styles.panelHeader}>
                                            <h2 className="psd-panel-title" style={styles.panelTitle}>
                                                {title}
                                            </h2>
                                        </div>

                                        {entries.length > 0 ? (
                                            entries.map(([status, count], index) => (
                                                <div
                                                    key={status}
                                                    style={{
                                                        ...styles.detailRow,
                                                        borderBottom:
                                                            index === entries.length - 1
                                                                ? "none"
                                                                : styles.detailRow.borderBottom,
                                                    }}
                                                >
                                                    <StatusBadge
                                                        status={status}
                                                        label={formatStatus(status)}
                                                    />
                                                    <span style={styles.detailCount}>{count}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={{ ...styles.emptyState, height: "auto", padding: "20px" }}>
                                                No data available.
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* =====================================================
                            RECENT ACTIVITY
                        ===================================================== */}

                        <div className="border rounded">
                            <div style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Recent Activity</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3 text-white"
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
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                User
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Date
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visibleActivity.length > 0 ? (
                                            visibleActivity.map((activity) => (
                                                <tr key={activity.id}>
                                                    <td className="ps-3" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        <strong style={{ color: "#2B2B2B" }}>
                                                            {activity.module}
                                                        </strong>
                                                        <div style={styles.rowSubtext}>{activity.action}</div>
                                                    </td>

                                                    <td style={{ fontFamily }}>
                                                        {activity.description}
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {activity.user || "Unknown"}
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatDate(activity.created_at)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No recent activity.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center px-3 py-3">
                                <span className="small text-muted" style={{ fontFamily }}>
                                    Showing {recentActivity.length === 0 ? 0 : (safeActivityPage - 1) * RECENT_PAGE_SIZE + 1}-
                                    {Math.min(safeActivityPage * RECENT_PAGE_SIZE, recentActivity.length)} of {recentActivity.length} activities
                                </span>
                                <nav>
                                    <ul className="pagination pagination-sm mb-0">
                                        <li className={`page-item ${safeActivityPage === 1 ? "disabled" : ""}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => setActivityPage((prev) => Math.max(prev - 1, 1))}
                                            >
                                                ‹
                                            </button>
                                        </li>
                                        {Array.from({ length: activityPageCount }, (_, index) => (
                                            <li className={`page-item ${safeActivityPage === index + 1 ? "active" : ""}`} key={index + 1}>
                                                <button
                                                    className="page-link"
                                                    style={safeActivityPage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON } : {}}
                                                    onClick={() => setActivityPage(index + 1)}
                                                >
                                                    {index + 1}
                                                </button>
                                            </li>
                                        ))}
                                        <li className={`page-item ${safeActivityPage === activityPageCount ? "disabled" : ""}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => setActivityPage((prev) => Math.min(prev + 1, activityPageCount))}
                                            >
                                                ›
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </ProcurementStaffLayout>
    );
};

export default Dashboard;
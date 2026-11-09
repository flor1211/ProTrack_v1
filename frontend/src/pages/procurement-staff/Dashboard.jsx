import { useEffect, useMemo, useRef, useState } from "react";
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

import { useAlert } from "../../contexts/useAlert";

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
   Matches the Department Dashboard's palette/sizing so
   every dashboard reads as one product.
============================================================ */
const CRIMSON = "#8B0000";
const CRIMSON_DARK = "#6e0000";
const BRAND_PRIMARY = "var(--brand-primary)";
const BRAND_PRIMARY_HOVER = "var(--brand-primary-hover)";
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

/* =========================================================
   FORMAT HELPERS
========================================================= */

const getPercent = (part, total) =>
    Number(total) > 0 ? (Number(part || 0) / Number(total)) * 100 : 0;

const formatPercent = (pct) => {
    if (!pct) return "0%";
    if (pct < 0.1) return "<0.1%";
    return `${Math.round(pct * 10) / 10}%`;
};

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

const sumValues = (data) =>
    Object.values(data || {}).reduce((sum, value) => sum + Number(value || 0), 0);

/* ============================================================
   RESPONSIVE STYLES
   Container queries so the layout reacts to the rendered width
   of the dashboard content area, same approach as Dept Dashboard.
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .psd-container {
            container-type: inline-size;
            container-name: psd;
        }

        @container psd (max-width: 1100px) {
            .psd-card-grid {
                grid-template-columns: repeat(3, 1fr) !important;
            }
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
        }

        @container psd (max-width: 480px) {
            .psd-card-grid {
                grid-template-columns: 1fr !important;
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

/* ---------- Badge colors (matches Dept Dashboard's badge system) ---------- */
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
                fontFamily,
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
        color: BRAND_PRIMARY,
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
        gap: "12px",
        padding: "14px 20px",
        backgroundColor: "#ffffff",
        borderRadius: "12px 12px 0 0",
        borderBottom: `1px solid ${BORDER}`,
    },
    panelTitle: {
        fontWeight: 700,
        color: BRAND_PRIMARY,
        margin: 0,
        fontFamily,
        fontSize: "15px",
    },
    panelMeta: {
        fontSize: "12.5px",
        fontWeight: 600,
        color: MUTED,
        fontFamily,
        whiteSpace: "nowrap",
    },
    panelBody: {
        padding: "20px",
    },
    chartBox: {
        position: "relative",
        height: "300px",
    },
    wideChartBox: {
        position: "relative",
        height: "360px",
    },
    emptyState: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "260px",
        color: MUTED,
        fontSize: "13.5px",
        fontFamily,
    },
    progressTrack: {
        height: "6px",
        borderRadius: "999px",
        backgroundColor: "#F1EFE9",
        marginTop: "8px",
        overflow: "hidden",
    },

    /* ---------- Status detail rows ---------- */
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
        backgroundColor: BRAND_PRIMARY_HOVER,
        padding: "10px 18px",
        fontSize: "13.5px",
        fontWeight: 700,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
    },
};

/* =========================================================
   SHARED CHART OPTIONS
========================================================= */

const tooltipBase = {
    padding: 10,
    cornerRadius: 8,
    titleFont: { family: fontFamily, size: 12 },
    bodyFont: { family: fontFamily, size: 12 },
};

/* Grouped bar options: legend at the bottom, whole numbers, room on top for labels. */
const groupedBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 24 } },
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
        tooltip: {
            ...tooltipBase,
            callbacks: {
                label: (context) => ` ${context.dataset.label}: ${context.parsed.y}`,
            },
        },
    },
    scales: {
        x: {
            ticks: { font: { family: fontFamily, size: 12 }, color: "#374151" },
            grid: { display: false },
        },
        y: {
            beginAtZero: true,
            ticks: {
                precision: 0,
                font: { family: fontFamily, size: 11 },
                color: MUTED,
            },
            grid: { color: "#f1efe9" },
        },
    },
};

/* Keeps the latest props available to plugins that are created only once. */
const useLatest = (value) => {
    const ref = useRef(value);
    ref.current = value;
    return ref;
};

/* =========================================================
   CHART COMPONENTS
========================================================= */

const Panel = ({ title, meta, children, bodyStyle, style }) => (
    <div style={{ ...styles.panel, ...style }}>
        <div className="psd-panel-header" style={styles.panelHeader}>
            <h2 className="psd-panel-title" style={styles.panelTitle}>
                {title}
            </h2>

            {meta && <span style={styles.panelMeta}>{meta}</span>}
        </div>

        <div style={{ ...styles.panelBody, ...bodyStyle }}>{children}</div>
    </div>
);

/* Grouped bar chart that prints the value above every bar (including zero bars). */
const GroupedBarChartWithLabels = ({ data, options }) => {
    const plugin = useMemo(
        () => ({
            id: "groupedBarValueLabels",
            afterDatasetsDraw(chart) {
                const { ctx } = chart;

                ctx.save();
                ctx.textAlign = "center";
                ctx.textBaseline = "alphabetic";
                ctx.font = `700 12px ${fontFamily}`;
                ctx.fillStyle = INK;

                chart.data.datasets.forEach((dataset, datasetIndex) => {
                    if (!chart.isDatasetVisible(datasetIndex)) return;

                    const meta = chart.getDatasetMeta(datasetIndex);

                    meta.data.forEach((bar, index) => {
                        ctx.fillText(String(dataset.data[index] ?? 0), bar.x, bar.y - 6);
                    });
                });

                ctx.restore();
            },
        }),
        []
    );

    return <Bar data={data} options={options} plugins={[plugin]} />;
};

/* Doughnut with the total in the center and a legend showing count + percentage. */
const DonutWithLegend = ({ entries, centerLabel }) => {
    const total = entries.reduce((sum, entry) => sum + entry.value, 0);

    const centerRef = useLatest({ total, centerLabel });

    const plugin = useMemo(
        () => ({
            id: "donutCenterText",
            afterDraw(chart) {
                const arc = chart.getDatasetMeta(0).data[0];

                if (!arc) return;

                const { ctx } = chart;
                const { total: centerTotal, centerLabel: label } =
                    centerRef.current;

                ctx.save();
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                ctx.font = `800 26px ${fontFamily}`;
                ctx.fillStyle = INK;
                ctx.fillText(String(centerTotal), arc.x, arc.y - 8);

                ctx.font = `600 11px ${fontFamily}`;
                ctx.fillStyle = MUTED;
                ctx.fillText(label.toUpperCase(), arc.x, arc.y + 14);

                ctx.restore();
            },
        }),
        [centerRef]
    );

    const data = {
        labels: entries.map((entry) => entry.label),
        datasets: [
            {
                data: entries.map((entry) => entry.value),
                backgroundColor: entries.map((entry) => entry.color),
                borderWidth: 2,
                borderColor: "#ffffff",
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
            legend: { display: false },
            tooltip: {
                ...tooltipBase,
                callbacks: {
                    label: (context) =>
                        ` ${context.label}: ${context.parsed} (${formatPercent(
                            getPercent(context.parsed, total)
                        )})`,
                },
            },
        },
    };

    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                gap: "28px",
                minHeight: "260px",
            }}
        >
            <div
                style={{
                    position: "relative",
                    width: "220px",
                    height: "220px",
                    flexShrink: 0,
                }}
            >
                <Doughnut data={data} options={options} plugins={[plugin]} />
            </div>

            <div style={{ flex: 1, minWidth: "190px" }}>
                {entries.map((entry) => {
                    const pct = getPercent(entry.value, total);

                    return (
                        <div key={entry.label} style={{ marginBottom: "14px" }}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                }}
                            >
                                <span
                                    style={{
                                        width: "10px",
                                        height: "10px",
                                        borderRadius: "3px",
                                        backgroundColor: entry.color,
                                        flexShrink: 0,
                                    }}
                                />

                                <span
                                    style={{
                                        flex: 1,
                                        fontSize: "13.5px",
                                        fontWeight: 600,
                                        color: "#374151",
                                        fontFamily,
                                    }}
                                >
                                    {entry.label}
                                </span>

                                <span
                                    style={{
                                        fontSize: "14px",
                                        fontWeight: 700,
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    {entry.value}
                                </span>

                                <span
                                    style={{
                                        minWidth: "48px",
                                        textAlign: "right",
                                        fontSize: "12.5px",
                                        fontWeight: 600,
                                        color: MUTED,
                                        fontFamily,
                                    }}
                                >
                                    {formatPercent(pct)}
                                </span>
                            </div>

                            <div style={styles.progressTrack}>
                                <div
                                    style={{
                                        width: `${pct}%`,
                                        height: "100%",
                                        backgroundColor: entry.color,
                                        borderRadius: "999px",
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* Turns [{ status, count }] into donut entries with on-theme colors. */
const buildDonutEntries = (rows) =>
    (rows || []).map((item, index) => ({
        label: formatStatus(item.status),
        value: Number(item.count || 0),
        color: CHART_PALETTE[index % CHART_PALETTE.length],
    }));

/* Label/value rows used by the Status Details panels. */
const DetailRows = ({ data }) => {
    const entries = Object.entries(data || {});

    if (entries.length === 0) {
        return (
            <div style={{ ...styles.emptyState, minHeight: "120px" }}>
                No data available.
            </div>
        );
    }

    return entries.map(([status, count], index) => (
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
            <StatusBadge status={status} label={formatStatus(status)} />
            <span style={styles.detailCount}>{count}</span>
        </div>
    ));
};

const RECENT_PAGE_SIZE = 10;

const Dashboard = () => {

    const { showAlert } = useAlert();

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

            const message =
                err?.response?.data?.message ||
                "Failed to load procurement staff dashboard. Please try again.";

            setError(message);

            showAlert({
                type: "failed",
                title: "An error occurred",
                message,
            });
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
                            <div className="spinner-border" style={{ color: BRAND_PRIMARY }} />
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

    /* =====================================================
       DEPARTMENT PROCUREMENT ACTIVITY (value on every bar)
    ===================================================== */

    const departmentActivity = charts.department_activity || [];

    const departmentActivityChartData = {
        labels: departmentActivity.map((item) => item.department),
        datasets: [
            {
                label: "PPMPs",
                data: departmentActivity.map((item) => item.ppmp_count),
                backgroundColor: BRAND_PRIMARY,
                borderRadius: 6,
                maxBarThickness: 36,
            },
            {
                label: "Purchase Requests",
                data: departmentActivity.map((item) => item.purchase_request_count),
                backgroundColor: MAROON_ROSE,
                borderRadius: 6,
                maxBarThickness: 36,
            },
        ],
    };

    /* =====================================================
       STATUS DONUTS (count + % of all records)
    ===================================================== */

    /*
        Ordered so the grid (2 columns) lays out as:
          Row 1: Purchase Request Status | RFQ Status
          Row 2: Quotation Status        | PPMP Status
          Row 3: Purchase Order Status   (last odd one out)
    */
    const chartPanels = [
        {
            title: "Purchase Request Status",
            meta: "Count and share of all purchase requests",
            centerLabel: "Total PRs",
            entries: buildDonutEntries(charts.purchase_request_status),
        },
        {
            title: "RFQ Status",
            meta: "Count and share of all RFQs",
            centerLabel: "Total RFQs",
            entries: buildDonutEntries(charts.rfq_status),
        },
        {
            title: "Quotation Status",
            meta: "Count and share of all quotations",
            centerLabel: "Total Quotations",
            entries: buildDonutEntries(charts.quotation_status),
        },
        {
            title: "Purchase Order Status",
            meta: "Count and share of all purchase orders",
            centerLabel: "Total POs",
            entries: buildDonutEntries(charts.purchase_order_status),
        },
        {
            title: "PPMP Status",
            meta: "Count and share of all PPMPs",
            centerLabel: "Total PPMPs",
            entries: buildDonutEntries(charts.ppmp_status),
        },
    ];

    /* =====================================================
       KPI CARDS
    ===================================================== */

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

    const detailPanels = [
        { title: "PPMP", data: ppmp },
        { title: "Purchase Requests", data: purchase_requests },
        { title: "RFQs", data: rfqs },
        { title: "Quotations", data: quotations },
        { title: "Purchase Orders", data: purchase_orders },
    ];

    /* =====================================================
       PAGINATION SLICE
    ===================================================== */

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
                        subtitle="Here's a summary of your Procurement Staff review activity for today."
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            KPI CARDS
                        ===================================================== */}

                        <div className="psd-card-grid" style={styles.cardGrid}>
                            {summaryCards.map(({ label, value, subtext, icon: Icon }) => (
                                <div key={label} className="psd-stat-card" style={styles.statCard}>
                                    <div style={styles.statHeader}>
                                        <Icon size={16} color={BRAND_PRIMARY} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="psd-stat-value" style={styles.statValue}>
                                            {value ?? 0}
                                        </p>
                                        <p style={styles.statSubtext}>{subtext}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            DEPARTMENT PROCUREMENT ACTIVITY
                        ===================================================== */}

                        <Panel
                            title="Department Procurement Activity"
                            meta="PPMPs and purchase requests per department"
                            style={{ marginBottom: "20px" }}
                        >
                            {departmentActivity.length > 0 ? (
                                <div style={styles.wideChartBox}>
                                    <GroupedBarChartWithLabels
                                        data={departmentActivityChartData}
                                        options={groupedBarOptions}
                                    />
                                </div>
                            ) : (
                                <div style={styles.emptyState}>No department activity available.</div>
                            )}
                        </Panel>

                        {/* =====================================================
                            STATUS CHARTS
                        ===================================================== */}

                        <div className="psd-chart-grid" style={styles.chartGrid}>
                            {chartPanels.map(({ title, meta, centerLabel, entries }) => (
                                <Panel key={title} title={title} meta={meta}>
                                    {entries.length > 0 ? (
                                        <DonutWithLegend
                                            entries={entries}
                                            centerLabel={centerLabel}
                                        />
                                    ) : (
                                        <div style={styles.emptyState}>No data available.</div>
                                    )}
                                </Panel>
                            ))}
                        </div>

                        {/* =====================================================
                            STATUS DETAILS
                        ===================================================== */}

                        <div className="psd-chart-grid" style={styles.chartGrid}>
                            {detailPanels.map(({ title, data }) => (
                                <Panel
                                    key={title}
                                    title={title}
                                    meta={`Total: ${sumValues(data)}`}
                                    bodyStyle={{ padding: 0 }}
                                >
                                    <DetailRows data={data} />
                                </Panel>
                            ))}
                        </div>

                        {/* =====================================================
                            RECENT ACTIVITY
                            (table sizing/format matches Purchase Request List)
                        ===================================================== */}

                        <div className="border rounded">
                            <div style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Recent Activity</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)" }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3 "
                                                style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Module
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 "
                                                style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", fontFamily }}
                                            >
                                                Description
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                User
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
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
                                                    style={safeActivityPage === index + 1 ? { backgroundColor: BRAND_PRIMARY, borderColor: BRAND_PRIMARY } : {}}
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

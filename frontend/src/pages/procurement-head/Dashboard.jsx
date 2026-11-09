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
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { getHeadDashboard } from "../../services/dashboardService";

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
   Matches the Department Dashboard's palette/sizing so every
   dashboard reads as one product.
============================================================ */
const CRIMSON = "#8B0000";
const BRAND_PRIMARY = "var(--brand-primary)";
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

const MODULE_COLORS = [
    CRIMSON,
    MAROON_BRICK,
    MAROON_FIREBRICK,
    MAROON_ROSE,
    CRIMSON_DARK,
];

/* Statuses that count as "done" / "not going through" for the pipeline tiles. */
const POSITIVE_STATUSES = ["APPROVED", "COMPLETED", "AWARDED"];
const NEGATIVE_STATUSES = ["REJECTED", "CANCELLED"];

/* ============================================================
   FORMAT HELPERS
============================================================ */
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

    return new Date(date).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

/* ============================================================
   RESPONSIVE STYLES
   Container queries so the layout reacts to the rendered width
   of the dashboard content area, consistent with the Department
   Dashboard's approach.
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .phd-container {
            container-type: inline-size;
            container-name: phd;
        }

        @container phd (max-width: 1100px) {
            .phd-card-grid {
                grid-template-columns: repeat(3, 1fr) !important;
            }
        }

        @container phd (max-width: 900px) {
            .phd-page {
                padding: 0 4px;
            }
            .phd-card-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 12px !important;
            }
            .phd-stat-card {
                padding: 14px 16px !important;
            }
            .phd-stat-value {
                font-size: 22px !important;
            }
            .phd-chart-grid {
                grid-template-columns: 1fr !important;
            }
            .phd-chart-panel-full {
                grid-column: 1 / -1 !important;
            }
            .phd-panel-header {
                padding: 14px 16px !important;
            }
            .phd-panel-title {
                font-size: 15px !important;
            }
            .phd-details-grid {
                grid-template-columns: 1fr !important;
            }
        }

        @container phd (max-width: 480px) {
            .phd-card-grid {
                grid-template-columns: 1fr !important;
                gap: 10px !important;
            }
            .phd-stat-card {
                padding: 12px !important;
                border-radius: 10px !important;
            }
            .phd-stat-value {
                font-size: 19px !important;
            }
        }
    `}</style>
);

/* ---------- Badge colors (matches Department Dashboard's badge system) ---------- */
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

    /* ---------- Attention banner ---------- */
    attentionPanel: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "16px 20px",
        marginBottom: "20px",
        display: "flex",
        alignItems: "center",
        gap: "14px",
        flexWrap: "wrap",
    },
    attentionTitle: {
        margin: 0,
        fontSize: "14.5px",
        fontWeight: 700,
        color: INK,
        fontFamily,
    },
    attentionText: {
        margin: "2px 0 0",
        fontSize: "13px",
        color: MUTED,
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
    emptyState: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "260px",
        color: MUTED,
        fontSize: "13.5px",
        fontFamily,
    },

    /* ---------- Pipeline tiles ---------- */
    tileGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
        gap: "12px",
        marginBottom: "20px",
    },
    tile: {
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        padding: "12px 14px",
        backgroundColor: "#ffffff",
    },
    tileLabel: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color: MUTED,
        fontFamily,
    },
    tileValue: {
        marginTop: "6px",
        fontSize: "20px",
        fontWeight: 800,
        color: INK,
        fontFamily,
    },
    tileNote: {
        marginTop: "2px",
        fontSize: "12px",
        color: MUTED,
        fontFamily,
    },
    progressTrack: {
        height: "6px",
        borderRadius: "999px",
        backgroundColor: "#F1EFE9",
        marginTop: "8px",
        overflow: "hidden",
    },

    /* ---------- Status detail panels ---------- */
    detailsGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
        marginBottom: "20px",
    },
    detailRow: {
        padding: "12px 20px",
        borderBottom: `1px solid ${BORDER}`,
    },
    detailRowTop: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
    },
    detailCount: {
        fontWeight: 700,
        color: INK,
        fontFamily,
        fontSize: "14px",
    },
    detailPct: {
        minWidth: "48px",
        textAlign: "right",
        fontSize: "12.5px",
        fontWeight: 600,
        color: MUTED,
        fontFamily,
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
        backgroundColor: BRAND_PRIMARY,
        padding: "10px 18px",
        fontSize: "13.5px",
        fontWeight: 700,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
    },
};

/* ============================================================
   SHARED CHART OPTIONS
============================================================ */
const tooltipBase = {
    padding: 10,
    cornerRadius: 8,
    titleFont: { family: fontFamily, size: 12 },
    bodyFont: { family: fontFamily, size: 12 },
};

const buildCountBarOptions = (tooltipLabel) => ({
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 42 } },
    plugins: {
        legend: { display: false },
        tooltip: {
            ...tooltipBase,
            callbacks: { label: tooltipLabel },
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
                font: { family: fontFamily, size: 11 },
                color: MUTED,
                precision: 0,
            },
            grid: { color: "#f1efe9" },
        },
    },
});

/* Keeps the latest props available to plugins that are created only once. */
const useLatest = (value) => {
    const ref = useRef(value);
    ref.current = value;
    return ref;
};

/* ============================================================
   CHART COMPONENTS (same visual language as Department Dashboard)
============================================================ */
const Panel = ({ title, meta, children, bodyStyle, style, className }) => (
    <div className={className} style={{ ...styles.panel, ...style }}>
        <div className="phd-panel-header" style={styles.panelHeader}>
            <h2 className="phd-panel-title" style={styles.panelTitle}>
                {title}
            </h2>

            {meta && <span style={styles.panelMeta}>{meta}</span>}
        </div>

        <div style={{ ...styles.panelBody, ...bodyStyle }}>{children}</div>
    </div>
);

/* Bar chart that prints the value and share above every bar (including zero bars). */
const BarChartWithLabels = ({ data, options, labels }) => {
    const labelsRef = useLatest(labels);

    const plugin = useMemo(
        () => ({
            id: "barValueLabels",
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                const meta = chart.getDatasetMeta(0);

                ctx.save();
                ctx.textAlign = "center";
                ctx.textBaseline = "alphabetic";

                meta.data.forEach((bar, index) => {
                    const entry = labelsRef.current[index];

                    if (!entry) return;

                    const top = bar.y - 8;

                    ctx.font = `500 11px ${fontFamily}`;
                    ctx.fillStyle = MUTED;
                    ctx.fillText(entry.secondary, bar.x, top);

                    ctx.font = `700 12px ${fontFamily}`;
                    ctx.fillStyle = INK;
                    ctx.fillText(entry.primary, bar.x, top - 15);
                });

                ctx.restore();
            },
        }),
        [labelsRef]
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

const RECENT_PAGE_SIZE = 10;

/* Sum of all counts in a { STATUS: count } object. */
const sumCounts = (obj) =>
    Object.values(obj || {}).reduce((sum, n) => sum + Number(n || 0), 0);

/* Sum of counts for the given statuses in a { STATUS: count } object. */
const sumStatuses = (obj, statuses) =>
    statuses.reduce((sum, s) => sum + Number((obj || {})[s] || 0), 0);

const Dashboard = () => {

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activityPage, setActivityPage] = useState(1);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getHeadDashboard();

            setDashboard(response.data.data);

        } catch (err) {
            console.error(
                "Failed to load procurement head dashboard:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load procurement head dashboard."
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

    if (loading && !dashboard) {

        return (
            <ProcurementHeadLayout>
                <ResponsiveStyles />
                <div className="phd-container">
                    <div className="phd-page" style={styles.page}>
                        <PageHeader
                            title="Procurement Head Dashboard"
                            subtitle="Loading dashboard..."
                        />

                        <div style={styles.stateWrap}>
                            <div className="spinner-border" style={{ color: BRAND_PRIMARY }} />
                        </div>
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error && !dashboard) {

        return (
            <ProcurementHeadLayout>
                <ResponsiveStyles />
                <div className="phd-container">
                    <div className="phd-page" style={styles.page}>
                        <PageHeader
                            title="Procurement Head Dashboard"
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
            </ProcurementHeadLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary = {},
        ppmp,
        purchase_requests,
        rfqs,
        quotations,
        purchase_orders,
        recent_activity,
        charts = {},
    } = dashboard;

    /* =====================================================
       MODULE DEFINITIONS (single source for every section)
    ===================================================== */
    const modules = [
        {
            key: "pr",
            title: "Purchase Requests",
            short: "PRs",
            centerLabel: "Total PRs",
            chartRows: charts.purchase_request_status,
            detail: purchase_requests,
            emptyText: "No purchase requests available.",
        },
        {
            key: "rfq",
            title: "RFQs",
            short: "RFQs",
            centerLabel: "Total RFQs",
            chartRows: charts.rfq_status,
            detail: rfqs,
            emptyText: "No RFQ data available.",
        },
        {
            key: "quotation",
            title: "Quotations",
            short: "Quotations",
            centerLabel: "Total Quotes",
            chartRows: charts.quotation_status,
            detail: quotations,
            emptyText: "No quotation data available.",
        },
        {
            key: "ppmp",
            title: "PPMP",
            short: "PPMPs",
            centerLabel: "Total PPMPs",
            chartRows: charts.ppmp_status,
            detail: ppmp,
            emptyText: "No PPMP data available.",
        },
        {
            key: "po",
            title: "Purchase Orders",
            short: "POs",
            centerLabel: "Total POs",
            chartRows: charts.purchase_order_status,
            detail: purchase_orders,
            emptyText: "No purchase order data available.",
        },
    ].map((m, index) => {
        /* Prefer the chart rows; fall back to the detail counts. */
        const statusCounts =
            m.chartRows && m.chartRows.length > 0
                ? m.chartRows.reduce(
                    (acc, row) => ({ ...acc, [row.status]: Number(row.count || 0) }),
                    {}
                )
                : Object.fromEntries(
                    Object.entries(m.detail || {}).map(([k, v]) => [k, Number(v || 0)])
                );

        const total = sumCounts(statusCounts);
        const done = sumStatuses(statusCounts, POSITIVE_STATUSES);
        const closedOut = sumStatuses(statusCounts, NEGATIVE_STATUSES);

        return {
            ...m,
            color: MODULE_COLORS[index % MODULE_COLORS.length],
            statusCounts,
            total,
            done,
            closedOut,
            entries: Object.entries(statusCounts).map(([status, value], i) => ({
                label: formatStatus(status),
                value,
                color: CHART_PALETTE[i % CHART_PALETTE.length],
            })),
        };
    });

    const byKey = Object.fromEntries(modules.map((m) => [m.key, m]));
    const grandTotal = modules.reduce((sum, m) => sum + m.total, 0);

    /* =====================================================
       ATTENTION BANNER (what needs the head's action)
    ===================================================== */
    const awaitingApproval =
        Number(summary.ppmp_for_approval || 0) +
        Number(summary.purchase_requests_for_approval || 0);

    /* =====================================================
       RECORDS BY MODULE (value + % of all records)
    ===================================================== */
    const moduleChartData = {
        labels: modules.map((m) => m.short),
        datasets: [
            {
                label: "Records",
                data: modules.map((m) => m.total),
                backgroundColor: modules.map((m) => m.color),
                borderRadius: 6,
                maxBarThickness: 56,
            },
        ],
    };

    const moduleBarLabels = modules.map((m) => ({
        primary: String(m.total),
        secondary: formatPercent(getPercent(m.total, grandTotal)),
    }));

    const moduleBarOptions = buildCountBarOptions(
        (context) =>
            ` ${context.parsed.y} record${context.parsed.y === 1 ? "" : "s"} • ${formatPercent(
                getPercent(context.parsed.y, grandTotal)
            )} of all records`
    );

    /* =====================================================
       RECENT ACTIVITY (+ breakdown by module)
    ===================================================== */
    const recentActivity = recent_activity || [];

    const activityByModule = Object.entries(
        recentActivity.reduce((acc, item) => {
            const key = item.module || "Unknown";
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {})
    ).map(([label, value], index) => ({
        label,
        value,
        color: CHART_PALETTE[index % CHART_PALETTE.length],
    }));

    const activityPageCount = Math.max(1, Math.ceil(recentActivity.length / RECENT_PAGE_SIZE));
    const safeActivityPage = Math.min(activityPage, activityPageCount);
    const visibleActivity = recentActivity.slice(
        (safeActivityPage - 1) * RECENT_PAGE_SIZE,
        safeActivityPage * RECENT_PAGE_SIZE
    );

    /* =====================================================
       KPI CARDS
    ===================================================== */
    const summaryCards = [
        {
            label: "PPMPs FOR APPROVAL",
            value: summary.ppmp_for_approval,
            subtext: "Awaiting your review",
            icon: ClipboardList,
        },
        {
            label: "PRS FOR APPROVAL",
            value: summary.purchase_requests_for_approval,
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

    return (
        <ProcurementHeadLayout>
            <ResponsiveStyles />
            <div className="phd-container">
                <div className="phd-page" style={styles.page}>

                    <PageHeader
                        title="Procurement Head Dashboard"
                        subtitle={`Procurement overview • ${grandTotal} total records`}
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            KPI CARDS
                        ===================================================== */}

                        <div className="phd-card-grid" style={styles.cardGrid}>
                            {summaryCards.map(({ label, value, subtext, icon: Icon }) => (
                                <div key={label} className="phd-stat-card" style={styles.statCard}>
                                    <div style={styles.statHeader}>
                                        <Icon size={16} color={BRAND_PRIMARY} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="phd-stat-value" style={styles.statValue}>
                                            {Number(value || 0)}
                                        </p>
                                        <p style={styles.statSubtext}>{subtext}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            ATTENTION BANNER
                        ===================================================== */}

                        <div style={styles.attentionPanel}>
                            {awaitingApproval > 0 ? (
                                <AlertCircle size={22} color={BRAND_PRIMARY} strokeWidth={2} />
                            ) : (
                                <CheckCircle2 size={22} color="#1E8E4C" strokeWidth={2} />
                            )}

                            <div style={{ flex: 1, minWidth: "220px" }}>
                                <p style={styles.attentionTitle}>
                                    {awaitingApproval > 0
                                        ? `${awaitingApproval} item${awaitingApproval === 1 ? "" : "s"} waiting for your approval`
                                        : "Nothing is waiting for your approval"}
                                </p>
                                <p style={styles.attentionText}>
                                    {Number(summary.ppmp_for_approval || 0)} PPMP
                                    {Number(summary.ppmp_for_approval || 0) === 1 ? "" : "s"} and{" "}
                                    {Number(summary.purchase_requests_for_approval || 0)} purchase request
                                    {Number(summary.purchase_requests_for_approval || 0) === 1 ? "" : "s"} •{" "}
                                    {Number(summary.pending_quotations || 0)} quotation
                                    {Number(summary.pending_quotations || 0) === 1 ? "" : "s"} still pending from suppliers
                                </p>
                            </div>
                        </div>

                        {/* =====================================================
                            PROCUREMENT PIPELINE (per-module tiles)
                        ===================================================== */}

                        <Panel
                            title="Procurement Overview"
                            meta="Count and share of all records"
                            style={{ marginBottom: "20px" }}
                        >
                            {grandTotal > 0 ? (
                                <div style={styles.chartBox}>
                                    <BarChartWithLabels
                                        data={moduleChartData}
                                        options={moduleBarOptions}
                                        labels={moduleBarLabels}
                                    />
                                </div>
                            ) : (
                                <div style={styles.emptyState}>No procurement records yet.</div>
                            )}
                        </Panel>

                        {/* =====================================================
                            STATUS CHARTS (donut + count/percent legend)
                        ===================================================== */}

                        <div className="phd-chart-grid" style={styles.chartGrid}>
                            {modules.map((m) => {
                                return (
                                    <Panel
                                        key={m.key}
                                        title={`${m.title} Status`}
                                        meta="Count and share of all records"
                                    >
                                        {m.entries.length > 0 && m.total > 0 ? (
                                            <DonutWithLegend
                                                entries={m.entries}
                                                centerLabel={m.centerLabel}
                                            />
                                        ) : (
                                            <div style={styles.emptyState}>{m.emptyText}</div>
                                        )}
                                    </Panel>
                                );
                            })}

                            <Panel
                                title="Recent Activity by Module"
                                meta={
                                    recentActivity.length > 0
                                        ? `Total: ${recentActivity.length}`
                                        : undefined
                                }
                            >
                                {activityByModule.length > 0 ? (
                                    <DonutWithLegend
                                        entries={activityByModule}
                                        centerLabel="Activities"
                                    />
                                ) : (
                                    <div style={styles.emptyState}>No recent activity.</div>
                                )}
                            </Panel>
                        </div>

                        {/* =====================================================
                            STATUS DETAILS (count + share + progress bar)
                        ===================================================== */}

                        <div className="phd-details-grid" style={styles.detailsGrid}>
                            {modules.map((m) => {
                                const entries = Object.entries(m.detail || {}).map(
                                    ([status, count]) => [status, Number(count || 0)]
                                );
                                const detailTotal = entries.reduce((s, [, c]) => s + c, 0);

                                return (
                                    <div key={m.key} style={styles.panel}>
                                        <div className="phd-panel-header" style={styles.panelHeader}>
                                            <h2 className="phd-panel-title" style={styles.panelTitle}>
                                                {m.title}
                                            </h2>
                                            <span style={styles.panelMeta}>
                                                Total: {detailTotal}
                                            </span>
                                        </div>

                                        {entries.length > 0 ? (
                                            entries.map(([status, count], index) => {
                                                const pct = getPercent(count, detailTotal);

                                                return (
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
                                                        <div style={styles.detailRowTop}>
                                                            <StatusBadge
                                                                status={status}
                                                                label={formatStatus(status)}
                                                            />
                                                            <span style={{ flex: 1 }} />
                                                            <span style={styles.detailCount}>{count}</span>
                                                            <span style={styles.detailPct}>
                                                                {formatPercent(pct)}
                                                            </span>
                                                        </div>

                                                        <div style={styles.progressTrack}>
                                                            <div
                                                                style={{
                                                                    width: `${pct}%`,
                                                                    height: "100%",
                                                                    backgroundColor: CHART_PALETTE[index % CHART_PALETTE.length],
                                                                    borderRadius: "999px",
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div style={{ ...styles.emptyState, minHeight: "auto", padding: "20px" }}>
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
                                <span style={styles.panelMeta}>
                                    {recentActivity.length} total
                                </span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: BRAND_PRIMARY }}>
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
                                                className="text-uppercase small fw-semibold py-3  text-center"
                                                style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                User
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3  text-center"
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
                                                    style={safeActivityPage === index + 1 ? { backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", borderColor: BRAND_PRIMARY } : {}}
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
        </ProcurementHeadLayout>
    );
};

export default Dashboard;

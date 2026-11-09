import { useEffect, useMemo, useRef, useState } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js";

import { Bar, Doughnut } from "react-chartjs-2";

import {
    Users,
    UserCheck,
    Building2,
    CalendarRange,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import {
    getFiscalYears,
    getTenantDashboard,
} from "../../services/dashboardService";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend
);

/* ============================================================
   THEME TOKENS
   Same palette/sizing as the Procurement Head Dashboard so
   every dashboard reads as one product.
============================================================ */
const BRAND_PRIMARY = "var(--brand-primary)";
const BRAND_PRIMARY_HOVER = "var(--brand-primary-hover)";
const CHART_CRIMSON = "#8B0000";
const CHART_CRIMSON_DARK = "#6e0000";
const CHART_MAROON_BRICK = "#A52A2A";
const CHART_MAROON_FIREBRICK = "#B22222";
const CHART_MAROON_ROSE = "#C97B7F";
const CHART_MAROON_DEEP = "#4A0404";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* All-maroon chart palette so charts stay on-theme (no blue/orange/green). */
const CHART_PALETTE = [
    CHART_CRIMSON,
    CHART_MAROON_BRICK,
    CHART_MAROON_FIREBRICK,
    CHART_MAROON_ROSE,
    CHART_CRIMSON_DARK,
    CHART_MAROON_DEEP,
];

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

const formatRole = (role) => {
    if (!role) return "Unknown";

    return role
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatNumber = (value) => Number(value || 0).toLocaleString("en-US");

const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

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
   of the dashboard content area (same approach as other dashboards).
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .ta-container {
            container-type: inline-size;
            container-name: ta;
        }

        @container ta (max-width: 900px) {
            .ta-page {
                padding: 0 4px;
            }
            .ta-fy-panel {
                flex-direction: column !important;
                align-items: flex-start !important;
                gap: 14px !important;
            }
            .ta-fy-filter {
                width: 100% !important;
            }
            .ta-fy-filter select {
                width: 100% !important;
            }
            .ta-card-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 12px !important;
            }
            .ta-stat-card {
                padding: 14px 16px !important;
            }
            .ta-stat-value {
                font-size: 22px !important;
            }
            .ta-chart-grid {
                grid-template-columns: 1fr !important;
            }
            .ta-details-grid {
                grid-template-columns: 1fr !important;
            }
            .ta-panel-header {
                padding: 14px 16px !important;
            }
            .ta-panel-title {
                font-size: 15px !important;
            }
        }

        @container ta (max-width: 480px) {
            .ta-card-grid {
                grid-template-columns: 1fr !important;
                gap: 10px !important;
            }
            .ta-stat-card {
                padding: 12px !important;
                border-radius: 10px !important;
            }
            .ta-stat-value {
                font-size: 19px !important;
            }
        }
    `}</style>
);

/* ---------- Badge colors (same badge system as the Procurement Head dashboard) ---------- */
const badgeColors = {
    secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const StatusBadge = ({ variant = "secondary", label }) => {
    const { bg, color } = badgeColors[variant] || badgeColors.dark;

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

    /* ---------- Fiscal year info + filter (single row) ---------- */
    fyPanel: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "20px",
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "16px 20px",
        marginBottom: "20px",
    },
    fyInfo: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        flexWrap: "wrap",
    },
    fyName: {
        margin: 0,
        fontSize: "1.1rem",
        fontWeight: 700,
        color: "#1F2329",
        fontFamily,
    },
    fyMetaItem: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "13.5px",
        color: "#374151",
        fontFamily,
        paddingLeft: "20px",
        borderLeft: `1px solid ${BORDER}`,
    },
    fyFilter: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        flexShrink: 0,
    },
    filterLabel: {
        fontWeight: 700,
        fontSize: "11.5px",
        letterSpacing: "0.4px",
        textTransform: "uppercase",
        color: BRAND_PRIMARY,
        fontFamily,
        whiteSpace: "nowrap",
    },
    select: {
        height: "38px",
        minWidth: "140px",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        color: "#3A3A3A",
        fontFamily,
        fontSize: "13.5px",
        backgroundColor: "#ffffff",
        outline: "none",
    },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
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
        backgroundColor: BRAND_PRIMARY_HOVER,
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

const currencyScales = {
    x: {
        ticks: { font: { family: fontFamily, size: 12 }, color: "#374151" },
        grid: { display: false },
    },
    y: {
        beginAtZero: true,
        ticks: {
            font: { family: fontFamily, size: 11 },
            color: MUTED,
            callback: (value) => formatCurrency(value),
        },
        grid: { color: "#f1efe9" },
    },
};

/* Single-series bar chart (value + share printed above each bar) */
const buildLabeledBarOptions = (tooltipLabel) => ({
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
    scales: currencyScales,
});

/* Grouped bar chart (legend below the chart) */
const groupedBarOptions = {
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
        tooltip: {
            ...tooltipBase,
            callbacks: {
                label: (context) =>
                    ` ${context.dataset.label}: ${formatCurrency(context.parsed.y)}`,
            },
        },
    },
    scales: currencyScales,
};

/* Keeps the latest props available to plugins that are created only once. */
const useLatest = (value) => {
    const ref = useRef(value);
    ref.current = value;
    return ref;
};

/* ============================================================
   CHART COMPONENTS (same visual language as the Procurement Head dashboard)
============================================================ */
const Panel = ({ title, meta, children, bodyStyle, style, className }) => (
    <div className={className} style={{ ...styles.panel, ...style }}>
        <div className="ta-panel-header" style={styles.panelHeader}>
            <h2 className="ta-panel-title" style={styles.panelTitle}>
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

/* One row of a status-details panel: badge, value, share, progress bar. */
const DetailRow = ({ label, value, pct, color, last }) => (
    <div
        style={{
            ...styles.detailRow,
            borderBottom: last ? "none" : styles.detailRow.borderBottom,
        }}
    >
        <div style={styles.detailRowTop}>
            <StatusBadge variant="secondary" label={label} />
            <span style={{ flex: 1 }} />
            <span style={styles.detailCount}>{value}</span>
            <span style={styles.detailPct}>{formatPercent(pct)}</span>
        </div>

        <div style={styles.progressTrack}>
            <div
                style={{
                    width: `${pct}%`,
                    height: "100%",
                    backgroundColor: color,
                    borderRadius: "999px",
                }}
            />
        </div>
    </div>
);

const PAGE_SIZE = 10;

/* ---------- Reusable pagination footer (same as Procurement Head dashboard) ---------- */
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
                                style={safePage === index + 1 ? { backgroundColor: BRAND_PRIMARY, borderColor: BRAND_PRIMARY } : {}}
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

const thBase = {
    backgroundColor: BRAND_PRIMARY,
    color: "var(--brand-primary-foreground)",
    whiteSpace: "nowrap",
    fontFamily,
};

const Dashboard = () => {

    const [dashboard, setDashboard] = useState(null);

    const [fiscalYears, setFiscalYears] = useState([]);
    const [selectedFiscalYear, setSelectedFiscalYear] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [deptPage, setDeptPage] = useState(1);
    const [activityPage, setActivityPage] = useState(1);

    const loadDashboard = async (year = selectedFiscalYear) => {
        try {
            setLoading(true);
            setError("");

            const response = await getTenantDashboard(year);
            const data = response.data.data;
            setDashboard(data);

            if (!year && data?.fiscal_year?.year) {
                setSelectedFiscalYear(String(data.fiscal_year.year));
            }
        } catch (err) {
            console.error("Failed to load Tenant Admin dashboard:", err);

            setError(
                err?.response?.data?.message ||
                "Failed to load Tenant Admin dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    const loadFiscalYears = async () => {
        try {
            const response = await getFiscalYears();
            setFiscalYears(response.data.data || []);
        } catch (error) {
            console.error("Failed to load fiscal years:", error);
        }
    };

    useEffect(() => {
        const initializeDashboard = async () => {
            await loadFiscalYears();
            await loadDashboard();
        };

        initializeDashboard();
    }, []);

    useEffect(() => {
        setDeptPage(1);
        setActivityPage(1);
    }, [dashboard]);

    const handleFiscalYearChange = (event) => {
        const year = event.target.value;
        setSelectedFiscalYear(year);
        loadDashboard(year);
    };

    if (loading && !dashboard) {
        return (
            <TenantAdminLayout>
                <ResponsiveStyles />
                <div className="ta-container">
                    <div className="ta-page" style={styles.page}>
                        <PageHeader
                            title="Tenant Admin Dashboard"
                            subtitle="Loading dashboard..."
                        />

                        <div style={styles.stateWrap}>
                            <div className="spinner-border" style={{ color: BRAND_PRIMARY }} />
                        </div>
                    </div>
                </div>
            </TenantAdminLayout>
        );
    }

    if (error && !dashboard) {
        return (
            <TenantAdminLayout>
                <ResponsiveStyles />
                <div className="ta-container">
                    <div className="ta-page" style={styles.page}>
                        <PageHeader
                            title="Tenant Admin Dashboard"
                            subtitle="Tenant overview"
                        />

                        <div style={styles.errorPanel}>
                            <p style={{ margin: 0 }}>{error}</p>

                            <button style={styles.retryBtn} onClick={() => loadDashboard()}>
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </TenantAdminLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary = {},
        fiscal_year = {},
        users = {},
        departments = {},
        budgets = {},
        recent_activity,
        charts = {},
    } = dashboard;

    /* =====================================================
       DERIVED DATA
    ===================================================== */
    const departmentList = departments?.data || [];
    const recentActivity = recent_activity || [];
    const roleRows = users?.role_distribution || [];

    const totalUsers = Number(summary.total_users || 0);
    const activeUsers = Number(summary.active_users || 0);
    const inactiveUsers = Math.max(0, totalUsers - activeUsers);

    const activeDepartments = departmentList.filter((d) => d.is_active).length;
    const inactiveDepartments = departmentList.length - activeDepartments;

    const allocated = Number(budgets.allocated || 0);

    const budgetRows = [
        { label: "Allocated", value: Number(budgets.allocated || 0) },
        { label: "Committed", value: Number(budgets.committed || 0) },
        { label: "Utilized", value: Number(budgets.utilized || 0) },
        { label: "Remaining", value: Number(budgets.remaining || 0) },
    ].map((row, index) => ({
        ...row,
        color: CHART_PALETTE[index % CHART_PALETTE.length],
        pct: getPercent(row.value, allocated),
    }));

    const roleTotal = roleRows.reduce((sum, item) => sum + Number(item.count || 0), 0);

    const needsAttention = inactiveUsers + inactiveDepartments;

    /* =====================================================
       CHART DATA
    ===================================================== */
    const budgetChartData = {
        labels: budgetRows.map((row) => row.label),
        datasets: [
            {
                label: "Amount",
                data: budgetRows.map((row) => row.value),
                backgroundColor: budgetRows.map((row) => row.color),
                borderRadius: 6,
                maxBarThickness: 56,
            },
        ],
    };

    const budgetBarLabels = budgetRows.map((row) => ({
        primary: formatCurrency(row.value),
        secondary: formatPercent(row.pct),
    }));

    const budgetBarOptions = buildLabeledBarOptions(
        (context) =>
            ` ${formatCurrency(context.parsed.y)} • ${formatPercent(
                getPercent(context.parsed.y, allocated)
            )} of allocated`
    );

    const departmentBudgetChartData = {
        labels: (charts?.department_budget || []).map((item) => item.department),
        datasets: [
            {
                label: "Allocated",
                data: (charts?.department_budget || []).map((item) => item.allocated),
                backgroundColor: CHART_CRIMSON,
                borderRadius: 6,
                maxBarThickness: 32,
            },
            {
                label: "Committed",
                data: (charts?.department_budget || []).map((item) => item.committed),
                backgroundColor: CHART_MAROON_BRICK,
                borderRadius: 6,
                maxBarThickness: 32,
            },
            {
                label: "Utilized",
                data: (charts?.department_budget || []).map((item) => item.utilized),
                backgroundColor: CHART_MAROON_ROSE,
                borderRadius: 6,
                maxBarThickness: 32,
            },
        ],
    };

    const roleEntries = (charts?.user_role_distribution || []).map((item, index) => ({
        label: formatRole(item.role),
        value: Number(item.count || 0),
        color: CHART_PALETTE[index % CHART_PALETTE.length],
    }));

    const userStatusEntries = [
        { label: "Active", value: activeUsers, color: CHART_PALETTE[0] },
        { label: "Inactive", value: inactiveUsers, color: CHART_PALETTE[3] },
    ];

    const departmentStatusEntries = [
        { label: "Active", value: activeDepartments, color: CHART_PALETTE[0] },
        { label: "Inactive", value: inactiveDepartments, color: CHART_PALETTE[3] },
    ];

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

    /* =====================================================
       KPI CARDS
    ===================================================== */
    const summaryCards = [
        {
            label: "TOTAL USERS",
            value: summary.total_users,
            subtext: "Across the tenant",
            icon: Users,
        },
        {
            label: "ACTIVE USERS",
            value: summary.active_users,
            subtext: "Currently active",
            icon: UserCheck,
        },
        {
            label: "DEPARTMENTS",
            value: summary.total_departments,
            subtext: "All records",
            icon: Building2,
        },
        {
            label: "FISCAL YEARS",
            value: summary.total_fiscal_years,
            subtext: "All records",
            icon: CalendarRange,
        },
    ];

    /* =====================================================
       PAGINATION
    ===================================================== */
    const deptPageCount = Math.max(1, Math.ceil(departmentList.length / PAGE_SIZE));
    const safeDeptPage = Math.min(deptPage, deptPageCount);
    const visibleDepartments = departmentList.slice(
        (safeDeptPage - 1) * PAGE_SIZE,
        safeDeptPage * PAGE_SIZE
    );

    const activityPageCount = Math.max(1, Math.ceil(recentActivity.length / PAGE_SIZE));
    const safeActivityPage = Math.min(activityPage, activityPageCount);
    const visibleActivity = recentActivity.slice(
        (safeActivityPage - 1) * PAGE_SIZE,
        safeActivityPage * PAGE_SIZE
    );

    return (
        <TenantAdminLayout>
            <ResponsiveStyles />
            <div className="ta-container">
                <div className="ta-page" style={styles.page}>

                    <PageHeader
                        title="Tenant Admin Dashboard"
                        subtitle={`Organization overview • ${formatNumber(totalUsers)} total users`}
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            FISCAL YEAR — details left, filter right (single panel)
                        ===================================================== */}

                        <div className="ta-fy-panel" style={styles.fyPanel}>
                            <div style={styles.fyInfo}>
                                <p style={styles.fyName}>Fiscal Year {fiscal_year.year}</p>

                                <div style={styles.fyMetaItem}>
                                    <CalendarRange size={16} color={BRAND_PRIMARY} strokeWidth={2} />
                                    Status:&nbsp;
                                    <strong>{fiscal_year.is_closed ? "Closed" : "Open"}</strong>
                                </div>
                            </div>

                            <div className="ta-fy-filter" style={styles.fyFilter}>
                                <label htmlFor="fiscal-year" style={styles.filterLabel}>
                                    Fiscal Year
                                </label>

                                <select
                                    id="fiscal-year"
                                    value={selectedFiscalYear}
                                    onChange={handleFiscalYearChange}
                                    style={styles.select}
                                >
                                    {fiscalYears.length === 0 && (
                                        <option value="">No fiscal years</option>
                                    )}

                                    {fiscalYears.map((fy) => (
                                        <option key={fy.id} value={fy.year}>
                                            FY {fy.year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* =====================================================
                            KPI CARDS
                        ===================================================== */}

                        <div className="ta-card-grid" style={styles.cardGrid}>
                            {summaryCards.map(({ label, value, subtext, icon: Icon }) => (
                                <div key={label} className="ta-stat-card" style={styles.statCard}>
                                    <div style={styles.statHeader}>
                                        <Icon size={16} color={BRAND_PRIMARY} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="ta-stat-value" style={styles.statValue}>
                                            {formatNumber(value)}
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
                            {needsAttention > 0 ? (
                                <AlertCircle size={22} color="var(--status-danger)" strokeWidth={2} />
                            ) : (
                                <CheckCircle2 size={22} color="#1E8E4C" strokeWidth={2} />
                            )}

                            <div style={{ flex: 1, minWidth: "220px" }}>
                                <p style={styles.attentionTitle}>
                                    {needsAttention > 0
                                        ? `${inactiveUsers} inactive user${inactiveUsers === 1 ? "" : "s"} and ${inactiveDepartments} inactive department${inactiveDepartments === 1 ? "" : "s"}`
                                        : "All users and departments are active"}
                                </p>
                                <p style={styles.attentionText}>
                                    {formatCurrency(budgets.remaining)} remaining of{" "}
                                    {formatCurrency(budgets.allocated)} allocated •{" "}
                                    {formatNumber(activeUsers)} of {formatNumber(totalUsers)} users active
                                </p>
                            </div>
                        </div>

                        {/* =====================================================
                            BUDGET OVERVIEW (value + share above each bar)
                        ===================================================== */}

                        <Panel
                            title="Budget Overview"
                            meta="Amount and share of allocated budget"
                            style={{ marginBottom: "20px" }}
                        >
                            {allocated > 0 ? (
                                <div style={styles.chartBox}>
                                    <BarChartWithLabels
                                        data={budgetChartData}
                                        options={budgetBarOptions}
                                        labels={budgetBarLabels}
                                    />
                                </div>
                            ) : (
                                <div style={styles.emptyState}>No budget data available.</div>
                            )}
                        </Panel>

                        {/* =====================================================
                            DEPARTMENT BUDGET
                        ===================================================== */}

                        <Panel
                            title="Department Budget"
                            meta="Allocated, committed, and utilized"
                            style={{ marginBottom: "20px" }}
                        >
                            {(charts?.department_budget || []).length > 0 ? (
                                <div style={styles.chartBox}>
                                    <Bar data={departmentBudgetChartData} options={groupedBarOptions} />
                                </div>
                            ) : (
                                <div style={styles.emptyState}>No department budget data available.</div>
                            )}
                        </Panel>

                        {/* =====================================================
                            DISTRIBUTION CHARTS (donut + count/percent legend)
                        ===================================================== */}

                        <div className="ta-chart-grid" style={styles.chartGrid}>
                            <Panel title="User Distribution" meta="Count and share by role">
                                {roleEntries.length > 0 && roleEntries.some((e) => e.value > 0) ? (
                                    <DonutWithLegend entries={roleEntries} centerLabel="Total Users" />
                                ) : (
                                    <div style={styles.emptyState}>No user data available.</div>
                                )}
                            </Panel>

                            <Panel title="Users Status" meta="Count and share of all users">
                                {totalUsers > 0 ? (
                                    <DonutWithLegend entries={userStatusEntries} centerLabel="Total Users" />
                                ) : (
                                    <div style={styles.emptyState}>No user data available.</div>
                                )}
                            </Panel>

                            <Panel title="Departments Status" meta="Count and share of all departments">
                                {departmentList.length > 0 ? (
                                    <DonutWithLegend
                                        entries={departmentStatusEntries}
                                        centerLabel="Departments"
                                    />
                                ) : (
                                    <div style={styles.emptyState}>No departments available.</div>
                                )}
                            </Panel>

                            <Panel
                                title="Recent Activity by Module"
                                meta={
                                    recentActivity.length > 0
                                        ? `Total: ${recentActivity.length}`
                                        : undefined
                                }
                            >
                                {activityByModule.length > 0 ? (
                                    <DonutWithLegend entries={activityByModule} centerLabel="Activities" />
                                ) : (
                                    <div style={styles.emptyState}>No recent activity.</div>
                                )}
                            </Panel>
                        </div>

                        {/* =====================================================
                            STATUS DETAILS (value + share + progress bar)
                        ===================================================== */}

                        <div className="ta-details-grid" style={styles.detailsGrid}>
                            <div style={styles.panel}>
                                <div className="ta-panel-header" style={styles.panelHeader}>
                                    <h2 className="ta-panel-title" style={styles.panelTitle}>
                                        Budget Summary
                                    </h2>
                                    <span style={styles.panelMeta}>
                                        Share of allocated budget
                                    </span>
                                </div>

                                {budgetRows.map((row, index) => (
                                    <DetailRow
                                        key={row.label}
                                        label={row.label}
                                        value={formatCurrency(row.value)}
                                        pct={row.pct}
                                        color={row.color}
                                        last={index === budgetRows.length - 1}
                                    />
                                ))}
                            </div>

                            <div style={styles.panel}>
                                <div className="ta-panel-header" style={styles.panelHeader}>
                                    <h2 className="ta-panel-title" style={styles.panelTitle}>
                                        User Role Distribution
                                    </h2>
                                    <span style={styles.panelMeta}>Total: {roleTotal}</span>
                                </div>

                                {roleRows.length > 0 ? (
                                    roleRows.map((item, index) => (
                                        <DetailRow
                                            key={item.role}
                                            label={formatRole(item.role)}
                                            value={formatNumber(item.count)}
                                            pct={getPercent(item.count, roleTotal)}
                                            color={CHART_PALETTE[index % CHART_PALETTE.length]}
                                            last={index === roleRows.length - 1}
                                        />
                                    ))
                                ) : (
                                    <div style={{ ...styles.emptyState, minHeight: "auto", padding: "20px" }}>
                                        No data available.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* =====================================================
                            DEPARTMENT OVERVIEW
                        ===================================================== */}

                        <div className="border rounded" style={{ marginBottom: "20px" }}>

                            <div className="ta-panel-header" style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Department Overview</span>
                                <span style={styles.panelMeta}>
                                    {departmentList.length} total
                                </span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: BRAND_PRIMARY }}>
                                            <th className="text-uppercase small fw-semibold py-3 ps-3" style={thBase}>
                                                Department
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Users
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Active Users
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Allocated
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Committed
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Utilized
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Remaining
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visibleDepartments.length > 0 ? (
                                            visibleDepartments.map((department) => (
                                                <tr key={department.id}>
                                                    <td className="ps-3" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        <strong style={{ color: "#2B2B2B" }}>{department.name}</strong>
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily }}>
                                                        {formatNumber(department.users)}
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily }}>
                                                        {formatNumber(department.active_users)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatCurrency(department.budget.allocated)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatCurrency(department.budget.committed)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatCurrency(department.budget.utilized)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatCurrency(department.budget.remaining)}
                                                    </td>

                                                    <td className="text-center">
                                                        <StatusBadge
                                                            variant={department.is_active ? "success" : "secondary"}
                                                            label={department.is_active ? "Active" : "Inactive"}
                                                        />
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="8" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No departments available.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <TableFooter
                                totalCount={departmentList.length}
                                page={safeDeptPage}
                                setPage={setDeptPage}
                                itemLabel="departments"
                            />
                        </div>

                        {/* =====================================================
                            RECENT ACTIVITY
                            Columns: Module (+ action), Description, User, Date
                        ===================================================== */}

                        <div className="border rounded">

                            <div className="ta-panel-header" style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Recent Activity</span>
                                <span style={styles.panelMeta}>
                                    {recentActivity.length} total
                                </span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: BRAND_PRIMARY }}>
                                            <th className="text-uppercase small fw-semibold py-3 ps-3" style={thBase}>
                                                Module
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: BRAND_PRIMARY, color: "var(--brand-primary-foreground)", fontFamily }}>
                                                Description
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
                                                User
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={thBase}>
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
                                                        {activity.description || "-"}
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

                            <TableFooter
                                totalCount={recentActivity.length}
                                page={safeActivityPage}
                                setPage={setActivityPage}
                                itemLabel="activities"
                            />
                        </div>

                    </div>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default Dashboard;

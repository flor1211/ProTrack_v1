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
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
    Wallet,
    PiggyBank,
    Percent,
    ClipboardList,
    FileClock,
    ReceiptText,
    Users,
    UserCheck,
} from "lucide-react";

import DepartmentLayout from "../../layouts/DepartmentLayout";
import PageHeader from "../../components/department/PageHeader";

import {
    getDepartmentDashboard,
    getFiscalYears,
} from "../../services/dashboardService";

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

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const CHART_PRIMARY = "#8B0000";
const CHART_PRIMARY_DARK = "#6e0000";
const MAROON_BRICK = "#A52A2A";
const MAROON_FIREBRICK = "#B22222";
const MAROON_ROSE = "#C97B7F";
const MAROON_DEEP = "#4A0404";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* Distinct palette retained for status/category charts. */
const CHART_PALETTE = [
    CHART_PRIMARY,
    MAROON_BRICK,
    MAROON_FIREBRICK,
    MAROON_ROSE,
    CHART_PRIMARY_DARK,
    MAROON_DEEP,
];

const BUDGET_COLORS = [
    CHART_PRIMARY,
    MAROON_BRICK,
    MAROON_FIREBRICK,
    MAROON_ROSE,
    CHART_PRIMARY_DARK,
];

const getTenantPrimaryColor = () =>
    getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || CHART_PRIMARY;

const colorWithAlpha = (color, alpha) => {
    const hex = color.replace("#", "");
    const normalized = hex.length === 3 ? hex.split("").map((part) => part + part).join("") : hex;
    const value = Number.parseInt(normalized, 16);
    if (!Number.isFinite(value)) return `rgba(139, 0, 0, ${alpha})`;
    return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
};

/* =========================================================
   FORMAT HELPERS
========================================================= */

const fullCurrencyFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    notation: "compact",
    maximumFractionDigits: 1,
});

const formatCurrency = (value) =>
    fullCurrencyFormatter.format(Number(value || 0));

const formatCompactCurrency = (value) =>
    compactCurrencyFormatter.format(Number(value || 0));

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

const ResponsiveStyles = () => (
    <style>{`
        .dd-container {
            container-type: inline-size;
            container-name: dd;
        }

        @container dd (max-width: 900px) {
            .dd-page {
                padding: 0 4px;
            }
            .dd-card-grid {
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 12px !important;
            }
            .dd-stat-card {
                padding: 14px 16px !important;
            }
            .dd-stat-value {
                font-size: 22px !important;
            }
            .dd-chart-grid {
                grid-template-columns: 1fr !important;
            }
            .dd-panel-header {
                padding: 14px 16px !important;
            }
            .dd-panel-title {
                font-size: 15px !important;
            }
        }

        @container dd (max-width: 480px) {
            .dd-card-grid {
                grid-template-columns: 1fr !important;
                gap: 10px !important;
            }
            .dd-stat-card {
                padding: 12px !important;
                border-radius: 10px !important;
            }
            .dd-stat-value {
                font-size: 19px !important;
            }
        }
    `}</style>
);

/* ---------- Badge colors (matches Purchase Request List's badge system) ---------- */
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
            return "success";
        case "REJECTED":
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

    filterLabel: {
        display: "block",
        marginBottom: 0,
        fontWeight: 700,
        fontSize: "12px",
        letterSpacing: "0.4px",
        textTransform: "uppercase",
        color: CRIMSON,
        fontFamily,
    },
    select: {
        height: "40px",
        minWidth: "200px",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        color: "#3A3A3A",
        fontFamily,
        fontSize: "14px",
        backgroundColor: "#ffffff",
        outline: "none",
    },

    /* ---------- Department summary ---------- */
    deptPanel: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
        marginBottom: "20px",
    },
    deptTopRow: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        flexWrap: "wrap",
    },
    deptFilter: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "10px",
        whiteSpace: "nowrap",
    },
    deptName: {
        margin: 0,
        fontSize: "1.1rem",
        fontWeight: 700,
        color: "#1F2329",
        fontFamily,
    },
    deptDesc: {
        margin: "4px 0 0",
        fontSize: "13.5px",
        color: MUTED,
        lineHeight: 1.5,
        fontFamily,
    },
    deptMetaRow: {
        display: "flex",
        flexWrap: "wrap",
        gap: "24px",
        borderTop: `1px solid ${BORDER}`,
        marginTop: "14px",
        paddingTop: "14px",
    },
    deptMetaItem: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "13.5px",
        color: "#374151",
        fontFamily,
    },

    /* ---------- KPI cards (sized/formatted to match Purchase Request List) ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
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
        color: CRIMSON,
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

    /* ---------- Budget breakdown tiles ---------- */
    budgetTileGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
        gap: "12px",
        marginBottom: "20px",
    },
    budgetTile: {
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        padding: "12px 14px",
        backgroundColor: "#ffffff",
    },
    budgetTileLabel: {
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
    budgetTileValue: {
        marginTop: "6px",
        fontSize: "16px",
        fontWeight: 800,
        color: INK,
        fontFamily,
    },
    budgetTileNote: {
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

/* =========================================================
   SHARED CHART OPTIONS
========================================================= */

const tooltipBase = {
    padding: 10,
    cornerRadius: 8,
    titleFont: { family: fontFamily, size: 12 },
    bodyFont: { family: fontFamily, size: 12 },
};

const buildBarOptions = (tooltipLabel) => ({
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
                callback: (value) => formatCompactCurrency(value),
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

/* =========================================================
   CHART COMPONENTS
========================================================= */

const Panel = ({ title, meta, children, bodyStyle, style }) => (
    <div style={{ ...styles.panel, ...style }}>
        <div className="dd-panel-header" style={styles.panelHeader}>
            <h2 className="dd-panel-title" style={styles.panelTitle}>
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

/* Line chart that prints the value above every point. */
const LineChartWithLabels = ({ data, options }) => {
    const plugin = useMemo(
        () => ({
            id: "pointValueLabels",
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                const meta = chart.getDatasetMeta(0);
                const values = chart.data.datasets[0].data;

                ctx.save();
                ctx.textAlign = "center";
                ctx.textBaseline = "alphabetic";
                ctx.font = `700 12px ${fontFamily}`;
                ctx.fillStyle = INK;

                meta.data.forEach((point, index) => {
                    ctx.fillText(String(values[index]), point.x, point.y - 10);
                });

                ctx.restore();
            },
        }),
        []
    );

    return <Line data={data} options={options} plugins={[plugin]} />;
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

const Dashboard = () => {

    const { showAlert } = useAlert();

    const [dashboard, setDashboard] = useState(null);
    const [fiscalYears, setFiscalYears] = useState([]);
    const [selectedFiscalYear, setSelectedFiscalYear] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [ppmpPage, setPpmpPage] = useState(1);
    const [prPage, setPrPage] = useState(1);

    const loadFiscalYears = async () => {
        try {
            const response = await getFiscalYears();

            const years = response.data?.data || response.data || [];

            setFiscalYears(years);

            // Select active fiscal year by default
            const activeYear = years.find(
                (year) => year.is_active
            );

            if (activeYear) {
                setSelectedFiscalYear(activeYear.year);
            }
        } catch (err) {
            console.error("Failed to load fiscal years:", err);

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load fiscal years. Please try again."
            })
        }
    };

    const loadDashboard = async (fiscalYear = "") => {
        try {
            setLoading(true);
            setError("");

            const response = await getDepartmentDashboard(
                fiscalYear
            );

            setDashboard(response.data.data);
        } catch (err) {
            console.error(
                "Failed to load department dashboard:",
                err
            );

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load dashboard. Please try again."
            })
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFiscalYears();
    }, []);

    useEffect(() => {
        if (selectedFiscalYear) {
            loadDashboard(selectedFiscalYear);
        }
    }, [selectedFiscalYear]);

    useEffect(() => {
        setPpmpPage(1);
        setPrPage(1);
    }, [dashboard]);

    if (loading && !dashboard) {
        return (
            <DepartmentLayout>
                <ResponsiveStyles />
                <div className="dd-container">
                    <div className="dd-page" style={styles.page}>
                        <PageHeader
                            title="Department Dashboard"
                            subtitle="Loading dashboard..."
                        />

                        <div style={styles.stateWrap}>
                            <div className="spinner-border" style={{ color: CRIMSON }} />
                        </div>
                    </div>
                </div>
            </DepartmentLayout>
        );
    }


    if (error && !dashboard) {
        return (
            <DepartmentLayout>
                <ResponsiveStyles />
                <div className="dd-container">
                    <div className="dd-page" style={styles.page}>
                        <PageHeader
                            title="Department Dashboard"
                            subtitle="Department overview"
                        />

                        <div style={styles.errorPanel}>
                            <p style={{ margin: 0 }}>{error}</p>

                            <button
                                style={styles.retryBtn}
                                onClick={() =>
                                    loadDashboard(selectedFiscalYear)
                                }
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </DepartmentLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        department,
        fiscal_year,
        budget,
        ppmp,
        purchase_requests,
        recent,
    } = dashboard;

    /* =====================================================
       BUDGET OVERVIEW (values + % of allocated budget)
    ===================================================== */

    const allocated = Number(budget.allocated || 0);

    const budgetItems = [
        {
            label: "Allocated",
            value: allocated,
            note: "Total budget",
            pct: allocated > 0 ? 100 : 0,
        },
        {
            label: "PPMP Committed",
            value: Number(budget.committed || 0),
            note: "of allocated",
            pct: getPercent(budget.committed, allocated),
        },
        {
            label: "PO Committed",
            value: Number(budget.po_committed || 0),
            note: "of allocated",
            pct: getPercent(budget.po_committed, allocated),
        },
        {
            label: "Utilized",
            value: Number(budget.utilized || 0),
            note: "of allocated",
            pct: getPercent(budget.utilized, allocated),
        },
        {
            label: "Remaining",
            value: Number(budget.remaining || 0),
            note: "of allocated",
            pct: getPercent(budget.remaining, allocated),
        },
    ];

    const budgetChartData = {
        labels: budgetItems.map((item) => item.label),
        datasets: [
            {
                label: "Budget",
                data: budgetItems.map((item) => item.value),
                backgroundColor: BUDGET_COLORS,
                borderRadius: 6,
                maxBarThickness: 56,
            },
        ],
    };

    const budgetBarLabels = budgetItems.map((item) => ({
        primary: formatCompactCurrency(item.value),
        secondary: formatPercent(item.pct),
    }));

    const budgetOptions = buildBarOptions(
        (context) =>
            ` ${formatCurrency(context.parsed.y)} • ${formatPercent(
                getPercent(context.parsed.y, allocated)
            )} of allocated`
    );

    /* =====================================================
       PPMP STATUS (count + % of all PPMPs)
    ===================================================== */

    const ppmpStatuses = Object.keys(ppmp.by_status || {});

    const ppmpStatusEntries = ppmpStatuses.map((status, index) => ({
        label: formatStatus(status),
        value: Number(ppmp.by_status[status] || 0),
        color: CHART_PALETTE[index % CHART_PALETTE.length],
    }));

    /* =====================================================
       PPMP BUDGET BY STATUS (value + % of total PPMP budget)
    ===================================================== */

    const ppmpBudgetRows = (ppmp.budget_by_status || []).map((item) => ({
        label: formatStatus(item.status),
        value: Number(item.total_budget || 0),
    }));

    const ppmpBudgetTotal = ppmpBudgetRows.reduce(
        (sum, row) => sum + row.value,
        0
    );

    const ppmpBudgetChartData = {
        labels: ppmpBudgetRows.map((row) => row.label),
        datasets: [
            {
                label: "PPMP Budget",
                data: ppmpBudgetRows.map((row) => row.value),
                backgroundColor: getTenantPrimaryColor(),
                borderRadius: 6,
                maxBarThickness: 56,
            },
        ],
    };

    const ppmpBudgetBarLabels = ppmpBudgetRows.map((row) => ({
        primary: formatCompactCurrency(row.value),
        secondary: formatPercent(getPercent(row.value, ppmpBudgetTotal)),
    }));

    const ppmpBudgetOptions = buildBarOptions(
        (context) =>
            ` ${formatCurrency(context.parsed.y)} • ${formatPercent(
                getPercent(context.parsed.y, ppmpBudgetTotal)
            )} of total PPMP budget`
    );

    /* =====================================================
       PURCHASE REQUEST STATUS (count + % of all PRs)
    ===================================================== */

    const prStatuses = Object.keys(purchase_requests.by_status || {});

    const prStatusEntries = prStatuses.map((status, index) => ({
        label: formatStatus(status),
        value: Number(purchase_requests.by_status[status] || 0),
        color: CHART_PALETTE[index % CHART_PALETTE.length],
    }));

    /* =====================================================
       MONTHLY PURCHASE REQUESTS (value on every point)
    ===================================================== */

    const prTrend = purchase_requests.monthly_trend || [];

    const prTrendTotal = prTrend.reduce(
        (sum, item) => sum + Number(item.count || 0),
        0
    );

    const prTrendChartData = {
        labels: prTrend.map((item) => item.month),

        datasets: [
            {
                label: "Purchase Requests",
                data: prTrend.map(
                    (item) => item.count
                ),
                tension: 0.35,
                borderColor: getTenantPrimaryColor(),
                backgroundColor: colorWithAlpha(getTenantPrimaryColor(), 0.08),
                pointBackgroundColor: getTenantPrimaryColor(),
                pointRadius: 4,
                fill: true,
            },
        ],
    };

    const prTrendOptions = {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 24 } },
        plugins: {
            legend: { display: false },
            tooltip: {
                ...tooltipBase,
                callbacks: {
                    label: (context) =>
                        ` ${context.parsed.y} purchase request${context.parsed.y === 1 ? "" : "s"
                        } • ${formatPercent(
                            getPercent(context.parsed.y, prTrendTotal)
                        )} of total`,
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
                    font: { family: fontFamily, size: 11 },
                    color: MUTED,
                    precision: 0,
                },
                grid: { color: "#f1efe9" },
            },
        },
    };

    const summaryCards = [
        {
            label: "ALLOCATED BUDGET",
            value: formatCurrency(budget.allocated),
            subtext: "This fiscal year",
            icon: Wallet,
        },
        // {
        //     label: "PPMP COMMITTED",
        //     value: formatCurrency(budget.committed),
        //     subtext: "Approved PPMP planning",
        //     icon: ClipboardList,
        // },
        {
            label: "REMAINING BUDGET",
            value: formatCurrency(budget.remaining),
            subtext: "Available for PPMP planning",
            icon: PiggyBank,
        },
        // {
        //     label: "BUDGET UTILIZATION",
        //     value: `${budget.utilization_percentage}%`,
        //     subtext: "Of total allocation",
        //     icon: Percent,
        // },
        {
            label: "TOTAL PPMP",
            value: ppmp.total,
            subtext: "All records",
            icon: ClipboardList,
        },
        {
            label: "PENDING PPMP",
            value: ppmp.pending_review,
            subtext: "Awaiting review",
            icon: FileClock,
        },
        {
            label: "PURCHASE REQUESTS",
            value: purchase_requests.total,
            subtext: "All records",
            icon: ReceiptText,
        },
    ];

    const recentPpmps = recent.ppmps || [];
    const ppmpPageCount = Math.max(1, Math.ceil(recentPpmps.length / RECENT_PAGE_SIZE));
    const safePpmpPage = Math.min(ppmpPage, ppmpPageCount);
    const visiblePpmps = recentPpmps.slice(
        (safePpmpPage - 1) * RECENT_PAGE_SIZE,
        safePpmpPage * RECENT_PAGE_SIZE
    );

    const recentPurchaseRequests = recent.purchase_requests || [];
    const prPageCount = Math.max(1, Math.ceil(recentPurchaseRequests.length / RECENT_PAGE_SIZE));
    const safePrPage = Math.min(prPage, prPageCount);
    const visiblePurchaseRequests = recentPurchaseRequests.slice(
        (safePrPage - 1) * RECENT_PAGE_SIZE,
        safePrPage * RECENT_PAGE_SIZE
    );

    return (
        <DepartmentLayout>
            <ResponsiveStyles />
            <div className="dd-container">
                <div className="dd-page" style={styles.page}>

                    <PageHeader
                        title="Department Dashboard"
                        subtitle={`${department.name} • Fiscal Year ${fiscal_year.year}`}
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            DEPARTMENT SUMMARY (with Fiscal Year filter)
                        ===================================================== */}

                        <div style={styles.deptPanel}>
                            <div style={styles.deptTopRow}>
                                <div style={{ flex: 1, minWidth: "220px" }}>
                                    <p style={styles.deptName}>{department.name}</p>
                                    <p style={styles.deptDesc}>{department.description}</p>
                                </div>

                                <div style={styles.deptFilter}>
                                    <label htmlFor="fiscal-year" style={styles.filterLabel}>
                                        Fiscal Year
                                    </label>

                                    <select
                                        id="fiscal-year"
                                        value={selectedFiscalYear}
                                        onChange={(e) =>
                                            setSelectedFiscalYear(e.target.value)
                                        }
                                        style={styles.select}
                                    >
                                        {fiscalYears.length === 0 && (
                                            <option value="">
                                                No fiscal years
                                            </option>
                                        )}

                                        {fiscalYears.map((year) => (
                                            <option
                                                key={year.id}
                                                value={year.year}
                                            >
                                                {year.year}
                                                {year.is_active
                                                    ? " (Active)"
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={styles.deptMetaRow}>
                                <div style={styles.deptMetaItem}>
                                    <UserCheck size={16} color={CRIMSON} strokeWidth={2} />
                                    Department Head:&nbsp;
                                    <strong>
                                        {department.department_head?.name}
                                    </strong>
                                </div>

                                <div style={styles.deptMetaItem}>
                                    <Users size={16} color={CRIMSON} strokeWidth={2} />
                                    {department.total_users} users
                                    &nbsp;•&nbsp;{department.active_users} active
                                </div>
                            </div>
                        </div>

                        {/* =====================================================
                            KPI CARDS
                        ===================================================== */}

                        <div className="dd-card-grid" style={styles.cardGrid}>
                            {summaryCards.map(({ label, value, subtext, icon: Icon }) => (
                                <div key={label} className="dd-stat-card" style={styles.statCard}>
                                    <div style={styles.statHeader}>
                                        <Icon size={16} color={CRIMSON} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="dd-stat-value" style={styles.statValue}>
                                            {value}
                                        </p>
                                        <p style={styles.statSubtext}>{subtext}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            BUDGET OVERVIEW
                        ===================================================== */}

                        <Panel
                            title="Budget Overview"
                            meta={`Percentages are based on the ${formatCompactCurrency(allocated)} allocated budget`}
                            style={{ marginBottom: "20px" }}
                        >
                            {allocated > 0 ? (
                                <>
                                    <div style={styles.budgetTileGrid}>
                                        {budgetItems.map((item, index) => (
                                            <div key={item.label} style={styles.budgetTile}>
                                                <div style={styles.budgetTileLabel}>
                                                    <span
                                                        style={{
                                                            width: "8px",
                                                            height: "8px",
                                                            borderRadius: "2px",
                                                            backgroundColor: BUDGET_COLORS[index],
                                                        }}
                                                    />
                                                    {item.label}
                                                </div>

                                                <div style={styles.budgetTileValue}>
                                                    {formatCurrency(item.value)}
                                                </div>

                                                <div style={styles.budgetTileNote}>
                                                    {index === 0
                                                        ? item.note
                                                        : `${formatPercent(item.pct)} ${item.note}`}
                                                </div>

                                                <div style={styles.progressTrack}>
                                                    <div
                                                        style={{
                                                            width: `${Math.min(item.pct, 100)}%`,
                                                            height: "100%",
                                                            backgroundColor: BUDGET_COLORS[index],
                                                            borderRadius: "999px",
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div style={styles.chartBox}>
                                        <BarChartWithLabels
                                            data={budgetChartData}
                                            options={budgetOptions}
                                            labels={budgetBarLabels}
                                        />
                                    </div>
                                </>
                            ) : (
                                <div style={styles.emptyState}>
                                    No budget has been allocated for this fiscal year.
                                </div>
                            )}
                        </Panel>

                        {/* =====================================================
                            PPMP CHARTS
                        ===================================================== */}

                        <div className="dd-chart-grid" style={styles.chartGrid}>
                            <Panel
                                title="PPMP Status"
                                meta="Count and share of all PPMPs"
                            >
                                {ppmpStatusEntries.length > 0 ? (
                                    <DonutWithLegend
                                        entries={ppmpStatusEntries}
                                        centerLabel="Total PPMPs"
                                    />
                                ) : (
                                    <div style={styles.emptyState}>No PPMP data available.</div>
                                )}
                            </Panel>

                            <Panel
                                title="PPMP Budget by Status"
                                meta={
                                    ppmpBudgetRows.length > 0
                                        ? `Total: ${formatCompactCurrency(ppmpBudgetTotal)}`
                                        : undefined
                                }
                            >
                                {ppmpBudgetRows.length > 0 ? (
                                    <div style={styles.chartBox}>
                                        <BarChartWithLabels
                                            data={ppmpBudgetChartData}
                                            options={ppmpBudgetOptions}
                                            labels={ppmpBudgetBarLabels}
                                        />
                                    </div>
                                ) : (
                                    <div style={styles.emptyState}>No PPMP budget data available.</div>
                                )}
                            </Panel>
                        </div>

                        {/* =====================================================
                            PURCHASE REQUEST CHARTS
                        ===================================================== */}

                        <div className="dd-chart-grid" style={styles.chartGrid}>
                            <Panel
                                title="Purchase Request Status"
                                meta="Count and share of all purchase requests"
                            >
                                {prStatusEntries.length > 0 ? (
                                    <DonutWithLegend
                                        entries={prStatusEntries}
                                        centerLabel="Total PRs"
                                    />
                                ) : (
                                    <div style={styles.emptyState}>No purchase requests available.</div>
                                )}
                            </Panel>

                            <Panel
                                title="Monthly Purchase Requests"
                                meta={
                                    prTrend.length > 0
                                        ? `Total: ${prTrendTotal}`
                                        : undefined
                                }
                            >
                                {prTrend.length > 0 ? (
                                    <div style={styles.chartBox}>
                                        <LineChartWithLabels
                                            data={prTrendChartData}
                                            options={prTrendOptions}
                                        />
                                    </div>
                                ) : (
                                    <div style={styles.emptyState}>No monthly purchase request data available.</div>
                                )}
                            </Panel>
                        </div>

                        {/* =====================================================
                            RECENT PPMPs
                            (table sizing/format matches Purchase Request List)
                        ===================================================== */}

                        <div className="border rounded" style={{ marginBottom: "20px", borderColor: `${BORDER} !important` }}>
                            <div style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Recent PPMPs</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Fiscal Year
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Status
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Budget
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Created
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visiblePpmps.length > 0 ? (
                                            visiblePpmps.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="ps-3" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        <strong style={{ color: "#2B2B2B" }}>
                                                            {item.fiscal_year}
                                                        </strong>
                                                        <div style={styles.rowSubtext}>PPMP</div>
                                                    </td>

                                                    <td className="text-center">
                                                        <StatusBadge
                                                            status={item.status}
                                                            label={formatStatus(item.status)}
                                                        />
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(item.total_budget)}
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatDate(item.created_at)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No recent PPMPs.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center px-3 py-3">
                                <span className="small text-muted" style={{ fontFamily }}>
                                    Showing {recentPpmps.length === 0 ? 0 : (safePpmpPage - 1) * RECENT_PAGE_SIZE + 1}-
                                    {Math.min(safePpmpPage * RECENT_PAGE_SIZE, recentPpmps.length)} of {recentPpmps.length} PPMPs
                                </span>
                                <nav>
                                    <ul className="pagination pagination-sm mb-0">
                                        <li className={`page-item ${safePpmpPage === 1 ? "disabled" : ""}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => setPpmpPage((prev) => Math.max(prev - 1, 1))}
                                            >
                                                ‹
                                            </button>
                                        </li>
                                        {Array.from({ length: ppmpPageCount }, (_, index) => (
                                            <li className={`page-item ${safePpmpPage === index + 1 ? "active" : ""}`} key={index + 1}>
                                                <button
                                                    className="page-link"
                                                    style={safePpmpPage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON } : {}}
                                                    onClick={() => setPpmpPage(index + 1)}
                                                >
                                                    {index + 1}
                                                </button>
                                            </li>
                                        ))}
                                        <li className={`page-item ${safePpmpPage === ppmpPageCount ? "disabled" : ""}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => setPpmpPage((prev) => Math.min(prev + 1, ppmpPageCount))}
                                            >
                                                ›
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        </div>

                        {/* =====================================================
                            RECENT PURCHASE REQUESTS
                            (table sizing/format matches Purchase Request List)
                        ===================================================== */}

                        <div className="border rounded">
                            <div style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Recent Purchase Requests</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                PR Number
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, fontFamily }}
                                            >
                                                Purpose
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Status
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Amount
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ color: "var(--brand-primary-foreground)", backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Created
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visiblePurchaseRequests.length > 0 ? (
                                            visiblePurchaseRequests.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="ps-3" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        <strong style={{ color: "#2B2B2B" }}>
                                                            {item.pr_number}
                                                        </strong>
                                                        <div style={styles.rowSubtext}>Purchase Request</div>
                                                    </td>

                                                    <td style={{ fontFamily }}>
                                                        {item.purpose}
                                                    </td>

                                                    <td className="text-center">
                                                        <StatusBadge
                                                            status={item.status}
                                                            label={formatStatus(item.status)}
                                                        />
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(item.total_amount)}
                                                    </td>

                                                    <td className="text-center" style={{ fontFamily, whiteSpace: "nowrap" }}>
                                                        {formatDate(item.created_at)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No recent purchase requests.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="d-flex justify-content-between align-items-center px-3 py-3">
                                <span className="small text-muted" style={{ fontFamily }}>
                                    Showing {recentPurchaseRequests.length === 0 ? 0 : (safePrPage - 1) * RECENT_PAGE_SIZE + 1}-
                                    {Math.min(safePrPage * RECENT_PAGE_SIZE, recentPurchaseRequests.length)} of {recentPurchaseRequests.length} purchase requests
                                </span>
                                <nav>
                                    <ul className="pagination pagination-sm mb-0">
                                        <li className={`page-item ${safePrPage === 1 ? "disabled" : ""}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => setPrPage((prev) => Math.max(prev - 1, 1))}
                                            >
                                                ‹
                                            </button>
                                        </li>
                                        {Array.from({ length: prPageCount }, (_, index) => (
                                            <li className={`page-item ${safePrPage === index + 1 ? "active" : ""}`} key={index + 1}>
                                                <button
                                                    className="page-link"
                                                    style={safePrPage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON } : {}}
                                                    onClick={() => setPrPage(index + 1)}
                                                >
                                                    {index + 1}
                                                </button>
                                            </li>
                                        ))}
                                        <li className={`page-item ${safePrPage === prPageCount ? "disabled" : ""}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => setPrPage((prev) => Math.min(prev + 1, prPageCount))}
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
        </DepartmentLayout>
    );
};

export default Dashboard;

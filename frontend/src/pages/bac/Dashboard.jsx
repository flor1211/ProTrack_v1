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
   Matches Department Dashboard / Purchase Request List palette
   so every module reads as one product.
============================================================ */
const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const MAROON_BRICK = "#A52A2A";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* =========================================================
   FORMAT HELPERS
========================================================= */

const fullCurrencyFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
});

const formatCurrency = (value) =>
    fullCurrencyFormatter.format(Number(value || 0));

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
            .bac-panel-header {
                padding: 14px 16px !important;
            }
            .bac-panel-title {
                font-size: 15px !important;
            }
        }

        @container bac (max-width: 480px) {
            .bac-card-grid {
                grid-template-columns: 1fr !important;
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

    /* ---------- KPI cards (matches Dept Dashboard stat cards) ---------- */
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

    /* ---------- Status details rows ---------- */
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
        color: "var(--brand-primary-foreground)",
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

/* Count-based bar options (whole numbers on the y-axis, room on top for labels). */
const buildCountBarOptions = (noun, total) => ({
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 42 } },
    plugins: {
        legend: { display: false },
        tooltip: {
            ...tooltipBase,
            callbacks: {
                label: (context) =>
                    ` ${context.parsed.y} ${noun}${context.parsed.y === 1 ? "" : "s"} • ${formatPercent(
                        getPercent(context.parsed.y, total)
                    )} of total`,
            },
        },
    },
    scales: {
        x: {
            ticks: {
                font: { family: fontFamily, size: 12 },
                color: "#374151",
                maxRotation: 0,
                minRotation: 0,
                autoSkip: false,
            },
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
});

/* Builds chart data + above-bar labels (count and share) from [{ status, count }]. */
const buildCountChart = (items, datasetLabel, color) => {
    const rows = (items || []).map((item) => ({
        label: formatStatus(item.status),
        value: Number(item.count || 0),
    }));

    const total = rows.reduce((sum, row) => sum + row.value, 0);

    return {
        rows,
        total,
        data: {
            labels: rows.map((row) => row.label),
            datasets: [
                {
                    label: datasetLabel,
                    data: rows.map((row) => row.value),
                    backgroundColor: color,
                    borderRadius: 6,
                    maxBarThickness: 56,
                },
            ],
        },
        labels: rows.map((row) => ({
            primary: String(row.value),
            secondary: formatPercent(getPercent(row.value, total)),
        })),
    };
};

/* Keeps the latest props available to plugins that are created only once. */
const useLatest = (value) => {
    const ref = useRef(value);
    ref.current = value;
    return ref;
};

/* =========================================================
   CHART / PANEL COMPONENTS
========================================================= */

const Panel = ({ title, meta, children, bodyStyle, style }) => (
    <div style={{ ...styles.panel, ...style }}>
        <div className="bac-panel-header" style={styles.panelHeader}>
            <h2 className="bac-panel-title" style={styles.panelTitle}>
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

/* ---------- Reusable pagination footer (matches Dept Dashboard's exactly) ---------- */
const PAGE_SIZE = 10;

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
                                style={safePage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON, color: "var(--brand-primary-foreground)" } : {}}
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

/* Simple label/value rows used by the Status Details panels. */
const StatusRows = ({ data }) => {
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
                ...styles.statusRow,
                borderBottom: index === entries.length - 1 ? "none" : styles.statusRow.borderBottom,
            }}
        >
            <span style={styles.statusRowLabel}>{formatStatus(status)}</span>
            <span style={styles.statusRowValue}>{count}</span>
        </div>
    ));
};

const sumValues = (data) =>
    Object.values(data || {}).reduce((sum, value) => sum + Number(value || 0), 0);

const Dashboard = () => {
    const chartPrimary = getComputedStyle(document.documentElement).getPropertyValue("--brand-primary").trim() || "#8B0000";

    const { showAlert } = useAlert();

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

            const message =
                err?.response?.data?.message ||
                "Failed to load BAC member dashboard. Please try again.";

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
        setEvalPage(1);
    }, [dashboard]);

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

    /* =====================================================
       PURCHASE REQUEST STATUS (count + % of all PRs)
    ===================================================== */

    const prChart = buildCountChart(
        charts.purchase_request_status,
        "Purchase Requests",
        chartPrimary
    );

    const prChartOptions = buildCountBarOptions("purchase request", prChart.total);

    /* =====================================================
       QUOTATION STATUS (count + % of all quotations)
    ===================================================== */

    const quotationChart = buildCountChart(
        charts.quotation_status,
        "Quotations",
        MAROON_BRICK
    );

    const quotationChartOptions = buildCountBarOptions("quotation", quotationChart.total);

    /* =====================================================
       KPI CARDS
    ===================================================== */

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

    /* =====================================================
       PAGINATION SLICES
    ===================================================== */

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

    const prDetailsTotal = sumValues(purchase_requests);
    const quotationDetailsTotal = sumValues(quotations);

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
                            STATUS CHARTS — Purchase Requests / Quotations
                        ===================================================== */}

                        <div className="bac-chart-grid" style={styles.chartGrid}>
                            <Panel
                                title="Purchase Request Status"
                                meta={
                                    prChart.rows.length > 0
                                        ? `Total: ${prChart.total}`
                                        : undefined
                                }
                            >
                                {prChart.rows.length > 0 ? (
                                    <div style={styles.chartBox}>
                                        <BarChartWithLabels
                                            data={prChart.data}
                                            options={prChartOptions}
                                            labels={prChart.labels}
                                        />
                                    </div>
                                ) : (
                                    <div style={styles.emptyState}>No purchase request data available.</div>
                                )}
                            </Panel>

                            <Panel
                                title="Quotation Status"
                                meta={
                                    quotationChart.rows.length > 0
                                        ? `Total: ${quotationChart.total}`
                                        : undefined
                                }
                            >
                                {quotationChart.rows.length > 0 ? (
                                    <div style={styles.chartBox}>
                                        <BarChartWithLabels
                                            data={quotationChart.data}
                                            options={quotationChartOptions}
                                            labels={quotationChart.labels}
                                        />
                                    </div>
                                ) : (
                                    <div style={styles.emptyState}>No quotation data available.</div>
                                )}
                            </Panel>
                        </div>

                        {/* =====================================================
                            STATUS DETAILS
                        ===================================================== */}

                        <div className="bac-chart-grid" style={styles.chartGrid}>
                            <Panel
                                title="Purchase Requests"
                                meta={`Total: ${prDetailsTotal}`}
                                bodyStyle={{ padding: 0 }}
                            >
                                <StatusRows data={purchase_requests} />
                            </Panel>

                            <Panel
                                title="Quotations"
                                meta={`Total: ${quotationDetailsTotal}`}
                                bodyStyle={{ padding: 0 }}
                            >
                                <StatusRows data={quotations} />
                            </Panel>
                        </div>

                        {/* =====================================================
                            RECENT BAC ACTIVITY
                            (table sizing/format matches Purchase Request List)
                            Column order: Date, Module, Description, User, Status
                        ===================================================== */}

                        <div className="border rounded" style={{ marginBottom: "20px" }}>
                            <div style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Recent BAC Activity</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3 "
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Date
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Module
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 "
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", fontFamily }}
                                            >
                                                Description
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 "
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                User
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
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
                                                        <div style={styles.rowSubtext}>BAC Activity</div>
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
                            (table sizing/format matches Purchase Request List)
                        ===================================================== */}

                        <div className="border rounded">
                            <div style={styles.panelHeader}>
                                <span style={styles.panelTitle}>Evaluation Queue</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 ps-3 "
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Quotation
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 "
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                RFQ
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 "
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", fontFamily }}
                                            >
                                                Supplier
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Total Amount
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Status
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-center"
                                                style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", fontFamily }}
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
                                                        <div style={styles.rowSubtext}>Quotation</div>
                                                    </td>

                                                    <td style={{ fontFamily }}>{item.rfq_number}</td>

                                                    <td style={{ fontFamily }}>{item.supplier || "Unknown"}</td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(item.total_amount)}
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

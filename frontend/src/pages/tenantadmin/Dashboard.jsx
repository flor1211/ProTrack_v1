import { useEffect, useState } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

import {
    Users,
    UserCheck,
    Building2,
    CalendarRange,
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
   Matches Department / Supplier / BAC Dashboard palette so
   every module reads as one product.
============================================================ */
const CRIMSON = "#8B0000";
const CRIMSON_DARK = "#6e0000";
const MAROON_BRICK = "#A52A2A";
const MAROON_ROSE = "#C97B7F";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const CHART_PALETTE = [CRIMSON, MAROON_BRICK, "#B22222", MAROON_ROSE, "#D9A5A8", "#5C1A1A"];

/* ============================================================
   RESPONSIVE STYLES (container queries, same pattern as other dashboards)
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
            .ta-status-grid {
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
                grid-template-columns: repeat(2, 1fr) !important;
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

/* ---------- Badge colors (matches other dashboards' badge system) ---------- */
const badgeColors = {
    secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    info: { bg: "#DBEAFE", color: "#1d4ed8" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const getActionVariant = (action) => {
    const key = (action || "").toUpperCase();
    if (key.includes("RECOMMEND") || key.includes("APPROVE") || key.includes("COMPLETE")) return "success";
    if (key.includes("RETURN")) return "info";
    if (key.includes("REJECT") || key.includes("DELETE")) return "danger";
    if (key.includes("CREATE") || key.includes("SUBMIT") || key.includes("PENDING")) return "warning";
    return "secondary";
};

const StatusBadge = ({ active, label }) => {
    const variant = active ? "success" : "secondary";
    const { bg, color } = badgeColors[variant];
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

const ActionBadge = ({ action }) => {
    const { bg, color } = badgeColors[getActionVariant(action)];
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
            {action}
        </span>
    );
};

const styles = {
    page: { fontFamily },

    /* ---------- Fiscal year info + filter (combined, single row) ---------- */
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
        color: CRIMSON,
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

    sectionTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: CRIMSON,
        margin: "28px 0 14px",
        fontFamily,
    },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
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
    panelBody: {
        padding: "20px",
        height: "320px",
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

    /* ---------- Status details (Budget Summary / User Role Distribution) ---------- */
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

/* ---------- Reusable pagination footer (matches other dashboards exactly) ---------- */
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

    const formatRole = (role) => {
        if (!role) return "Unknown";

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const formatNumber = (value) => Number(value || 0).toLocaleString("en-US");

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });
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
            <TenantAdminLayout>
                <ResponsiveStyles />
                <div className="ta-container">
                    <div className="ta-page" style={styles.page}>
                        <PageHeader
                            title="Tenant Admin Dashboard"
                            subtitle="Loading dashboard..."
                        />

                        <div style={styles.stateWrap}>
                            <div className="spinner-border" style={{ color: CRIMSON }} />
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
        summary,
        fiscal_year,
        users,
        departments,
        budgets,
        recent_activity,
        charts,
    } = dashboard;

    const userRoleChartData = {
        labels: (charts?.user_role_distribution || []).map((item) => formatRole(item.role)),
        datasets: [
            {
                label: "Users",
                data: (charts?.user_role_distribution || []).map((item) => item.count),
                backgroundColor: CHART_PALETTE,
                borderColor: "#ffffff",
                borderWidth: 2,
            },
        ],
    };

    const departmentBudgetChartData = {
        labels: (charts?.department_budget || []).map((item) => item.department),
        datasets: [
            {
                label: "Allocated",
                data: (charts?.department_budget || []).map((item) => item.allocated),
                backgroundColor: CRIMSON,
                borderRadius: 6,
                maxBarThickness: 32,
            },
            {
                label: "Committed",
                data: (charts?.department_budget || []).map((item) => item.committed),
                backgroundColor: MAROON_BRICK,
                borderRadius: 6,
                maxBarThickness: 32,
            },
            {
                label: "Utilized",
                data: (charts?.department_budget || []).map((item) => item.utilized),
                backgroundColor: MAROON_ROSE,
                borderRadius: 6,
                maxBarThickness: 32,
            },
        ],
    };

    // Legends render BELOW each chart (ibaba), not overlapping the panel header above.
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

    const currencyOptions = {
        ...commonOptions,
        scales: {
            x: {
                ticks: { font: { family: fontFamily, size: 12 }, color: MUTED },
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
        },
    };

    // Pie chart has no axes, so it just reuses the common legend-at-bottom options.
    const pieOptions = {
        ...commonOptions,
        plugins: {
            ...commonOptions.plugins,
            tooltip: {
                callbacks: {
                    label: (context) => `${context.label}: ${formatNumber(context.raw)}`,
                },
            },
        },
    };

    const summaryCards = [
        {
            label: "TOTAL USERS",
            value: formatNumber(summary.total_users),
            subtext: "Across the tenant",
            icon: Users,
        },
        {
            label: "ACTIVE USERS",
            value: formatNumber(summary.active_users),
            subtext: "Currently active",
            icon: UserCheck,
        },
        {
            label: "DEPARTMENTS",
            value: formatNumber(summary.total_departments),
            subtext: "All records",
            icon: Building2,
        },
        {
            label: "FISCAL YEARS",
            value: formatNumber(summary.total_fiscal_years),
            subtext: "All records",
            icon: CalendarRange,
        },
    ];

    // Budget Summary rows — mirrors the BAC dashboard's Status Details row pattern.
    const budgetRows = [
        { label: "Allocated", value: formatCurrency(budgets.allocated) },
        { label: "Committed", value: formatCurrency(budgets.committed) },
        { label: "Utilized", value: formatCurrency(budgets.utilized) },
        { label: "Remaining", value: formatCurrency(budgets.remaining) },
    ];

    const roleRows = users?.role_distribution || [];

    const departmentList = departments?.data || [];
    const deptPageCount = Math.max(1, Math.ceil(departmentList.length / PAGE_SIZE));
    const safeDeptPage = Math.min(deptPage, deptPageCount);
    const visibleDepartments = departmentList.slice(
        (safeDeptPage - 1) * PAGE_SIZE,
        safeDeptPage * PAGE_SIZE
    );

    const activityList = recent_activity || [];
    const activityPageCount = Math.max(1, Math.ceil(activityList.length / PAGE_SIZE));
    const safeActivityPage = Math.min(activityPage, activityPageCount);
    const visibleActivity = activityList.slice(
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
                        subtitle="Manage and monitor your organization"
                    />

                    <div style={{ marginTop: "20px" }}>

                        {/* =====================================================
                            FISCAL YEAR — details left, filter right (single panel)
                        ===================================================== */}

                        <div className="ta-fy-panel" style={styles.fyPanel}>
                            <div style={styles.fyInfo}>
                                <p style={styles.fyName}>Fiscal Year {fiscal_year.year}</p>

                                <div style={styles.fyMetaItem}>
                                    <CalendarRange size={16} color={CRIMSON} strokeWidth={2} />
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
                                        <Icon size={16} color={CRIMSON} strokeWidth={2} />
                                        <p style={styles.statLabel}>{label}</p>
                                    </div>

                                    <div style={styles.statValueRow}>
                                        <p className="ta-stat-value" style={styles.statValue}>
                                            {value}
                                        </p>
                                        <p style={styles.statSubtext}>{subtext}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* =====================================================
                            CHARTS
                            Department Budget on the LEFT, User Distribution (pie) on the RIGHT
                        ===================================================== */}

                        <h2 style={styles.sectionTitle}>Overview</h2>

                        <div className="ta-chart-grid" style={styles.chartGrid}>
                            <div style={styles.panel}>
                                <div className="ta-panel-header" style={styles.panelHeader}>
                                    <h2 className="ta-panel-title" style={styles.panelTitle}>
                                        Department Budget
                                    </h2>
                                </div>

                                <div style={styles.panelBody}>
                                    {(charts?.department_budget || []).length > 0 ? (
                                        <Bar data={departmentBudgetChartData} options={currencyOptions} />
                                    ) : (
                                        <div style={styles.emptyState}>No department budget data available.</div>
                                    )}
                                </div>
                            </div>

                            <div style={styles.panel}>
                                <div className="ta-panel-header" style={styles.panelHeader}>
                                    <h2 className="ta-panel-title" style={styles.panelTitle}>
                                        User Distribution
                                    </h2>
                                </div>

                                <div style={styles.panelBody}>
                                    {(charts?.user_role_distribution || []).length > 0 ? (
                                        <Pie data={userRoleChartData} options={pieOptions} />
                                    ) : (
                                        <div style={styles.emptyState}>No user data available.</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* =====================================================
                            STATUS DETAILS — Budget Summary / User Role Distribution
                            (matches BAC Dashboard's Status Details pattern)
                        ===================================================== */}

                        <h2 style={styles.sectionTitle}>Status Details</h2>

                        <div className="ta-status-grid" style={styles.statusGrid}>
                            <div style={styles.panel}>
                                <div className="ta-panel-header" style={styles.panelHeader}>
                                    <h2 className="ta-panel-title" style={styles.panelTitle}>
                                        Budget Summary
                                    </h2>
                                </div>

                                {budgetRows.length === 0 ? (
                                    <div style={{ textAlign: "center", color: MUTED, padding: "24px", fontFamily }}>
                                        No data available.
                                    </div>
                                ) : (
                                    budgetRows.map((row) => (
                                        <div key={row.label} style={styles.statusRow}>
                                            <span style={styles.statusRowLabel}>{row.label}</span>
                                            <span style={styles.statusRowValue}>{row.value}</span>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div style={styles.panel}>
                                <div className="ta-panel-header" style={styles.panelHeader}>
                                    <h2 className="ta-panel-title" style={styles.panelTitle}>
                                        User Role Distribution
                                    </h2>
                                </div>

                                {roleRows.length === 0 ? (
                                    <div style={{ textAlign: "center", color: MUTED, padding: "24px", fontFamily }}>
                                        No data available.
                                    </div>
                                ) : (
                                    roleRows.map((item) => (
                                        <div key={item.role} style={styles.statusRow}>
                                            <span style={styles.statusRowLabel}>{formatRole(item.role)}</span>
                                            <span style={styles.statusRowValue}>{item.count}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* =====================================================
                            DEPARTMENT OVERVIEW
                        ===================================================== */}

                        <div className="border rounded" style={{ marginTop: "28px", marginBottom: "20px", borderColor: `${BORDER} !important` }}>

                            <div className="ta-panel-header" style={styles.panelHeader}>
                                <h2 className="ta-panel-title" style={styles.panelTitle}>
                                    Department Overview
                                </h2>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Department
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Users
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Active Users
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Allocated
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Committed
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Utilized
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Remaining
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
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

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(department.budget.allocated)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(department.budget.committed)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(department.budget.utilized)}
                                                    </td>

                                                    <td className="text-center fw-semibold" style={{ fontFamily }}>
                                                        {formatCurrency(department.budget.remaining)}
                                                    </td>

                                                    <td className="text-center">
                                                        <StatusBadge
                                                            active={department.is_active}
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
                            Column order: Date, Module, Description, User, Status
                            (matches BAC Dashboard's Recent Activity)
                        ===================================================== */}

                        <div className="border rounded">

                            <div className="ta-panel-header" style={styles.panelHeader}>
                                <h2 className="ta-panel-title" style={styles.panelTitle}>
                                    Recent Activity
                                </h2>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Date
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                Module
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, fontFamily }}>
                                                Description
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
                                                User
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}>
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
                                                        {activity.description || "-"}
                                                    </td>

                                                    <td style={{ fontFamily, color: "#374151" }}>
                                                        {activity.user || "Unknown"}
                                                    </td>

                                                    <td className="text-center">
                                                        <ActionBadge action={activity.action} />
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                    No recent activity.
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

                    </div>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default Dashboard;
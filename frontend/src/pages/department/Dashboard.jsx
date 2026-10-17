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

const CRIMSON = "#8B0000";
const CRIMSON_DARK = "#6e0000";
const CRIMSON_SOFT = "#a5434f";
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
                grid-template-columns: repeat(2, 1fr) !important;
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
                grid-template-columns: repeat(2, 1fr) !important;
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

    filterRow: { marginBottom: "20px" },
    filterLabel: {
        display: "block",
        marginBottom: "6px",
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
    deptName: {
        margin: 0,
        fontSize: "1.1rem",
        fontWeight: 700,
        color: "#1F2329",
        fontFamily,
    },
    deptDesc: {
        margin: "4px 0 14px",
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

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        }).format(Number(value || 0));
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

    const budgetChartData = {
        labels: [
            "Allocated",
            "PPMP Committed",
            "PO Committed",
            "Utilized",
            "Remaining",
        ],
        datasets: [
            {
                label: "Budget",
                data: [
                    Number(budget.allocated || 0),
                    Number(budget.committed || 0),
                    Number(budget.po_committed || 0),
                    Number(budget.utilized || 0),
                    Number(budget.remaining || 0),
                ],
                backgroundColor: [
                    CRIMSON,
                    MAROON_BRICK,
                    MAROON_FIREBRICK,
                    MAROON_ROSE,
                    CRIMSON_DARK,
                ],
                borderRadius: 6,
                maxBarThickness: 56,
            },
        ],
    };

    const ppmpStatuses = Object.keys(
        ppmp.by_status || {}
    );

    const ppmpStatusChartData = {
        labels: ppmpStatuses.map(formatStatus),
        datasets: [
            {
                label: "PPMPs",
                data: ppmpStatuses.map(
                    (status) =>
                        ppmp.by_status[status]
                ),
                backgroundColor: CHART_PALETTE,
                borderWidth: 2,
                borderColor: "#ffffff",
            },
        ],
    };

    const ppmpBudgetChartData = {
        labels: (
            ppmp.budget_by_status || []
        ).map((item) =>
            formatStatus(item.status)
        ),

        datasets: [
            {
                label: "PPMP Budget",
                data: (
                    ppmp.budget_by_status || []
                ).map(
                    (item) =>
                        Number(
                            item.total_budget || 0
                        )
                ),
                backgroundColor: CRIMSON,
                borderRadius: 6,
                maxBarThickness: 56,
            },
        ],
    };

    const prStatuses = Object.keys(
        purchase_requests.by_status || {}
    );

    const prStatusChartData = {
        labels: prStatuses.map(formatStatus),

        datasets: [
            {
                label: "Purchase Requests",
                data: prStatuses.map(
                    (status) =>
                        purchase_requests.by_status[
                        status
                        ]
                ),
                backgroundColor: CHART_PALETTE,
                borderWidth: 2,
                borderColor: "#ffffff",
            },
        ],
    };


    const prTrend = purchase_requests.monthly_trend || [];

    const prTrendChartData = {
        labels: prTrend.map((item) => item.month),

        datasets: [
            {
                label: "Purchase Requests",
                data: prTrend.map(
                    (item) => item.count
                ),
                tension: 0.35,
                borderColor: CRIMSON,
                backgroundColor: "rgba(139, 0, 0, 0.08)",
                pointBackgroundColor: CRIMSON,
                pointRadius: 4,
                fill: true,
            },
        ],
    };

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                position: "bottom",
                display: true,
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
                    callback: (value) =>
                        formatCurrency(value),
                },
                grid: { color: "#f1efe9" },
            },
        },
    };

    const countOptions = {
        ...commonOptions,
        scales: {
            x: {
                ticks: { font: { family: fontFamily, size: 12 }, color: MUTED },
                grid: { display: false },
            },
            y: {
                beginAtZero: true,
                ticks: { font: { family: fontFamily, size: 11 }, color: MUTED, precision: 0 },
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
            label: "PO COMMITTED",
            value: formatCurrency(budget.po_committed),
            subtext: "Active purchase orders",
            icon: ReceiptText,
        },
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
                            FISCAL YEAR FILTER
                        ===================================================== */}

                        <div style={styles.filterRow}>
                            <label htmlFor="fiscal-year" style={styles.filterLabel}>
                                Fiscal Year
                            </label>

                            <select
                                id="fiscal-year"
                                value={selectedFiscalYear}
                                onChange={(e) =>
                                    setSelectedFiscalYear(
                                        e.target.value
                                    )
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

                        {/* =====================================================
                            DEPARTMENT SUMMARY
                        ===================================================== */}

                        <div style={styles.deptPanel}>
                            <p style={styles.deptName}>{department.name}</p>
                            <p style={styles.deptDesc}>{department.description}</p>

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

                        <div style={{ ...styles.panel, marginBottom: "20px" }}>
                            <div className="dd-panel-header" style={styles.panelHeader}>
                                <h2 className="dd-panel-title" style={styles.panelTitle}>
                                    Budget Overview
                                </h2>
                            </div>

                            <div style={{ ...styles.panelBody, height: "320px" }}>
                                <Bar data={budgetChartData} options={currencyOptions} />
                            </div>
                        </div>

                        {/* =====================================================
                            PPMP CHARTS
                        ===================================================== */}

                        <div className="dd-chart-grid" style={styles.chartGrid}>
                            <div style={styles.panel}>
                                <div className="dd-panel-header" style={styles.panelHeader}>
                                    <h2 className="dd-panel-title" style={styles.panelTitle}>
                                        PPMP Status
                                    </h2>
                                </div>

                                <div style={styles.panelBody}>
                                    {ppmpStatuses.length > 0 ? (
                                        <Doughnut data={ppmpStatusChartData} options={commonOptions} />
                                    ) : (
                                        <div style={styles.emptyState}>No PPMP data available.</div>
                                    )}
                                </div>
                            </div>

                            <div style={styles.panel}>
                                <div className="dd-panel-header" style={styles.panelHeader}>
                                    <h2 className="dd-panel-title" style={styles.panelTitle}>
                                        PPMP Budget by Status
                                    </h2>
                                </div>

                                <div style={styles.panelBody}>
                                    {ppmp.budget_by_status?.length > 0 ? (
                                        <Bar data={ppmpBudgetChartData} options={currencyOptions} />
                                    ) : (
                                        <div style={styles.emptyState}>No PPMP budget data available.</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* =====================================================
                            PURCHASE REQUEST CHARTS
                        ===================================================== */}

                        <div className="dd-chart-grid" style={styles.chartGrid}>
                            <div style={styles.panel}>
                                <div className="dd-panel-header" style={styles.panelHeader}>
                                    <h2 className="dd-panel-title" style={styles.panelTitle}>
                                        Purchase Request Status
                                    </h2>
                                </div>

                                <div style={styles.panelBody}>
                                    {prStatuses.length > 0 ? (
                                        <Doughnut data={prStatusChartData} options={commonOptions} />
                                    ) : (
                                        <div style={styles.emptyState}>No purchase requests available.</div>
                                    )}
                                </div>
                            </div>

                            <div style={styles.panel}>
                                <div className="dd-panel-header" style={styles.panelHeader}>
                                    <h2 className="dd-panel-title" style={styles.panelTitle}>
                                        Monthly Purchase Requests
                                    </h2>
                                </div>

                                <div style={styles.panelBody}>
                                    <Line data={prTrendChartData} options={countOptions} />
                                </div>
                            </div>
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
                                                className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                Fiscal Year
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
                                                Budget
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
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
                                                className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
                                            >
                                                PR Number
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white"
                                                style={{ backgroundColor: CRIMSON, fontFamily }}
                                            >
                                                Purpose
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
                                                Amount
                                            </th>
                                            <th
                                                className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", fontFamily }}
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
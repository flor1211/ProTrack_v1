import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Wallet,
    TrendingDown,
    Clock,
    Activity,
    Pencil,
    XCircle,
    ArrowLeft,
} from "lucide-react";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";

import EditBudgetModal from "../../../components/tenantadmin/modals/EditBudgetModal";
import CloseDepartmentBudgetModal from "../../../components/tenantadmin/modals/CloseDepartmentBudgetModal";

import { getDepartmentBudgetDetails } from "../../../services/planningService";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const statusStyles = {
    APPROVED: { bg: "#dcf0e3", color: "#145c30" },
    CLOSED: { bg: "#e5e7eb", color: "#374151" },
    DRAFT: { bg: "#fef3cd", color: "#7a5c0a" },
    PENDING: { bg: "#fef3cd", color: "#7a5c0a" },
};

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- Top bar ---------- */
    topBar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
    },
    topLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    backBtn: {
        width: "34px",
        height: "34px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
    },
    pageTitle: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        margin: 0,
    },
    pageSubtitle: {
        fontSize: "14px",
        color: MUTED,
        margin: "6px 0 0",
    },
    topActions: {
        display: "flex",
        gap: "10px",
    },

    /* ---------- Buttons ---------- */
    actionBtn: {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    },
    outlineBtn: {
        border: `1px solid ${CRIMSON}`,
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: CRIMSON,
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    },

    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "16px",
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
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
    },
    statValue: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "6px 0 0",
    },

    /* ---------- Panel ---------- */
    panel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
        marginTop: "24px",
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
    panelBody: {
        padding: "24px",
    },

    /* ---------- Info grid ---------- */
    infoGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "20px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: MUTED,
        margin: "0 0 6px",
        textTransform: "uppercase",
    },
    infoValue: {
        fontSize: "14px",
        fontWeight: 400,
        color: "#374151",
        margin: 0,
        lineHeight: 1.5,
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
};

const StatusBadge = ({ status }) => {
    const s = statusStyles[status] || { bg: "#f0f0f0", color: MUTED };
    return (
        <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
            {status}
        </span>
    );
};

const DepartmentBudgetDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [budget, setBudget] = useState(null);
    const [loading, setLoading] = useState(true);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);

    useEffect(() => {
        fetchDepartmentBudget();
    }, []);

    const fetchDepartmentBudget = async () => {
        try {

            setLoading(true);

            const response = await getDepartmentBudgetDetails(id);

            setBudget(response.data.data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }
    };

    const formatCurrency = (value) => {
        return Number(value).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    if (loading) {

        return (

            <TenantAdminLayout>

                <div style={styles.page}>

                    <div style={styles.topBar}>
                        <div style={styles.topLeft}>
                            <button
                                type="button"
                                style={styles.backBtn}
                                onClick={() => navigate("/tenant/budgets")}
                            >
                                <ArrowLeft size={16} color={CRIMSON} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Department Budget Details</h1>
                                <p style={styles.pageSubtitle}>Loading...</p>
                            </div>
                        </div>
                    </div>

                </div>

            </TenantAdminLayout>

        );

    }

    if (!budget) {

        return (

            <TenantAdminLayout>

                <div style={styles.page}>

                    <div style={styles.topBar}>
                        <div style={styles.topLeft}>
                            <button
                                type="button"
                                style={styles.backBtn}
                                onClick={() => navigate("/tenant/budgets")}
                            >
                                <ArrowLeft size={16} color={CRIMSON} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Department Budget Details</h1>
                                <p style={styles.pageSubtitle}>Department Budget not found.</p>
                            </div>
                        </div>
                    </div>

                </div>

            </TenantAdminLayout>

        );

    }

    return (

        <TenantAdminLayout>

            <div style={styles.page}>

                {/* Top bar */}
                <div style={styles.topBar}>

                    <div style={styles.topLeft}>

                        <button
                            type="button"
                            style={styles.backBtn}
                            onClick={() => navigate("/tenant/budgets")}
                            aria-label="Back to Department Budgets"
                        >
                            <ArrowLeft size={16} color={CRIMSON} />
                        </button>

                        <div>
                            <h1 style={styles.pageTitle}>
                                {budget.department_name}
                            </h1>
                            <p style={styles.pageSubtitle}>
                                Department Budget Details
                            </p>
                        </div>

                    </div>

                    <div style={styles.topActions}>

                        <button
                            style={styles.outlineBtn}
                            onClick={() => setShowEditModal(true)}
                        >
                            <Pencil size={13} />
                            Edit Budget
                        </button>

                        <button
                            style={styles.actionBtn}
                            onClick={() => setShowCloseModal(true)}
                        >
                            <XCircle size={13} />
                            Close Budget
                        </button>

                    </div>

                </div>

                {/* Department Information */}
                <div style={styles.panel}>

                    <div style={styles.panelHeader}>
                        <h2 style={styles.panelTitle}>Department Information</h2>
                    </div>

                    <div style={styles.panelBody}>

                        <div style={styles.infoGrid}>

                            <div>
                                <p style={styles.infoLabel}>Department</p>
                                <p style={styles.infoValue}>{budget.department_name}</p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Status</p>
                                <StatusBadge status={budget.status} />
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Fiscal Year</p>
                                <p style={styles.infoValue}>{budget.fiscal_year.year}</p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Source of Funds</p>
                                <p style={styles.infoValue}>{budget.source_of_funds}</p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Created At</p>
                                <p style={styles.infoValue}>
                                    {formatDate(budget.created_at)}
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

                {/* Budget Overview */}
                <div style={styles.panel}>

                    <div style={styles.panelHeader}>
                        <h2 style={styles.panelTitle}>Budget Overview</h2>
                    </div>

                    <div style={styles.panelBody}>

                        <div style={styles.cardGrid}>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <Wallet size={16} color={CRIMSON} strokeWidth={2} />
                                    <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>
                                        {formatCurrency(budget.allocated_budget)}
                                    </p>
                                </div>
                                <p style={styles.statSubtext}>Department allocation</p>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <Clock size={16} color={CRIMSON} strokeWidth={2} />
                                    <p style={styles.statLabel}>PPMP COMMITTED</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>
                                        {formatCurrency(budget.committed_budget)}
                                    </p>
                                </div>
                                <p style={styles.statSubtext}>Approved PPMP planning</p>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <Activity size={16} color={CRIMSON} strokeWidth={2} />
                                    <p style={styles.statLabel}>PO COMMITTED</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>
                                        {formatCurrency(budget.po_committed_budget || 0)}
                                    </p>
                                </div>
                                <p style={styles.statSubtext}>Active issued/accepted POs</p>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <TrendingDown size={16} color={CRIMSON} strokeWidth={2} />
                                    <p style={styles.statLabel}>UTILIZED BUDGET</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>
                                        {formatCurrency(budget.utilized_budget)}
                                    </p>
                                </div>
                                <p style={styles.statSubtext}>Actual utilization</p>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <TrendingDown size={16} color={CRIMSON} strokeWidth={2} />
                                    <p style={styles.statLabel}>REMAINING FOR PPMP</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>
                                        {formatCurrency(budget.remaining_budget)}
                                    </p>
                                </div>
                                <p style={styles.statSubtext}>Planning capacity after PPMPs</p>
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <EditBudgetModal
                show={showEditModal}
                handleClose={() => setShowEditModal(false)}
                budget={budget}
                refreshData={fetchDepartmentBudget}
            />

            <CloseDepartmentBudgetModal
                show={showCloseModal}
                handleClose={() => setShowCloseModal(false)}
                budget={budget}
                refreshData={fetchDepartmentBudget}
            />

        </TenantAdminLayout>
    );
};

export default DepartmentBudgetDetails;
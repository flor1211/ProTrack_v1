import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Building2,
    Wallet,
    Clock,
    CheckCircle2,
    Pencil,
    XCircle,
    ArrowLeft,
} from "lucide-react";

import TenantAdminLayout from '../../../layouts/TenantAdminLayout';

import EditFiscalYearModal from '../../../components/tenantadmin/modals/EditFiscalYearModal';
import CloseFiscalYearModal from '../../../components/tenantadmin/modals/CloseFiscalYearModal';


import {
    getFiscalYearDetails
} from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const statusStyles = {
    Closed: { bg: "#e5e7eb", color: "#374151" },
    Active: { bg: "#dcf0e3", color: "#145c30" },
    Inactive: { bg: "#fef3cd", color: "#7a5c0a" },
};

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- Top bar (back button + title + actions) ---------- */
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
        color: "var(--brand-primary-foreground)",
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
        gridTemplateColumns: "repeat(4, 1fr)",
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
        fontSize: "11.5px",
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

    /* ---------- Panel (shared: FY info + table) ---------- */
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

    /* ---------- Fiscal Year Info grid ---------- */
    infoGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "20px",
    },
    infoLabel: {
        fontSize: "11.5px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: MUTED,
        margin: "0 0 6px",
        textTransform: "uppercase",
    },
    infoValue: {
        fontSize: "17px",
        fontWeight: 700,
        color: INK,
        margin: 0,
    },

    /* ---------- Table ---------- */
    table: {
        width: "100%",
        borderCollapse: "collapse",
        textAlign: "left",
    },
    thRow: {
        backgroundColor: CRIMSON,
    },
    th: {
        padding: "12px 24px",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: "#ffffff",
    },
    td: {
        padding: "16px 24px",
        borderBottom: "1px solid #f1efe9",
        color: "#374151",
        fontSize: "14px",
        verticalAlign: "top",
    },
    deptLabel: {
        margin: 0,
        fontWeight: 700,
        color: INK,
        fontSize: "14px",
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
    emptyState: {
        textAlign: "center",
        padding: "48px 0",
        color: MUTED,
        fontSize: "14px",
    },
};

const StatusBadge = ({ status }) => {
    const s = statusStyles[status] || { bg: "#dcf0e3", color: "#145c30" };
    return (
        <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
            {status}
        </span>
    );
};

const FiscalYearDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [fiscalYear, setFiscalYear] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);


    useEffect(() => {
        loadFiscalYear();
    }, []);

    const loadFiscalYear = async () => {

        try {

            const response = await getFiscalYearDetails(id);

            setFiscalYear(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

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
                                onClick={() => navigate("/tenant/fy")}
                            >
                                <ArrowLeft size={16} color={CRIMSON} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Fiscal Year Details</h1>
                                <p style={styles.pageSubtitle}>Loading...</p>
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
                            onClick={() => navigate("/tenant/fy")}
                            aria-label="Back to Fiscal Years"
                        >
                            <ArrowLeft size={16} color={CRIMSON} />
                        </button>

                        <div>
                            <h1 style={styles.pageTitle}>
                                Fiscal Year {fiscalYear.year}
                            </h1>
                            <p style={styles.pageSubtitle}>
                                Manage procurement planning period.
                            </p>
                        </div>

                    </div>

                    <div style={styles.topActions}>

                        {!fiscalYear.is_closed && (
                            <button
                                style={styles.outlineBtn}
                                onClick={() => setShowEditModal(true)}
                            >
                                <Pencil size={13} />
                                Edit Fiscal Year
                            </button>
                        )}

                        {fiscalYear.is_active && (
                            <button
                                style={styles.actionBtn}
                                onClick={() => setShowCloseModal(true)}
                            >
                                <XCircle size={13} />
                                Close Fiscal Year
                            </button>
                        )}

                    </div>

                </div>

                {/* KPI cards */}
                <div style={styles.cardGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <Building2 size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>DEPARTMENTS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {fiscalYear.total_departments}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>With budget allocations</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <Wallet size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱{Number(
                                    fiscalYear.total_allocated_budget
                                ).toLocaleString()}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Total planned budget</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <Clock size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>COMMITTED BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱{Number(
                                    fiscalYear.total_committed_budget
                                ).toLocaleString()}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Already in use</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <CheckCircle2 size={16} color={CRIMSON} strokeWidth={2} />
                            <p style={styles.statLabel}>REMAINING BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱{Number(
                                    fiscalYear.total_remaining_budget
                                ).toLocaleString()}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Available to commit</p>
                    </div>

                </div>

                {/* Fiscal Year Information */}
                <div style={styles.panel}>

                    <div style={styles.panelHeader}>
                        <h2 style={styles.panelTitle}>Fiscal Year Information</h2>
                    </div>

                    <div style={styles.panelBody}>

                        <div style={styles.infoGrid}>

                            <div>
                                <p style={styles.infoLabel}>Fiscal Year</p>
                                <p style={styles.infoValue}>{fiscalYear.year}</p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Start Date</p>
                                <p style={styles.infoValue}>
                                    {new Date(
                                        fiscalYear.start_date
                                    ).toLocaleDateString()}
                                </p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>End Date</p>
                                <p style={styles.infoValue}>
                                    {new Date(
                                        fiscalYear.end_date
                                    ).toLocaleDateString()}
                                </p>
                            </div>

                            <div>
                                <p style={styles.infoLabel}>Status</p>
                                <StatusBadge
                                    status={
                                        fiscalYear.is_closed
                                            ? "Closed"
                                            : fiscalYear.is_active
                                                ? "Active"
                                                : "Inactive"
                                    }
                                />
                            </div>

                        </div>

                    </div>

                </div>

                {/* Department Budgets */}
                <div style={styles.panel}>

                    <div style={styles.panelHeader}>
                        <h2 style={styles.panelTitle}>Department Budget Allocation</h2>
                    </div>

                    <div style={{ overflowX: "auto" }}>

                        <table style={styles.table}>

                            <thead>
                                <tr style={styles.thRow}>
                                    <th style={styles.th}>DEPARTMENT</th>
                                    <th style={styles.th}>ALLOCATED</th>
                                    <th style={styles.th}>COMMITTED</th>
                                    <th style={styles.th}>REMAINING</th>
                                    <th style={styles.th}>STATUS</th>
                                </tr>
                            </thead>

                            <tbody>

                                {

                                    fiscalYear.department_budgets.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="5" style={styles.emptyState}>
                                                    No department budgets found.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        fiscalYear.department_budgets.map((budget) => (

                                            <tr key={budget.id}>

                                                <td style={styles.td}>
                                                    <p style={styles.deptLabel}>
                                                        {budget.department}
                                                    </p>
                                                </td>

                                                <td style={styles.td}>
                                                    ₱{Number(
                                                        budget.allocated_budget
                                                    ).toLocaleString()}
                                                </td>

                                                <td style={styles.td}>
                                                    ₱{Number(
                                                        budget.committed_budget
                                                    ).toLocaleString()}
                                                </td>

                                                <td style={styles.td}>
                                                    ₱{Number(
                                                        budget.remaining_budget
                                                    ).toLocaleString()}
                                                </td>

                                                <td style={styles.td}>
                                                    <StatusBadge status={budget.status} />
                                                </td>

                                            </tr>

                                        ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            <EditFiscalYearModal
                show={showEditModal}
                fiscalYear={fiscalYear}
                onClose={() =>
                    setShowEditModal(false)
                }
                onSuccess={() => {
                    setShowEditModal(false);
                    loadFiscalYear();
                }}
            />

            <CloseFiscalYearModal
                show={showCloseModal}
                fiscalYear={fiscalYear}
                onClose={() =>
                    setShowCloseModal(false)
                }
                onSuccess={() => {
                    navigate("/tenant/fy");
                }}
            />

        </TenantAdminLayout>

    );

};

export default FiscalYearDetails;

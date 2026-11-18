import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, XCircle } from "lucide-react";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";

import EditBudgetModal from "../../../components/tenantadmin/modals/EditBudgetModal";
import CloseDepartmentBudgetModal from "../../../components/tenantadmin/modals/CloseDepartmentBudgetModal";

import { getDepartmentBudgetDetails } from "../../../services/planningService";

/* ---------- Design tokens (same as PPMPDetails) ---------- */

const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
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
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },

    statValue: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },

    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "4px 0 0",
        fontFamily,
    },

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
};

/* ---------- Icons ---------- */

const IconWallet = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M3 10h18" stroke={CRIMSON} strokeWidth="1.7" />
        <circle cx="16.5" cy="14.5" r="1.3" fill={CRIMSON} />
    </svg>
);

const IconClock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M12 7v5l3.5 2" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Helpers ---------- */

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatStatus = (status) => {
    if (!status) return "-";

    return status
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const getStatusStyle = (status) => {
    switch (status) {
        case "APPROVED":
            return {
                backgroundColor: "#E8F5E9",
                color: "#26734D",
                border: "1px solid #B7DCC3",
            };

        case "CLOSED":
            return {
                backgroundColor: "#F3F4F6",
                color: "#6B7280",
                border: "1px solid #D1D5DB",
            };

        default:
            return {
                backgroundColor: "#FFF3CD",
                color: "#8A6D00",
                border: "1px solid #E6D58A",
            };
    }
};

/* ---------- Shared UI ---------- */

const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        title="Back"
        style={{
            background: "none",
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
        }}
    >
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2L2 8L8 14" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const PageTitle = ({ title, subtitle, onBack, right }) => (
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
            <BackButton onClick={onBack} />
            <div>
                <h4
                    className="mb-0 fw-bold"
                    style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}
                >
                    {title}
                </h4>
                <p
                    className="mb-0 text-muted"
                    style={{ fontSize: "0.88rem", fontFamily }}
                >
                    {subtitle}
                </p>
            </div>
        </div>

        {right}
    </div>
);

const InfoField = ({ label, children, cols = "col-md-3", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{ color: "#000000", lineHeight: 1.6 }}
        >
            {children}
        </div>
    </div>
);

const SectionHeader = ({ title, right }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{
            backgroundColor: "#ffffff",
            color: CRIMSON,
            borderRadius: "0.375rem 0.375rem 0 0",
        }}
    >
        <span className="fw-bold" style={{ fontFamily }}>
            {title}
        </span>
        {right}
    </div>
);

/* ---------- Component ---------- */

const DepartmentBudgetDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [budget, setBudget] = useState(null);
    const [loading, setLoading] = useState(true);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);

    useEffect(() => {
        fetchDepartmentBudget();
    }, [id]);

    const fetchDepartmentBudget = async () => {
        try {
            setLoading(true);
            const response = await getDepartmentBudgetDetails(id);
            setBudget(response?.data?.data || null);
        } catch (error) {
            console.error("Failed to load department budget:", error);
            setBudget(null);
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Loading / not found ---------- */

    if (loading) {
        return (
            <TenantAdminLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </TenantAdminLayout>
        );
    }

    if (!budget) {
        return (
            <TenantAdminLayout>
                <PageTitle
                    title="Department Budget Details"
                    subtitle="Allocate and monitor departmental budgets."
                    onBack={() => navigate("/tenant/budgets")}
                />

                <div
                    className="border rounded p-4 text-center"
                    style={{ fontFamily, backgroundColor: "#fff" }}
                >
                    <div
                        className="fw-bold mb-2"
                        style={{ color: CRIMSON, fontSize: "1.1rem" }}
                    >
                        Unable to Load Department Budget
                    </div>

                    <div className="text-muted mb-3">
                        Department budget could not be found.
                    </div>

                    <button
                        type="button"
                        className="btn"
                        onClick={fetchDepartmentBudget}
                        style={{
                            backgroundColor: CRIMSON,
                            borderColor: CRIMSON,
                            color: "var(--brand-primary-foreground)",
                        }}
                    >
                        Try Again
                    </button>
                </div>
            </TenantAdminLayout>
        );
    }

    /* ---------- Render ---------- */

    const statusStyle = getStatusStyle(budget.status);

    return (
        <TenantAdminLayout>
            {/* =================================================
                HEADER
            ================================================== */}

            <PageTitle
                title="Department Budget Details"
                subtitle="Review and manage the department budget allocation."
                onBack={() => navigate("/tenant/budgets")}
                right={
                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            style={styles.outlineBtn}
                            onClick={() => setShowEditModal(true)}
                        >
                            <Pencil size={13} />
                            Edit Budget
                        </button>

                        <button
                            type="button"
                            style={styles.actionBtn}
                            onClick={() => setShowCloseModal(true)}
                        >
                            <XCircle size={13} />
                            Close Budget
                        </button>
                    </div>
                }
            />

            {/* =================================================
                SUMMARY CARD
            ================================================== */}

            <div
                style={{
                    ...styles.statCard,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "16px",
                }}
            >
                <div>
                    <h3
                        className="mb-0 fw-bold"
                        style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                    >
                        {budget.department_name || "-"}
                    </h3>

                    <p
                        className="mb-0 mt-1"
                        style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}
                    >
                        FY {budget.fiscal_year?.year ?? "-"} •{" "}
                        {formatCurrency(budget.allocated_budget)}
                    </p>
                </div>

                <span
                    className="badge rounded-pill px-3 py-2"
                    style={{
                        ...statusStyle,
                        fontSize: "0.75rem",
                        fontWeight: 600,
                    }}
                >
                    {formatStatus(budget.status)}
                </span>
            </div>

            {/* =================================================
                DEPARTMENT INFORMATION
            ================================================== */}

            <div className="border rounded mb-4">
                <SectionHeader title="Department Information" />

                <div className="px-4 pb-3 pt-2">
                    <div className="row g-4">
                        <InfoField label="Department">
                            {budget.department_name || "-"}
                        </InfoField>

                        <InfoField label="Fiscal Year">
                            FY {budget.fiscal_year?.year ?? "-"}
                        </InfoField>

                        <InfoField label="Source of Funds">
                            {budget.source_of_funds || "-"}
                        </InfoField>

                        <InfoField label="Status">
                            <span
                                className="badge"
                                style={{ ...statusStyle, fontWeight: 600 }}
                            >
                                {formatStatus(budget.status)}
                            </span>
                        </InfoField>

                        <InfoField label="Date Created" cols="col-md-6">
                            {formatDate(budget.created_at)}
                        </InfoField>
                    </div>
                </div>
            </div>

            {/* =================================================
                BUDGET OVERVIEW
            ================================================== */}

            <div className="border rounded mb-4">
                <SectionHeader title="Budget Overview" />

                <div className="px-3 pb-3 pt-1">
                    <div style={styles.cardGrid}>
                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconWallet />
                                <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                            </div>

                            <p style={styles.statValue}>
                                {formatCurrency(budget.allocated_budget)}
                            </p>

                            <p style={styles.statSubtext}>
                                Total department allocation
                            </p>
                        </div>

                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconClock />
                                <p style={styles.statLabel}>PPMP PLANNED</p>
                            </div>

                            <p style={styles.statValue}>
                                {formatCurrency(budget.total_ppmp_planned_budget)}
                            </p>

                            <p style={styles.statSubtext}>
                                Total planned through PPMPs
                            </p>
                        </div>

                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconCheckCircle />
                                <p style={styles.statLabel}>REMAINING BUDGET</p>
                            </div>

                            <p style={styles.statValue}>
                                {formatCurrency(budget.remaining_budget)}
                            </p>

                            <p style={styles.statSubtext}>
                                Available for future PPMP planning
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* =================================================
                MODALS
            ================================================== */}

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

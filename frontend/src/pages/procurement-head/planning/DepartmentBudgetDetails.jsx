import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import { getDepartmentBudgetDetails } from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack - matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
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
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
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
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: "4px 0 0",
        fontFamily,
    },
};

const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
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
            <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const IconWallet = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="14" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M3 10h18" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <circle cx="17" cy="14" r="1.3" fill="var(--brand-primary)" />
    </svg>
);

const IconClipboard = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconPiggyBank = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 12a7 7 0 0 1 7-7h4a5 5 0 0 1 5 5v1l2 1-2 1v1a3 3 0 0 1-3 3h-1v2h-3v-2H9a5 5 0 0 1-5-5v0z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <circle cx="9" cy="12" r="0.8" fill="var(--brand-primary)" />
    </svg>
);

const IconChart = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 20V10M11 20V4M18 20v-7" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M3 20h18" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const statusBadge = (status) => {
    if (status === "APPROVED") {
        return { label: "Approved", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (status === "CLOSED") {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    return { label: status, bg: "#FFF3CD", color: "#8A6D00" };
};

const DepartmentBudgetDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [budget, setBudget] = useState(null);
    const [loading, setLoading] = useState(true);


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
            <ProcurementHeadLayout>

                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Department Budget Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            View department budget information.
                        </p>
                    </div>
                </div>

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: "var(--brand-primary)" }} />
                    </div>
                </div>

            </ProcurementHeadLayout>
        );
    }

    if (!budget) {
        return (
            <ProcurementHeadLayout>

                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Department Budget Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            View department budget information.
                        </p>
                    </div>
                </div>

                <div
                    className="rounded p-3"
                    style={{ backgroundColor: "#FBE7E7", color: "#8B0000", border: "1px solid #f0d6d6", fontFamily }}
                >
                    Department Budget not found.
                </div>
            </ProcurementHeadLayout>
        );
    }

    const badge = statusBadge(budget.status);

    return (
        <ProcurementHeadLayout>

            <div className="d-flex align-items-center gap-3 mb-4">
                <BackButton onClick={() => navigate(-1)} />
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                        Department Budget Details
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        View department budget information.
                    </p>
                </div>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconWallet />
                        <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(budget.allocated_budget)}</p>
                    </div>
                    <p style={styles.statSubtext}>Total funds allocated</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>COMMITTED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(budget.committed_budget)}</p>
                    </div>
                    <p style={styles.statSubtext}>Funds committed to date</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPiggyBank />
                        <p style={styles.statLabel}>REMAINING BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={{ ...styles.statValue, color: "#1E7E34" }}>{formatCurrency(budget.remaining_budget)}</p>
                    </div>
                    <p style={styles.statSubtext}>Available for use</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconChart />
                        <p style={styles.statLabel}>UTILIZED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(budget.utilized_budget)}</p>
                    </div>
                    <p style={styles.statSubtext}>Spent to date</p>
                </div>

            </div>

            {/* Department Information */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "var(--brand-primary)" }}>Department Information</span>
                </div>

                <div className="px-4 pb-3 pt-2">

                    <div className="row g-4">

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Department
                            </div>

                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {budget.department_name}
                            </div>

                        </div>

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Fiscal Year
                            </div>

                            <div className="fw-bold" style={{ color: "#000000" }}>
                                FY {budget.fiscal_year.year}
                            </div>

                        </div>

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Status
                            </div>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: badge.bg,
                                    color: badge.color,
                                    fontWeight: 600,
                                    fontSize: "0.75rem",
                                }}
                            >
                                {badge.label}
                            </span>

                        </div>

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Created At
                            </div>

                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {formatDate(budget.created_at)}
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </ProcurementHeadLayout>
    );
};

export default DepartmentBudgetDetails;
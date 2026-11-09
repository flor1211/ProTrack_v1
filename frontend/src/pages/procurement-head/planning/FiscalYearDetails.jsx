import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import {
    getFiscalYearDetails
} from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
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
        fontSize: "24px",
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
        margin: 0,
        fontFamily,
    },

    /* ---------- Search / Filter bar ---------- */
    searchBar: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        padding: "16px 20px",
        marginBottom: "16px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
    },
    searchInputWrap: {
        position: "relative",
        flex: "1 1 260px",
        maxWidth: "340px",
    },
    searchIcon: {
        position: "absolute",
        left: "14px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9A9A9A",
        pointerEvents: "none",
    },
    searchInput: {
        width: "100%",
        boxSizing: "border-box",
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 14px 0 36px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },
    select: {
        height: "40px",
        minWidth: "180px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        cursor: "pointer",
    },
    exportBtn: {
        marginLeft: "auto",
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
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
            <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </button>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7"/>
    </svg>
);

const IconWallet = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="14" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M3 10h18" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <circle cx="17" cy="14" r="1.3" fill="var(--brand-primary)"/>
    </svg>
);

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconPiggyBank = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 12a7 7 0 0 1 7-7h4a5 5 0 0 1 5 5v1l2 1-2 1v1a3 3 0 0 1-3 3h-1v2h-3v-2H9a5 5 0 0 1-5-5v0z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
        <circle cx="9" cy="12" r="0.8" fill="var(--brand-primary)"/>
    </svg>
);

const IconSearch = () => (
    <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

/* ---------- Date formatting helper (letter month, no logic change) ---------- */
const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

const statusBadge = (fy) => {
    if (fy.is_closed) {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    if (fy.is_active) {
        return { label: "Active", bg: "#E6F4EA", color: "#1E7E34" };
    }
    return { label: "Inactive", bg: "#FFF3CD", color: "#8A6D00" };
};

const FiscalYearDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [fiscalYear, setFiscalYear] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadFiscalYear();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter]);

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

    const departmentBudgets = fiscalYear?.department_budgets ?? [];

    const statusOptions = useMemo(() => {
        const unique = Array.from(
            new Set(departmentBudgets.map((budget) => budget.status).filter(Boolean))
        );
        return ["ALL", ...unique];
    }, [departmentBudgets]);

    const filteredBudgets = useMemo(() => {
        const keyword = search.toLowerCase();

        return departmentBudgets.filter((budget) => {
            const matchesStatus =
                statusFilter === "ALL" || budget.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                budget.department.toLowerCase().includes(keyword);

            return matchesStatus && matchesSearch;
        });
    }, [departmentBudgets, search, statusFilter]);

    const handleExport = () => {
        if (departmentBudgets.length === 0) return;

        const headers = ["Department", "Allocated", "Committed", "Remaining", "Status"];

        const rows = departmentBudgets.map((budget) => [
            budget.department,
            Number(budget.allocated_budget).toLocaleString(),
            Number(budget.committed_budget).toLocaleString(),
            Number(budget.remaining_budget).toLocaleString(),
            budget.status,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `fiscal-year-${fiscalYear?.year ?? id}-departments-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const pageCount = Math.max(1, Math.ceil(filteredBudgets.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleBudgets = filteredBudgets.slice((safePage - 1) * pageSize, safePage * pageSize);

    if (loading) {

        return (

            <ProcurementHeadLayout>

                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Fiscal Year Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Monitor procurement planning information.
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

    const badge = statusBadge(fiscalYear);

    return (

        <ProcurementHeadLayout>

            <div className="d-flex align-items-center gap-3 mb-4">
                <BackButton onClick={() => navigate(-1)} />
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                        Fiscal Year Details
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        Monitor procurement planning information.
                    </p>
                </div>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconDepartments />
                        <p style={styles.statLabel}>DEPARTMENTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{fiscalYear.total_departments}</p>
                        <p style={styles.statSubtext}>Total participating</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconWallet />
                        <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            ₱{Number(fiscalYear.total_allocated_budget).toLocaleString()}
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>COMMITTED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            ₱{Number(fiscalYear.total_committed_budget).toLocaleString()}
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPiggyBank />
                        <p style={styles.statLabel}>REMAINING BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={{ ...styles.statValue, color: "#1E7E34" }}>
                            ₱{Number(fiscalYear.total_remaining_budget).toLocaleString()}
                        </p>
                    </div>
                </div>

            </div>

            {/* Fiscal Year Information */}
            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">Fiscal Year Information</span>
                </div>

                <div className="px-4 pb-3 pt-2">

                    <div className="row g-4">

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Fiscal Year
                            </div>

                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {fiscalYear.year}
                            </div>

                        </div>

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Start Date
                            </div>

                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {formatDate(fiscalYear.start_date)}
                            </div>

                        </div>

                        <div className="col-md-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                End Date
                            </div>

                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {formatDate(fiscalYear.end_date)}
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

                    </div>

                </div>

            </div>

            {/* Department Budgets */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "var(--brand-primary)" }}>Department Budget Allocation</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Allocated</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Committed</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Remaining</th>

                                <th className="text-uppercase small fw-semibold py-3 pe-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Status</th>

                            </tr>

                        </thead>

                        <tbody>

                            {

                                visibleBudgets.length === 0 ?

                                    (
                                        <tr>
                                            <td colSpan="5" className="text-center py-4 text-muted">
                                                No department budgets found.
                                            </td>
                                        </tr>
                                    )

                                    :

                                    visibleBudgets.map((budget) => (

                                        <tr key={budget.id}>

                                            <td className="ps-3 fw-semibold">

                                                {budget.department}

                                            </td>

                                            <td>

                                                ₱{Number(
                                                    budget.allocated_budget
                                                ).toLocaleString()}

                                            </td>

                                            <td>

                                                ₱{Number(
                                                    budget.committed_budget
                                                ).toLocaleString()}

                                            </td>

                                            <td>

                                                ₱{Number(
                                                    budget.remaining_budget
                                                ).toLocaleString()}

                                            </td>

                                            <td className="pe-3">

                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={{
                                                        backgroundColor: "#E6F4EA",
                                                        color: "#1E7E34",
                                                        fontWeight: 600,
                                                        fontSize: "0.75rem",
                                                    }}
                                                >
                                                    {budget.status}
                                                </span>

                                            </td>

                                        </tr>

                                    ))

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination - matches FiscalYearList */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredBudgets.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredBudgets.length)} of {filteredBudgets.length} departments
                </span>
                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                ‹
                            </button>
                        </li>
                        {Array.from({ length: pageCount }, (_, index) => (
                            <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                <button
                                    className="page-link"
                                    style={safePage === index + 1 ? { backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", borderColor: "var(--brand-primary)" } : {}}
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}
                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

        </ProcurementHeadLayout>

    );

};

export default FiscalYearDetails;

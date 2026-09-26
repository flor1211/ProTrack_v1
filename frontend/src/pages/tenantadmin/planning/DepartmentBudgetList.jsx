import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import AllocateBudgetModal from "../../../components/tenantadmin/modals/AllocateBudgetModal";
import ApproveDepartmentBudgetModal from "../../../components/tenantadmin/modals/ApproveDepartmentBudgetModal";

import { getDepartmentBudgets } from "../../../services/planningService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {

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
        flexWrap: "wrap",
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
        margin: "6px 0 0",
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
        flexWrap: "nowrap",
        overflowX: "auto",
    },
    searchInputWrap: {
        position: "relative",
        flex: "0 1 260px",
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
        minWidth: "160px",
        flexShrink: 0,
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
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    /* ---------- Panel header (Allocate Budget) ---------- */
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 20px",
        backgroundColor: "#ffffff",
        borderRadius: "0.375rem 0.375rem 0 0",
        borderBottom: `1px solid ${BORDER}`,
    },
    panelTitle: {
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },
    createBtn: {
        height: "40px",
        border: "none",
        borderRadius: "6px",
        backgroundColor: CRIMSON,
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
};

const IconLayers = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l9 5-9 5-9-5 9-5z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M3 13l9 5 9-5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 18l9 5 9-5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconWallet = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M3 10h18" stroke="#8B0000" strokeWidth="1.7" />
        <circle cx="16.5" cy="14.5" r="1.3" fill="#8B0000" />
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const statusBadge = (status) => {
    if (status === "APPROVED") {
        return { label: "Approved", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (status === "CLOSED") {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    return { label: "Pending", bg: "#FFF3CD", color: "#8A6D00" };
};

const statusOptions = ["ALL", "APPROVED", "PENDING", "CLOSED"];

const formatCurrency = (value) => {
    return Number(value).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });
};

const DepartmentBudgetList = () => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showAllocateModal, setShowAllocateModal] = useState(false);

    const [showApproveModal, setShowApproveModal] = useState(false);
    const [selectedBudget, setSelectedBudget] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchDepartmentBudgets();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter]);

    const fetchDepartmentBudgets = async () => {
        try {
            setLoading(true);
            const response = await getDepartmentBudgets();
            setBudgets(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (budgets.length === 0) return;

        const headers = ["Department", "Fiscal Year", "Source of Funds", "Allocated", "Committed", "Remaining", "Status"];

        const rows = budgets.map((budget) => [
            budget.department_name,
            budget.fiscal_year.year,
            budget.source_of_funds,
            formatCurrency(budget.allocated_budget),
            formatCurrency(budget.total_ppmp_planned_budget || 0),
            formatCurrency(budget.remaining_budget || 0),
            statusBadge(budget.status).label,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `department-budgets-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredBudgets = useMemo(() => {
        const keyword = search.toLowerCase();

        return budgets.filter((budget) => {
            const badge = statusBadge(budget.status);

            const matchesStatus =
                statusFilter === "ALL" || budget.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                budget.department_name.toLowerCase().includes(keyword) ||
                `${budget.fiscal_year.year}`.toLowerCase().includes(keyword) ||
                (budget.source_of_funds || "").toLowerCase().includes(keyword) ||
                badge.label.toLowerCase().includes(keyword);

            return matchesStatus && matchesSearch;
        });
    }, [budgets, search, statusFilter]);

    const totalBudgets = budgets.length;

    const totalAllocated = budgets.reduce(
        (sum, item) => sum + Number(item.allocated_budget),
        0
    );

    const totalPPMPPlanned = budgets.reduce(
        (sum, item) => sum + Number(item.total_ppmp_planned_budget || 0),
        0
    );

    const totalRemaining = budgets.reduce(
        (sum, item) => sum + Number(item.remaining_budget || 0),
        0
    );

    const pageCount = Math.max(1, Math.ceil(filteredBudgets.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleBudgets = filteredBudgets.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <TenantAdminLayout>

            <div className="d-flex justify-content-between align-items-start">
                <PageHeader
                    title="Department Budgets"
                    subtitle="Allocate and monitor departmental budgets."
                />
                <button
                    style={styles.createBtn}
                    onClick={() => setShowAllocateModal(true)}
                >
                    + Allocate Budget
                </button>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconLayers />
                        <p style={styles.statLabel}>TOTAL BUDGETS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalBudgets}</p>
                    </div>
                    <p style={styles.statSubtext}>Department records</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconWallet />
                        <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {formatCurrency(totalAllocated)}
                        </p>
                    </div>
                    <p style={styles.statSubtext}>Total planned budget</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClock />
                        <p style={styles.statLabel}>PPMP PLANNED</p>
                    </div>

                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {formatCurrency(totalPPMPPlanned)}
                        </p>
                    </div>

                    <p style={styles.statSubtext}>
                        Total planned through PPMPs
                    </p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>REMAINING BUDGET</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {formatCurrency(totalRemaining)}
                        </p>
                    </div>
                    <p style={styles.statSubtext}>Available to commit</p>
                </div>

            </div>

            {/* Search / filters bar */}
            <div style={styles.searchBar}>

                <div style={styles.searchInputWrap}>
                    <span style={styles.searchIcon}>
                        <IconSearch />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by department, fiscal year, source of funds, or status..." style={styles.searchInput}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={styles.select}
                >
                    {statusOptions.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt === "ALL" ? "All Status" : statusBadge(opt).label}
                        </option>
                    ))}
                </select>

                <button
                    style={styles.exportBtn}
                    onClick={handleExport}
                    disabled={budgets.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Department Budgets</span>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr style={{ backgroundColor: "#8B0000" }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Fiscal Year</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Source of Funds</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Allocated</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>PPMP Planned</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Remaining</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>
                                <th
                                    width="120"
                                    className="text-uppercase small fw-semibold py-3 text-white text-center"
                                    style={{ backgroundColor: "#8B0000" }}
                                >
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {
                                loading ?
                                    (

                                        <tr>

                                            <td
                                                colSpan="8"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "#8B0000" }} />

                                            </td>

                                        </tr>

                                    )
                                    :
                                    visibleBudgets.length === 0 ?
                                        (
                                            <tr>
                                                <td colSpan="8" className="text-center py-4 text-muted">
                                                    No department budgets found.
                                                </td>
                                            </tr>
                                        )
                                        :
                                        visibleBudgets.map((budget) => {

                                            const badge = statusBadge(budget.status);

                                            return (

                                                <tr
                                                    key={budget.id}
                                                >

                                                    <td className="ps-3 fw-bold">{budget.department_name}</td>
                                                    <td>{budget.fiscal_year.year}</td>
                                                    <td>{budget.source_of_funds}</td>
                                                    <td>{formatCurrency(budget.allocated_budget)}</td>
                                                    <td>{formatCurrency(budget.total_ppmp_planned_budget || 0)}</td>
                                                    <td>{formatCurrency(budget.remaining_budget || 0)}</td>
                                                    <td>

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

                                                    </td>

                                                    <td className="text-center">

                                                        <div className="d-flex justify-content-center gap-2">

                                                            {budget.status === "DRAFT" && (
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm"
                                                                    style={{
                                                                        backgroundColor: "#8B0000",
                                                                        color: "#fff",
                                                                        fontWeight: 600,
                                                                    }}
                                                                    onClick={() => {
                                                                        setSelectedBudget(budget);
                                                                        setShowApproveModal(true);
                                                                    }}
                                                                >
                                                                    APPROVE
                                                                </button>
                                                            )}

                                                            <Link
                                                                to={`/tenant/budgets/${budget.id}`}
                                                                style={{
                                                                    backgroundColor: "#fff",
                                                                    color: "#8B0000",
                                                                    border: "1px solid #8B0000",
                                                                    borderRadius: "6px",
                                                                    padding: "0.35rem 1rem",
                                                                    fontSize: "0.8rem",
                                                                    fontWeight: 600,
                                                                    whiteSpace: "nowrap",
                                                                    display: "inline-block",
                                                                    textDecoration: "none",
                                                                }}
                                                            >
                                                                VIEW
                                                            </Link>

                                                        </div>
                                                    </td>

                                                </tr>

                                            );
                                        })
                            }
                        </tbody>
                    </table>
                </div>

            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredBudgets.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredBudgets.length)} of {filteredBudgets.length} department budgets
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
                                    style={safePage === index + 1 ? { backgroundColor: "#8B0000", borderColor: "#8B0000" } : {}}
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

            <AllocateBudgetModal
                show={showAllocateModal}
                handleClose={() => setShowAllocateModal(false)}
                refreshData={fetchDepartmentBudgets}
            />

            <ApproveDepartmentBudgetModal
                show={showApproveModal}
                handleClose={() => {
                    setShowApproveModal(false);
                    setSelectedBudget(null);
                }}
                budget={selectedBudget}
                refreshData={fetchDepartmentBudgets}
            />

        </TenantAdminLayout>
    );
};

export default DepartmentBudgetList;
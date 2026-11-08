import { useEffect, useMemo, useRef, useState } from "react";
import { Table, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import AllocateBudgetModal from "../../../components/tenantadmin/modals/AllocateBudgetModal";
import ApproveDepartmentBudgetModal from "../../../components/tenantadmin/modals/ApproveDepartmentBudgetModal";

import { getDepartmentBudgets } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";
import {
    buildXlsxBlob,
    downloadBlob,
    printTableAsPdf,
    XLSX_CELL_STYLE as XF,
} from "../../../utils/listExport";

/* ---------- Design tokens ---------- */

const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Styles ---------- */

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

    dateFieldWrap: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },

    dateLabel: {
        fontSize: "13px",
        color: MUTED,
        fontWeight: 600,
        whiteSpace: "nowrap",
        fontFamily,
    },

    dateInput: {
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },

    exportWrap: {
        marginLeft: "auto",
        position: "relative",
    },

    redBtn: {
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

    exportMenu: {
        position: "absolute",
        right: 0,
        top: "calc(100% + 6px)",
        minWidth: "210px",
        backgroundColor: "#FFFFFF",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
        padding: "6px",
        zIndex: 20,
    },

    exportMenuItem: {
        display: "block",
        width: "100%",
        textAlign: "left",
        background: "none",
        border: "none",
        borderRadius: "6px",
        padding: "9px 10px",
        fontSize: "13px",
        color: INK,
        cursor: "pointer",
        fontFamily,
    },

    viewButton: {
        backgroundColor: CRIMSON,
        color: "#FFFFFF",
        border: "none",
        borderRadius: "6px",
        padding: "0.4rem 0.8rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        display: "inline-block",
        textDecoration: "none",
        cursor: "pointer",
        fontFamily,
    },
};

/* ---------- Icons ---------- */

const IconLayers = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l9 5-9 5-9-5 9-5z" stroke={CRIMSON} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M3 13l9 5 9-5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 18l9 5 9-5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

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

const IconSearch = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const IconPlus = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Status ---------- */

const normalizeStatus = (status) => {
    if (status === "APPROVED") return "APPROVED";
    if (status === "CLOSED") return "CLOSED";
    return "PENDING";
};

const statusBadge = (status) => {
    const key = normalizeStatus(status);

    if (key === "APPROVED") {
        return { label: "Approved", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (key === "CLOSED") {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    return { label: "Pending", bg: "#FFF3CD", color: "#8A6D00" };
};

const getExcelStatusStyle = (status) => {
    const key = normalizeStatus(status);
    if (key === "APPROVED") return XF.STATUS_GREEN;
    if (key === "CLOSED") return XF.STATUS_GREY;
    return XF.STATUS_YELLOW;
};

const statusOptions = ["ALL", "APPROVED", "PENDING", "CLOSED"];

const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const pageSize = 10;

/* ---------- Component ---------- */

const DepartmentBudgetList = () => {
    const { showAlert } = useAlert();

    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showAllocateModal, setShowAllocateModal] = useState(false);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [selectedBudget, setSelectedBudget] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);

    const [currentPage, setCurrentPage] = useState(1);

    /* ---------- Load ---------- */

    useEffect(() => {
        fetchDepartmentBudgets();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchDepartmentBudgets = async () => {
        try {
            setLoading(true);
            const response = await getDepartmentBudgets();
            setBudgets(response?.data?.data || []);
        } catch (error) {
            console.error("Failed to load department budgets:", error);
            setBudgets([]);
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Filtering ---------- */

    const filteredBudgets = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return budgets.filter((budget) => {
            const badge = statusBadge(budget.status);

            const matchesStatus =
                statusFilter === "ALL" ||
                normalizeStatus(budget.status) === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                (budget.department_name || "").toLowerCase().includes(keyword) ||
                `${budget.fiscal_year?.year ?? ""}`.toLowerCase().includes(keyword) ||
                (budget.source_of_funds || "").toLowerCase().includes(keyword) ||
                badge.label.toLowerCase().includes(keyword);

            const createdAt = budget.created_at ? new Date(budget.created_at) : null;

            const matchesDateFrom =
                !dateFrom ||
                (createdAt && createdAt >= new Date(`${dateFrom}T00:00:00`));

            const matchesDateTo =
                !dateTo ||
                (createdAt && createdAt <= new Date(`${dateTo}T23:59:59`));

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [budgets, search, statusFilter, dateFrom, dateTo]);

    /* ---------- KPI ---------- */

    const kpis = useMemo(() => {
        const sum = (field) =>
            filteredBudgets.reduce((total, item) => total + Number(item[field] || 0), 0);

        return {
            total: filteredBudgets.length,
            allocated: sum("allocated_budget"),
            ppmpPlanned: sum("total_ppmp_planned_budget"),
            remaining: sum("remaining_budget"),
        };
    }, [filteredBudgets]);

    /* ---------- Pagination ---------- */

    const pageCount = Math.max(1, Math.ceil(filteredBudgets.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);

    const visibleBudgets = filteredBudgets.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /* ---------- Export ---------- */

    const buildExportRows = () =>
        filteredBudgets.map((budget) => {
            const badge = statusBadge(budget.status);

            return {
                department: budget.department_name || "-",
                fiscalYear: budget.fiscal_year?.year ? `FY ${budget.fiscal_year.year}` : "-",
                source: budget.source_of_funds || "-",
                allocated: Number(budget.allocated_budget || 0),
                ppmpPlanned: Number(budget.total_ppmp_planned_budget || 0),
                remaining: Number(budget.remaining_budget || 0),
                status: badge.label,
                statusStyle: getExcelStatusStyle(budget.status),
                statusBadge: badge,
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "Department Budgets",
            columns: [
                { header: "Department", width: 30 },
                { header: "Fiscal Year", width: 16 },
                { header: "Source of Funds", width: 30 },
                { header: "Allocated", width: 20 },
                { header: "PPMP Planned", width: 20 },
                { header: "Remaining", width: 20 },
                { header: "Status", width: 16 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.department },
                { type: "text", style: XF.TEXT, value: row.fiscalYear },
                { type: "text", style: XF.TEXT, value: row.source },
                { type: "number", style: XF.AMOUNT, value: row.allocated },
                { type: "number", style: XF.AMOUNT, value: row.ppmpPlanned },
                { type: "number", style: XF.AMOUNT, value: row.remaining },
                { type: "text", style: row.statusStyle, value: row.status },
            ]),
        });

        downloadBlob(blob, `department-budgets-${Date.now()}.xlsx`);
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "department-budgets",
            title: "Department Budgets",
            recordCount: `${rows.length} department budget${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "Department", value: (row) => row.department, emphasis: true },
                { header: "Fiscal Year", value: (row) => row.fiscalYear, align: "center" },
                { header: "Source of Funds", value: (row) => row.source },
                { header: "Allocated", value: (row) => formatCurrency(row.allocated), align: "right" },
                { header: "PPMP Planned", value: (row) => formatCurrency(row.ppmpPlanned), align: "right" },
                { header: "Remaining", value: (row) => formatCurrency(row.remaining), align: "right" },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredBudgets.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export department budgets:", error);
            showAlert({
                type: "failed",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    /* ---------- Render ---------- */

    const thBase = "text-uppercase small fw-semibold py-3";
    const thStyle = { backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" };

    return (
        <TenantAdminLayout>
            <div className="container-fluid p-0" style={{ fontFamily }}>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <PageHeader
                        title="Department Budgets"
                        subtitle="Allocate and monitor departmental budgets."
                    />

                    <button
                        type="button"
                        style={styles.redBtn}
                        onClick={() => setShowAllocateModal(true)}
                    >
                        <IconPlus />
                        Allocate Budget
                    </button>
                </div>

                {/* ---------- KPI Cards ---------- */}

                <div style={styles.cardGrid}>
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconLayers />
                            <p style={styles.statLabel}>TOTAL BUDGETS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.total}</p>
                        </div>
                        <p style={styles.statSubtext}>Department records</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconWallet />
                            <p style={styles.statLabel}>ALLOCATED BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{formatCurrency(kpis.allocated)}</p>
                        </div>
                        <p style={styles.statSubtext}>Total planned budget</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />
                            <p style={styles.statLabel}>PPMP PLANNED</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{formatCurrency(kpis.ppmpPlanned)}</p>
                        </div>
                        <p style={styles.statSubtext}>Total planned through PPMPs</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconCheckCircle />
                            <p style={styles.statLabel}>REMAINING BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{formatCurrency(kpis.remaining)}</p>
                        </div>
                        <p style={styles.statSubtext}>Available to commit</p>
                    </div>
                </div>

                {/* ---------- Search / Filters ---------- */}

                <div style={styles.searchBar}>
                    <div style={styles.searchInputWrap}>
                        <span style={styles.searchIcon}>
                            <IconSearch />
                        </span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search department, FY, source of funds..."
                            style={styles.searchInput}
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

                    <div style={styles.dateFieldWrap}>
                        <span style={styles.dateLabel}>From</span>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            style={styles.dateInput}
                        />
                    </div>

                    <div style={styles.dateFieldWrap}>
                        <span style={styles.dateLabel}>To</span>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            style={styles.dateInput}
                        />
                    </div>

                    <div ref={exportMenuRef} style={styles.exportWrap}>
                        <button
                            type="button"
                            style={{
                                ...styles.redBtn,
                                opacity: filteredBudgets.length === 0 || exporting ? 0.6 : 1,
                            }}
                            onClick={() => setExportOpen((open) => !open)}
                            disabled={filteredBudgets.length === 0 || exporting}
                        >
                            <IconDownload />
                            {exporting ? "Exporting..." : "Export List"}
                            <IconChevron />
                        </button>

                        {exportOpen && (
                            <div style={styles.exportMenu}>
                                <button
                                    type="button"
                                    style={styles.exportMenuItem}
                                    onClick={() => handleExport("excel")}
                                >
                                    Export as Excel (.xlsx)
                                </button>
                                <button
                                    type="button"
                                    style={styles.exportMenuItem}
                                    onClick={() => handleExport("pdf")}
                                >
                                    Export as PDF (.pdf)
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* ---------- Table ---------- */}

                <div className="border rounded">
                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{
                            backgroundColor: "#ffffff",
                            color: CRIMSON,
                            borderRadius: "0.375rem 0.375rem 0 0",
                        }}
                    >
                        <span className="fw-bold" style={{ fontFamily }}>
                            All Department Budgets
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" style={{ color: CRIMSON }} />
                        </div>
                    ) : (
                        <Table responsive className="align-middle mb-0" style={{ fontFamily }}>
                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <th className={`${thBase} ps-3`} style={thStyle}>
                                        Department
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        FY
                                    </th>
                                    <th className={thBase} style={thStyle}>
                                        Source of Funds
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        Allocated
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        PPMP Planned
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        Remaining
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        Status
                                    </th>
                                    <th
                                        width="200"
                                        className={`${thBase} text-center pe-3`}
                                        style={thStyle}
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleBudgets.length > 0 ? (
                                    visibleBudgets.map((budget) => {
                                        const badge = statusBadge(budget.status);

                                        return (
                                            <tr key={budget.id}>
                                                <td className="ps-3 fw-bold">
                                                    {budget.department_name || "-"}
                                                </td>

                                                <td className="text-center">
                                                    {budget.fiscal_year?.year ?? "-"}
                                                </td>

                                                <td>{budget.source_of_funds || "-"}</td>

                                                <td className="fw-bold text-center">
                                                    {formatCurrency(budget.allocated_budget)}
                                                </td>

                                                <td className="text-center">
                                                    {formatCurrency(budget.total_ppmp_planned_budget)}
                                                </td>

                                                <td className="text-center">
                                                    {formatCurrency(budget.remaining_budget)}
                                                </td>

                                                <td className="text-center">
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

                                                <td className="text-center pe-3">
                                                    <div className="d-flex justify-content-center gap-2">
                                                        {budget.status === "DRAFT" && (
                                                            <button
                                                                type="button"
                                                                style={styles.viewButton}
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
                                                            style={styles.viewButton}
                                                        >
                                                            VIEW DETAILS
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="text-center py-4 text-muted">
                                            No department budgets found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </div>

                {/* ---------- Pagination ---------- */}

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-muted" style={{ fontFamily }}>
                        Showing{" "}
                        {filteredBudgets.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-
                        {Math.min(safePage * pageSize, filteredBudgets.length)} of{" "}
                        {filteredBudgets.length} department budgets
                    </span>

                    <nav>
                        <ul className="pagination pagination-sm mb-0">
                            <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                >
                                    ‹
                                </button>
                            </li>

                            {Array.from({ length: pageCount }, (_, index) => (
                                <li
                                    className={`page-item ${safePage === index + 1 ? "active" : ""}`}
                                    key={index + 1}
                                >
                                    <button
                                        className="page-link"
                                        style={
                                            safePage === index + 1
                                                ? { backgroundColor: CRIMSON, borderColor: CRIMSON }
                                                : {}
                                        }
                                        onClick={() => setCurrentPage(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage((prev) => Math.min(prev + 1, pageCount))
                                    }
                                >
                                    ›
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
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

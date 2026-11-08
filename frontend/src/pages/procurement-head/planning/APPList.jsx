import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from '../../../components/procurement/ProcurementPageHeader';

import { getAPPs } from "../../../services/planningService";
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
    exportWrap: {
        marginLeft: "auto",
        position: "relative",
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
};

const IconList = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 13h6M9 17h6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconShieldCheck = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 12l2 2 4-4" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconX = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7"/>
        <path d="M9 9l6 6M15 9l-6 6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round"/>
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

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
};

const statusOptions = ["ALL", "DRAFT", "SUBMITTED", "APPROVED", "REJECTED"];

const APPApprovalList = () => {
    const { showAlert } = useAlert();
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchApps();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, search, dateFrom, dateTo]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchApps = async () => {
        try {
            setLoading(true);

            const response = await getAPPs();

            setApps(response.data.data);
        } catch (error) {
            console.error("Error fetching APPs:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getStatusBadge = (status) => {
        const style = statusStyles[status] || statusStyles.DRAFT;

        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                }}
            >
                {status?.charAt(0) + status?.slice(1).toLowerCase()}
            </span>
        );
    };

    const filteredApps = useMemo(() => {
        const keyword = search.toLowerCase();

        return apps.filter((app) => {
            const matchesStatus =
                statusFilter === "ALL" || app.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                (app.fiscal_year?.toString() || "").toLowerCase().includes(keyword) ||
                (app.generated_by_name || "").toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || (app.submitted_at && new Date(app.submitted_at) >= new Date(dateFrom));

            const matchesDateTo =
                !dateTo || (app.submitted_at && new Date(app.submitted_at) <= new Date(dateTo));

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [apps, search, statusFilter, dateFrom, dateTo]);

    const getExcelStatusStyle = (status) => {
        if (status === "APPROVED") return XF.STATUS_GREEN;
        if (status === "REJECTED") return XF.STATUS_RED;
        if (status === "SUBMITTED") return XF.STATUS_YELLOW;
        return XF.STATUS_GREY;
    };

    const buildExportRows = () =>
        filteredApps.map((app) => {
            const submittedAt = app.submitted_at ? new Date(app.submitted_at) : null;
            const validSubmittedAt =
                submittedAt && !Number.isNaN(submittedAt.getTime()) ? submittedAt : null;
            const status = app.status || "DRAFT";
            const statusLabel = status.charAt(0) + status.slice(1).toLowerCase();
            const badgeStyle = statusStyles[status] || statusStyles.DRAFT;

            return {
                fiscalYear: `FY ${app.fiscal_year ?? "-"}`,
                generatedBy: app.generated_by_name || "-",
                totalBudget: Number(app.total_budget || 0),
                submittedAt: validSubmittedAt,
                submittedAtLabel: validSubmittedAt ? formatDate(validSubmittedAt) : "-",
                status: statusLabel,
                statusStyle: getExcelStatusStyle(status),
                statusBadge: {
                    label: statusLabel,
                    ...badgeStyle,
                },
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "Annual Procurement Plans",
            columns: [
                { header: "Fiscal Year", width: 18 },
                { header: "Generated By", width: 30 },
                { header: "Total Budget", width: 22 },
                { header: "Submitted Date", width: 24 },
                { header: "Status", width: 18 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.fiscalYear },
                { type: "text", style: XF.TEXT, value: row.generatedBy },
                { type: "number", style: XF.AMOUNT, value: row.totalBudget },
                { type: "date", style: XF.DATE, value: row.submittedAt },
                { type: "text", style: row.statusStyle, value: row.status.toUpperCase() },
            ]),
        });

        downloadBlob(blob, `annual-procurement-plans-${Date.now()}.xlsx`);
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "annual-procurement-plans",
            title: "Annual Procurement Plans",
            recordCount: `${rows.length} APP${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "Fiscal Year", value: (row) => row.fiscalYear, emphasis: true },
                { header: "Generated By", value: (row) => row.generatedBy },
                {
                    header: "Total Budget",
                    value: (row) => formatCurrency(row.totalBudget),
                    align: "right",
                },
                {
                    header: "Submitted Date",
                    value: (row) => row.submittedAtLabel,
                    align: "center",
                },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredApps.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export APP list:", error);
            showAlert({
                type: "failed",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    const pageCount = Math.max(1, Math.ceil(filteredApps.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleApps = filteredApps.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementHeadLayout>
            <div className="container-fluid p-0">
                <PageHeader
                    title="Annual Procurement Plans"
                    subtitle="Review and approve submitted Annual Procurement Plans."
                />

                {/* KPI cards */}
                <div style={styles.cardGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconList />
                            <p style={styles.statLabel}>TOTAL APPS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{apps.length}</p>
                        </div>
                        <p style={styles.statSubtext}>All annual procurement plans</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />
                            <p style={styles.statLabel}>SUBMITTED</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{apps.filter((app) => app.status === "SUBMITTED").length}</p>
                        </div>
                        <p style={styles.statSubtext}>Awaiting your review</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconShieldCheck />
                            <p style={styles.statLabel}>APPROVED</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={{ ...styles.statValue, color: "#1E7E34" }}>{apps.filter((app) => app.status === "APPROVED").length}</p>
                        </div>
                        <p style={styles.statSubtext}>Fully approved plans</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconX />
                            <p style={styles.statLabel}>REJECTED</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{apps.filter((app) => app.status === "REJECTED").length}</p>
                        </div>
                        <p style={styles.statSubtext}>Returned for revision</p>
                    </div>

                </div>

                {/* Search / filter bar */}
                <div style={styles.searchBar}>

                    <div style={styles.searchInputWrap}>
                        <span style={styles.searchIcon}>
                            <IconSearch />
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by fiscal year or generated by..."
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
                                {opt === "ALL" ? "All Status" : opt.charAt(0) + opt.slice(1).toLowerCase()}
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
                            style={styles.exportBtn}
                            onClick={() => setExportOpen((open) => !open)}
                            disabled={filteredApps.length === 0 || exporting}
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

                <div className="border rounded">
                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ fontFamily }}>All Annual Procurement Plans</span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border" style={{ color: "var(--brand-primary)" }} />
                        </div>
                    ) : (
                        <table className="table align-middle mb-0" style={{ fontFamily }}>
                            <thead>
                                <tr style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }} width="60">#</th>
                                    <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Fiscal Year</th>
                                    <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Generated By</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Total Budget</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Submitted Date</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Status</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center pe-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }} width="150">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleApps.length > 0 ? (
                                    visibleApps.map((app, index) => (
                                        <tr key={app.id}>
                                            <td className="ps-3 fw-semibold">{(safePage - 1) * pageSize + index + 1}</td>

                                            <td>
                                                <div className="fw-bold">FY {app.fiscal_year}</div>
                                                <div className="small text-muted">APP</div>
                                            </td>

                                            <td className="fw-semibold">{app.generated_by_name}</td>

                                            <td className="fw-bold text-center">{formatCurrency(app.total_budget)}</td>

                                            <td className="text-center">{formatDate(app.submitted_at)}</td>

                                            <td className="text-center">{getStatusBadge(app.status)}</td>

                                            <td className="text-center pe-3">
                                                {app.status === "SUBMITTED" && (
                                                    <Link
                                                        to={`/head/apps/${app.id}`}
                                                        className="btn btn-sm"
                                                        style={{
                                                            backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 0.7rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        REVIEW DETAILS
                                                    </Link>
                                                )}

                                                {app.status === "APPROVED" && (
                                                    <Link
                                                        to={`/head/apps/${app.id}`}
                                                        className="btn btn-sm"
                                                        style={{
                                                            backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 0.7rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        VIEW DETAILS
                                                    </Link>
                                                )}

                                                {app.status === "REJECTED" && (
                                                    <Link
                                                        to={`/head/apps/${app.id}`}
                                                        className="btn btn-sm"
                                                        style={{
                                                            backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 0.7rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        VIEW DETAILS
                                                    </Link>
                                                )}

                                                {app.status === "DRAFT" && (
                                                    <button
                                                        className="btn btn-sm btn-outline-secondary"
                                                        disabled
                                                        style={{
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 0.7rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        DRAFT
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center py-4 text-muted">
                                            No Annual Procurement Plans found. Try changing your search or status filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-muted">
                        Showing {filteredApps.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredApps.length)} of {filteredApps.length} APPs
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
            </div>
        </ProcurementHeadLayout>
    );
};

export default APPApprovalList;

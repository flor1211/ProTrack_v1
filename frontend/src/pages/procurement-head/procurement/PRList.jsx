import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAllPurchaseRequests } from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";
import {
    buildXlsxBlob,
    downloadBlob,
    printTableAsPdf,
    XLSX_CELL_STYLE as XF,
} from "../../../utils/listExport";

/* ---------- Design tokens (matches Award Recommendation List styling) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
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
        fontSize: "28px",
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

    /* ---------- Search / Filter bar (matches RFQ List) ---------- */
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
    exportBtn: {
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

    /* ---------- Panel header ---------- */
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 20px",
        backgroundColor: "#ffffff",
        borderRadius: "0.375rem 0.375rem 0 0",
        borderBottom: `1px solid ${BORDER}`,
        flexWrap: "wrap",
        gap: "12px",
    },
    panelTitle: {
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },

    /* ---------- Row subtext (more visible now) ---------- */
    rowSubtext: {
        fontSize: "12px",
        color: "#6B6B6B",
        fontWeight: 500,
        marginTop: "2px",
        fontFamily,
    },
};

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="4" width="12" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 11h6M9 15h6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconWallet = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M3 10h18" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <circle cx="16.5" cy="14.5" r="1.3" fill="var(--brand-primary)" />
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M12 7v5l3.5 2" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const badgeColors = {
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    info: { bg: "#E0F3F8", color: "#1E86A8" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const ITEMS_PER_PAGE = 6;

const PurchaseRequestList = () => {
    const { showAlert } = useAlert();
    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    // Reset to page 1 whenever the filter or search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, searchQuery, dateFrom, dateTo]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);

            const response = await getAllPurchaseRequests();
            const headPR = (response.data?.data || []).filter(
                (pr) =>
                    pr.status === "UNDER_REVIEW" ||
                    pr.status === "APPROVED" ||
                    pr.status === "REJECTED"
            );

            setPurchaseRequests(headPR);

        } catch (error) {
            console.error("Error fetching Purchase Requests:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    // Filter by status first
    const statusFilteredRequests =
        statusFilter === "ALL"
            ? purchaseRequests
            : purchaseRequests.filter(
                (pr) => pr.status === statusFilter
            );

    // Then filter by search query (PR number, department, purpose)
    const searchFilteredRequests = statusFilteredRequests.filter((pr) => {
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return (
            pr.pr_number?.toLowerCase().includes(query) ||
            pr.department_name?.toLowerCase().includes(query) ||
            pr.purpose?.toLowerCase().includes(query)
        );
    });

    // Then filter by submitted date range
    const filteredPurchaseRequests = searchFilteredRequests.filter((pr) => {
        const submitted = pr.submitted_at ? new Date(pr.submitted_at) : null;

        const matchesFrom = !dateFrom || (submitted && submitted >= new Date(dateFrom));
        const matchesTo = !dateTo || (submitted && submitted <= new Date(dateTo));

        return matchesFrom && matchesTo;
    });

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredPurchaseRequests.length / ITEMS_PER_PAGE)
    );
    const safePage = Math.min(currentPage, totalPages);
    const paginatedPurchaseRequests = filteredPurchaseRequests.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );

    const totalPRs = purchaseRequests.length;

    const totalAmount = purchaseRequests.reduce(
        (sum, pr) => sum + Number(pr.total_amount || 0),
        0
    );

    const pendingApproval = purchaseRequests.filter(
        (pr) => pr.status === "UNDER_REVIEW"
    ).length;

    const getStatusBadge = (status) => {
        switch (status) {
            case "APPROVED":
                return "success";
            case "REJECTED":
                return "danger";
            case "UNDER_REVIEW":
                return "info";
            default:
                return "dark";
        }
    };

    const renderStatusBadge = (status) => {
        const variant = getStatusBadge(status);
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
                }}
            >
                {status.replaceAll("_", " ")}
            </span>
        );
    };

    const getExcelStatusStyle = (status) => {
        if (status === "APPROVED") return XF.STATUS_GREEN;
        if (status === "REJECTED") return XF.STATUS_RED;
        if (status === "UNDER_REVIEW") return XF.STATUS_YELLOW;
        return XF.STATUS_GREY;
    };

    const buildExportRows = () =>
        filteredPurchaseRequests.map((pr) => {
            const submittedAt = pr.submitted_at ? new Date(pr.submitted_at) : null;
            const validSubmittedAt =
                submittedAt && !Number.isNaN(submittedAt.getTime()) ? submittedAt : null;
            const status = String(pr.status || "-").replaceAll("_", " ");
            const badgeVariant = getStatusBadge(pr.status);

            return {
                prNumber: pr.pr_number || "-",
                department: pr.department_name || "-",
                purpose: pr.purpose || "-",
                totalAmount: Number(pr.total_amount || 0),
                submittedAt: validSubmittedAt,
                status,
                statusStyle: getExcelStatusStyle(pr.status),
                statusBadge: {
                    label: status,
                    ...badgeColors[badgeVariant],
                },
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "Purchase Requests",
            columns: [
                { header: "PR Number", width: 22 },
                { header: "Department", width: 28 },
                { header: "Purpose", width: 40 },
                { header: "Total Amount", width: 20 },
                { header: "Submitted Date", width: 24 },
                { header: "Status", width: 18 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.prNumber },
                { type: "text", style: XF.TEXT, value: row.department },
                { type: "text", style: XF.TEXT, value: row.purpose },
                { type: "number", style: XF.AMOUNT, value: row.totalAmount },
                { type: "date", style: XF.DATE, value: row.submittedAt },
                { type: "text", style: row.statusStyle, value: row.status },
            ]),
        });

        downloadBlob(blob, "purchase-requests.xlsx");
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "purchase-requests",
            title: "Purchase Requests",
            recordCount: `${rows.length} Purchase Request${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "PR Number", value: (row) => row.prNumber, emphasis: true },
                { header: "Department", value: (row) => row.department },
                { header: "Purpose", value: (row) => row.purpose },
                {
                    header: "Total Amount",
                    value: (row) => formatCurrency(row.totalAmount),
                    align: "right",
                },
                {
                    header: "Submitted Date",
                    value: (row) => row.submittedAt?.toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                    }) || "-",
                    align: "center",
                },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredPurchaseRequests.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export purchase requests:", error);
            showAlert({
                type: "error",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    return (

        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title="Purchase Request Approval"
                subtitle="Approve or reject Purchase Requests reviewed by Procurement Staff."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL PURCHASE REQUESTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalPRs}</p>
                        <p style={styles.statSubtext}>All records</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconWallet />
                        <p style={styles.statLabel}>TOTAL AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            ₱{totalAmount.toLocaleString("en-PH", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClock />
                        <p style={styles.statLabel}>PENDING APPROVAL</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{pendingApproval}</p>
                        <p style={styles.statSubtext}>Awaiting decision</p>
                    </div>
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
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by PR number, department, or purpose..."
                        style={styles.searchInput}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={styles.select}
                >
                    <option value="ALL">All Status</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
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
                        disabled={filteredPurchaseRequests.length === 0 || exporting}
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

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Purchase Request List</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}>PR Number</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Purpose</th>

                                <th className="text-uppercase small fw-semibold py-3  text-end" style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}>Total Amount</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}>Submitted Date</th>

                                <th className="text-uppercase small fw-semibold py-3  text-center" style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", paddingRight: "10px" }}>Status</th>

                                <th
                                    width="100"
                                    className="text-uppercase small fw-semibold py-3  text-center"
                                    style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", paddingLeft: "10px" }}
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
                                                colSpan="7"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "var(--brand-primary)" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    paginatedPurchaseRequests.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="7" className="text-center py-4 text-muted">
                                                    No Purchase Request awaiting approval.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        paginatedPurchaseRequests.map((pr) => (

                                            <tr key={pr.id}>

                                                <td className="ps-3" style={{ whiteSpace: "nowrap" }}>
                                                    <strong style={{ color: "#2B2B2B" }}>
                                                        {pr.pr_number}
                                                    </strong>
                                                    <div style={styles.rowSubtext}>
                                                        Purchase Request
                                                    </div>
                                                </td>

                                                <td>
                                                    {pr.department_name}
                                                </td>

                                                <td style={{ fontSize: "13px" }}>
                                                    {pr.purpose}
                                                </td>

                                                <td className="text-end fw-semibold" style={{ whiteSpace: "nowrap" }}>
                                                    {formatCurrency(pr.total_amount)}
                                                </td>

                                                <td style={{ whiteSpace: "nowrap" }}>
                                                    {pr.submitted_at
                                                        ? formatDate(pr.submitted_at)
                                                        : "-"}
                                                </td>

                                                <td className="text-center" style={{ paddingRight: "10px" }}>
                                                    {renderStatusBadge(pr.status)}

                                                    {pr.procurement_activity?.status === "MODE_RECOMMENDED" && (
                                                        <div style={{ marginTop: "6px" }}>
                                                            <span
                                                                className="badge rounded-pill px-2 py-1"
                                                                style={{
                                                                    backgroundColor: "#FFF4DA",
                                                                    color: "#B8860B",
                                                                    fontSize: "0.68rem",
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                Method Approval
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="text-center" style={{ paddingLeft: "10px" }}>
                                                    {pr.procurement_activity?.status === "MODE_RECOMMENDED" ? (
                                                        <Link
                                                            to={`/head/procurement/${pr.id}`}
                                                            style={{
                                                                backgroundColor: "#B8860B",
                                                                color: "#fff",
                                                                borderRadius: "6px",
                                                                padding: "0.35rem 0.75rem",
                                                                fontSize: "0.8rem",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                textDecoration: "none",
                                                            }}
                                                        >
                                                            Review Method
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            to={`/head/pr/${pr.id}`}
                                                            style={{
                                                                backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)",
                                                                color: "#fff",
                                                                borderRadius: "6px",
                                                                padding: "0.35rem 0.9rem",
                                                                fontSize: "0.8rem",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                textDecoration: "none",
                                                            }}
                                                        >
                                                            View
                                                        </Link>
                                                    )}

                                                </td>

                                            </tr>

                                        ))

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredPurchaseRequests.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(safePage * ITEMS_PER_PAGE, filteredPurchaseRequests.length)} of {filteredPurchaseRequests.length} Purchase Requests
                </span>
                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                ‹
                            </button>
                        </li>
                        {Array.from({ length: totalPages }, (_, index) => (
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
                        <li className={`page-item ${safePage === totalPages ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

        </ProcurementHeadLayout>
    );
};

export default PurchaseRequestList;

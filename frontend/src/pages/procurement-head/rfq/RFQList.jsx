import { useEffect, useMemo, useRef, useState } from "react";
import { Table, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getRFQs } from "../../../services/rfqService";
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

const getParticipatingPRs = (rfq) => {
    if (!Array.isArray(rfq?.purchase_requests)) return [];
    const seen = new Set();
    return rfq.purchase_requests.filter((pr) => {
        const key = pr?.id || pr?.pr_number;
        if (!key) return true;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

const isConsolidatedRFQ = (rfq) => {
    if (typeof rfq?.is_consolidated === "boolean") return rfq.is_consolidated;
    if (rfq?.rfq_type) return String(rfq.rfq_type).toUpperCase() === "CONSOLIDATED";
    return Number(rfq?.participating_pr_count ?? getParticipatingPRs(rfq).length) > 1;
};

const getParticipatingPRNumbers = (rfq) =>
    getParticipatingPRs(rfq)
        .map((pr) => pr?.pr_number)
        .filter(Boolean);

const getParticipatingDepartments = (rfq) => {
    const listedDepartments = Array.isArray(rfq?.participating_departments)
        ? rfq.participating_departments.map((department) =>
            typeof department === "string" ? department : department?.name
        ).filter(Boolean)
        : [];
    if (listedDepartments.length) return [...new Set(listedDepartments)];

    const participantDepartments = getParticipatingPRs(rfq)
        .map((pr) => pr?.department_name || pr?.department)
        .filter(Boolean);
    return [...new Set(participantDepartments)];
};

/* ---------- Styles ---------- */

const styles = {
    createBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "14px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        whiteSpace: "nowrap",
        textDecoration: "none",
        fontFamily,
        flexShrink: 0,
    },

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

    viewButton: {
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        color: "#FFFFFF",
        border: "none",
        borderRadius: "6px",
        padding: "0.4rem 0.8rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
        display: "inline-block",
        textDecoration: "none",
    },

    rowSubtext: {
        fontSize: "12px",
        color: "#6B6B6B",
        fontWeight: 500,
        marginTop: "2px",
        fontFamily,
    },
};

/* ---------- Icons ---------- */

const IconClipboard = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <rect x="6" y="4" width="12" height="17" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3" rx="1" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M9 11h6M9 15h6" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconPen = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M4 20l4.2-.9L19 8.3a1.7 1.7 0 000-2.4l-1.9-1.9a1.7 1.7 0 00-2.4 0L4 14.8 3 20z"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinejoin="round"
        />
        <path d="M13 6.5l4.5 4.5" stroke={CRIMSON} strokeWidth="1.7" />
    </svg>
);

const IconRadio = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle cx="12" cy="12" r="2.3" fill={CRIMSON} />
        <path
            d="M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7M5.5 5.5a9.5 9.5 0 000 13M18.5 5.5a9.5 9.5 0 010 13"
            stroke={CRIMSON}
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const IconLock = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <rect x="5" y="10.5" width="14" height="9.5" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M8 10.5V7.5a4 4 0 018 0v3" stroke={CRIMSON} strokeWidth="1.7" />
        <circle cx="12" cy="15" r="1.4" fill={CRIMSON} />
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
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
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

const IconPlus = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
);

/* ---------- Status ---------- */

const statusStyles = {
    DRAFT: { bg: "#F1F1F1", color: "#6B6B6B" },
    PUBLISHED: { bg: "#E3F6E8", color: "#1E8E4C" },
    CLOSED: { bg: "#FFF4DA", color: "#B8860B" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: "#1E86A8" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E" },
    AWARDED: { bg: "#EFE5FA", color: "#5B21B6" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B" },
};

/* ---------- Component ---------- */

const RFQList = () => {
    const { showAlert } = useAlert();

    const [rfqs, setRFQs] = useState([]);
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

    /* ---------- Load ---------- */

    useEffect(() => {
        fetchRFQs();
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

    const fetchRFQs = async () => {
        try {
            setLoading(true);

            const response = await getRFQs();

            setRFQs(response?.data?.data || []);
        } catch (error) {
            console.error("Error fetching RFQs:", error);
            setRFQs([]);
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Filtering ---------- */

    const filteredRFQs = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return rfqs.filter((rfq) => {
            const rfqNumber = rfq.rfq_number || "";
            const title = rfq.title || "";
            const consolidated = isConsolidatedRFQ(rfq);
            const prNumbers = consolidated
                ? getParticipatingPRNumbers(rfq)
                : [rfq.pr_number || rfq.purchase_request?.pr_number].filter(Boolean);
            const departments = consolidated
                ? getParticipatingDepartments(rfq)
                : [rfq.department_name || rfq.purchase_request?.department_name || rfq.purchase_request?.department].filter(Boolean);
            const procurementMethod = rfq.procurement_method || "";
            const status = rfq.status || "";

            const matchesStatus =
                statusFilter === "ALL" ||
                status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                rfqNumber.toLowerCase().includes(keyword) ||
                title.toLowerCase().includes(keyword) ||
                prNumbers.some((prNumber) => prNumber.toLowerCase().includes(keyword)) ||
                departments.some((department) => department.toLowerCase().includes(keyword)) ||
                procurementMethod.toLowerCase().includes(keyword) ||
                status.toLowerCase().includes(keyword);

            const closing = rfq.closing_date
                ? new Date(rfq.closing_date)
                : null;

            const matchesDateFrom =
                !dateFrom ||
                (closing &&
                    closing >=
                    new Date(`${dateFrom}T00:00:00`));

            const matchesDateTo =
                !dateTo ||
                (closing &&
                    closing <=
                    new Date(`${dateTo}T23:59:59`));

            return (
                matchesStatus &&
                matchesSearch &&
                matchesDateFrom &&
                matchesDateTo
            );
        });
    }, [
        rfqs,
        search,
        statusFilter,
        dateFrom,
        dateTo,
    ]);

    /* ---------- KPI ---------- */

    const kpis = useMemo(() => {
        return {
            total: filteredRFQs.length,

            draft: filteredRFQs.filter(
                (rfq) => rfq.status === "DRAFT"
            ).length,

            published: filteredRFQs.filter(
                (rfq) => rfq.status === "PUBLISHED"
            ).length,

            closed: filteredRFQs.filter(
                (rfq) => rfq.status === "CLOSED"
            ).length,
        };
    }, [filteredRFQs]);

    /* ---------- Pagination ---------- */

    const pageCount = Math.max(
        1,
        Math.ceil(filteredRFQs.length / pageSize)
    );

    const safePage = Math.min(
        currentPage,
        pageCount
    );

    const visibleRFQs = filteredRFQs.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /* ---------- Helpers ---------- */

    const getStatusStyle = (status) => {
        return (
            statusStyles[status] || {
                bg: "#EAEAEA",
                color: "#555555",
            }
        );
    };

    const formatDate = (date) => {
        if (!date) return "-";

        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return "-";

        return parsed.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getRFQDetailsRoute = (rfq) => {
        switch (rfq.status) {
            case "RECOMMENDED":
                return `/head/recommendations/${rfq.id}`;

            case "AWARDED":
                return `/head/awarded/${rfq.id}`;

            default:
                return `/head/rfq/${rfq.id}`;
        }
    };

    const getExcelStatusStyle = (status) => {
        if (status === "PUBLISHED" || status === "AWARDED") return XF.STATUS_GREEN;
        if (status === "CANCELLED") return XF.STATUS_RED;
        if (
            status === "CLOSED" ||
            status === "UNDER_EVALUATION" ||
            status === "RECOMMENDED"
        ) {
            return XF.STATUS_YELLOW;
        }
        return XF.STATUS_GREY;
    };

    /* ---------- Export ---------- */

    const buildExportRows = () =>
        filteredRFQs.map((rfq) => {
            const closingDate = rfq.closing_date ? new Date(rfq.closing_date) : null;
            const validClosingDate =
                closingDate && !Number.isNaN(closingDate.getTime()) ? closingDate : null;
            const status = String(rfq.status || "-").replaceAll("_", " ");

            return {
                rfqNumber: rfq.rfq_number || "-",
                title: rfq.title || "-",
                prNumber: isConsolidatedRFQ(rfq)
                    ? getParticipatingPRNumbers(rfq).join(", ") || "Participants unavailable"
                    : rfq.pr_number || rfq.purchase_request?.pr_number || "-",
                department: isConsolidatedRFQ(rfq)
                    ? getParticipatingDepartments(rfq).join(", ") || "Multiple departments"
                    : rfq.department_name || rfq.purchase_request?.department_name || rfq.purchase_request?.department || "-",
                closingDate: validClosingDate,
                invited: String(rfq.invited_suppliers ?? 0),
                quotations: String(rfq.quotation_count ?? 0),
                status,
                statusStyle: getExcelStatusStyle(rfq.status),
                statusBadge: {
                    label: status,
                    ...getStatusStyle(rfq.status),
                },
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "RFQ List",
            columns: [
                { header: "RFQ Number", width: 22 },
                { header: "Title", width: 36 },
                { header: "PR Number", width: 22 },
                { header: "Department", width: 28 },
                { header: "Closing Date", width: 24 },
                { header: "Invited Suppliers", width: 18 },
                { header: "Quotations", width: 16 },
                { header: "Status", width: 20 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.rfqNumber },
                { type: "text", style: XF.TEXT, value: row.title },
                { type: "text", style: XF.TEXT, value: row.prNumber },
                { type: "text", style: XF.TEXT, value: row.department },
                { type: "date", style: XF.DATE, value: row.closingDate },
                { type: "text", style: XF.TEXT, value: row.invited },
                { type: "text", style: XF.TEXT, value: row.quotations },
                {
                    type: "text",
                    style: row.statusStyle,
                    value: row.status,
                },
            ]),
        });

        downloadBlob(blob, `rfq-management-${Date.now()}.xlsx`);
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "rfq-management",
            title: "Requests for Quotation",
            recordCount: `${rows.length} RFQ${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "RFQ Number", value: (row) => row.rfqNumber, emphasis: true },
                { header: "Title", value: (row) => row.title },
                { header: "PR Number", value: (row) => row.prNumber },
                { header: "Department", value: (row) => row.department },
                {
                    header: "Closing Date",
                    value: (row) => row.closingDate?.toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                    }) || "-",
                    align: "center",
                },
                { header: "Invited", value: (row) => row.invited, align: "center" },
                { header: "Quotations", value: (row) => row.quotations, align: "center" },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredRFQs.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export RFQ list:", error);
            showAlert({
                type: "error",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    /* ---------- Render ---------- */

    return (
        <ProcurementHeadLayout>
            <div
                className="container-fluid p-0"
                style={{ fontFamily }}
            >
                <PageHeader
                    title="RFQ Management"
                    subtitle="Manage all Requests for Quotation."
                // actionButton={
                //     <Link to="/head/rfq/create" style={styles.createBtn}>
                //         <IconPlus />
                //         Create RFQ
                //     </Link>
                // }
                />

                {/* ---------- KPI Cards ---------- */}

                <div style={styles.cardGrid}>
                    {/* Total RFQs */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClipboard />

                            <p style={styles.statLabel}>
                                TOTAL RFQS
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.total}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            All records
                        </p>
                    </div>

                    {/* Draft */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconPen />

                            <p style={styles.statLabel}>
                                DRAFT
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.draft}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Pending publish
                        </p>
                    </div>

                    {/* Published */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconRadio />

                            <p style={styles.statLabel}>
                                PUBLISHED
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p
                                style={{
                                    ...styles.statValue,
                                    color: "#1E7E34",
                                }}
                            >
                                {kpis.published}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Open to suppliers
                        </p>
                    </div>

                    {/* Closed */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconLock />

                            <p style={styles.statLabel}>
                                CLOSED
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.closed}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Completed
                        </p>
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
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search RFQ number, PR number, title..."
                            style={styles.searchInput}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                        style={styles.select}
                    >
                        <option value="ALL">
                            All Status
                        </option>

                        <option value="DRAFT">
                            Draft
                        </option>

                        <option value="PUBLISHED">
                            Published
                        </option>

                        <option value="CLOSED">
                            Closed
                        </option>

                        <option value="UNDER_EVALUATION">
                            Under Evaluation
                        </option>

                        <option value="RECOMMENDED">
                            Recommended
                        </option>

                        <option value="AWARDED">
                            Awarded
                        </option>

                        <option value="CANCELLED">
                            Cancelled
                        </option>
                    </select>

                    <div style={styles.dateFieldWrap}>
                        <span style={styles.dateLabel}>
                            From
                        </span>

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) =>
                                setDateFrom(e.target.value)
                            }
                            style={styles.dateInput}
                        />
                    </div>

                    <div style={styles.dateFieldWrap}>
                        <span style={styles.dateLabel}>
                            To
                        </span>

                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) =>
                                setDateTo(e.target.value)
                            }
                            style={styles.dateInput}
                        />
                    </div>

                    <div ref={exportMenuRef} style={styles.exportWrap}>
                        <button
                            type="button"
                            style={styles.exportBtn}
                            onClick={() => setExportOpen((open) => !open)}
                            disabled={filteredRFQs.length === 0 || exporting}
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
                            borderRadius:
                                "0.375rem 0.375rem 0 0",
                        }}
                    >
                        <span
                            className="fw-bold"
                            style={{ fontFamily }}
                        >
                            All RFQs
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner
                                animation="border"
                                style={{
                                    color: CRIMSON,
                                }}
                            />
                        </div>
                    ) : (
                        <Table
                            responsive
                            className="align-middle mb-0"
                            style={{ fontFamily }}
                        >
                            <thead>
                                <tr
                                    style={{
                                        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                    }}
                                >
                                    <th
                                        className="text-uppercase small fw-semibold py-3 ps-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        RFQ No.
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        PR No.
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Department
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Closing
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Status
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Invited
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Quotations
                                    </th>

                                    <th
                                        width="140"
                                        className="text-uppercase small fw-semibold py-3 text-center pe-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleRFQs.length > 0 ? (
                                    visibleRFQs.map((rfq) => {
                                        const badge =
                                            getStatusStyle(
                                                rfq.status
                                            );

                                        return (
                                            <tr key={rfq.id}>
                                                <td className="ps-3">
                                                    <div className="fw-bold">
                                                        {rfq.rfq_number || "-"}
                                                    </div>

                                                    <div style={styles.rowSubtext}>
                                                        {rfq.title}
                                                    </div>
                                                </td>

                                                <td className="text-nowrap">
                                                    {isConsolidatedRFQ(rfq) ? (
                                                        <>
                                                            <span className="badge text-bg-info">Consolidated · {rfq.participating_pr_count ?? getParticipatingPRs(rfq).length} PRs</span>
                                                            <div className="small text-muted mt-1">
                                                                {getParticipatingPRNumbers(rfq).join(", ") || "Participants unavailable"}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {rfq.pr_number || rfq.purchase_request?.pr_number || "-"}
                                                            <div><span className="badge text-bg-light mt-1">Legacy RFQ</span></div>
                                                        </>
                                                    )}
                                                </td>

                                                <td>
                                                    <div>{isConsolidatedRFQ(rfq)
                                                        ? getParticipatingDepartments(rfq).join(", ") || "Multiple departments"
                                                        : rfq.department_name || rfq.purchase_request?.department_name || rfq.purchase_request?.department || "-"}</div>
                                                    {rfq.procurement_method && <div className="small text-muted">{String(rfq.procurement_method).replaceAll("_", " ")}</div>}
                                                </td>

                                                <td className="text-center">
                                                    {formatDate(
                                                        rfq.closing_date
                                                    )}
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor:
                                                                badge.bg,
                                                            color:
                                                                badge.color,
                                                            fontWeight: 600,
                                                            fontSize:
                                                                "0.75rem",
                                                        }}
                                                    >
                                                        {String(
                                                            rfq.status ||
                                                            "-"
                                                        ).replaceAll(
                                                            "_",
                                                            " "
                                                        )}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    {rfq.invited_suppliers ?? 0}
                                                </td>

                                                <td className="text-center">
                                                    {rfq.quotation_count ?? 0}
                                                </td>

                                                <td className="text-center pe-3">
                                                    <Link
                                                        to={getRFQDetailsRoute(
                                                            rfq
                                                        )}
                                                        style={
                                                            styles.viewButton
                                                        }
                                                    >
                                                        VIEW DETAILS
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="text-center py-4 text-muted"
                                        >
                                            No RFQs found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </div>

                {/* ---------- Pagination ---------- */}

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span
                        className="small text-muted"
                        style={{ fontFamily }}
                    >
                        Showing{" "}
                        {filteredRFQs.length === 0
                            ? 0
                            : (safePage - 1) * pageSize + 1}
                        -
                        {Math.min(
                            safePage * pageSize,
                            filteredRFQs.length
                        )}{" "}
                        of {filteredRFQs.length} RFQs
                    </span>

                    <nav>
                        <ul className="pagination pagination-sm mb-0">
                            <li
                                className={`page-item ${safePage === 1
                                    ? "disabled"
                                    : ""
                                    }`}
                            >
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage(
                                            (prev) =>
                                                Math.max(
                                                    prev - 1,
                                                    1
                                                )
                                        )
                                    }
                                >
                                    ‹
                                </button>
                            </li>

                            {Array.from(
                                { length: pageCount },
                                (_, index) => (
                                    <li
                                        className={`page-item ${safePage ===
                                            index + 1
                                            ? "active"
                                            : ""
                                            }`}
                                        key={index + 1}
                                    >
                                        <button
                                            className="page-link"
                                            style={
                                                safePage ===
                                                    index + 1
                                                    ? {
                                                        backgroundColor:
                                                            CRIMSON,
                                                        borderColor:
                                                            CRIMSON,
                                                    }
                                                    : {}
                                            }
                                            onClick={() =>
                                                setCurrentPage(
                                                    index + 1
                                                )
                                            }
                                        >
                                            {index + 1}
                                        </button>
                                    </li>
                                )
                            )}

                            <li
                                className={`page-item ${safePage ===
                                    pageCount
                                    ? "disabled"
                                    : ""
                                    }`}
                            >
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage(
                                            (prev) =>
                                                Math.min(
                                                    prev + 1,
                                                    pageCount
                                                )
                                        )
                                    }
                                >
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

export default RFQList;

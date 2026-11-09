import SupplierLayout from "../../../../layouts/SupplierLayout";
import PageHeader from "../../../../components/supplier/SupplierPageHeader";

import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from "react-router-dom";

import { getMyRFQs } from "../../../../services/supplierRFQService";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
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
        minWidth: 0,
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
        textTransform: "uppercase",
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
        width: "100%",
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
        maxWidth: "220px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        cursor: "pointer",
        flex: "0 1 200px",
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
        color: "var(--brand-primary-foreground)",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    /* ---------- Buttons ---------- */
    actionBtn: {
        height: "34px",
        borderRadius: "6px",
        border: "none",
        padding: "0 16px",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        backgroundColor: CRIMSON,
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    actionBtnDisabled: {
        height: "34px",
        borderRadius: "6px",
        border: "none",
        padding: "0 16px",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: "#C9A2A6",
        cursor: "not-allowed",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Simple CSV export helper (matches ProcurementHead RFQList) ---------- */
const exportToCSV = (rows, filename) => {
    if (!rows.length) return;

    const headers = Object.keys(rows[0]);
    const csvLines = [
        headers.join(","),
        ...rows.map((row) =>
            headers
                .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
                .join(",")
        ),
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/* ---------- Responsive CSS ----------
   Handles the pieces inline styles can't express (media queries) without
   touching any logic, API calls, or state. */
const responsiveCss = `
.rfq-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-top: 8px;
    margin-bottom: 16px;
}
@media (max-width: 992px) {
    .rfq-kpi-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
@media (max-width: 576px) {
    .rfq-kpi-grid {
        grid-template-columns: 1fr;
    }
}

.rfq-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    gap: 12px;
    flex-wrap: wrap;
}

/* ---------- Search / filter bar ----------
   Desktop/tablet (>768px): search input, select, date range, and export
   button all sit in one row exactly as designed — the wrapper divs below
   use "display: contents" so they don't add any layout of their own.
   Mobile (<=768px): collapses to a compact "Search + Filters toggle" row.
   The dropdown / date range / export button hide behind the toggle so
   the card doesn't dominate the screen by default. */
.rfq-search-bar {
    flex-wrap: wrap;
    row-gap: 12px;
}

.rfq-search-row { display: contents; }
.rfq-filters-collapse { display: contents; }
.rfq-date-row { display: contents; }
.rfq-filters-toggle { display: none; }
.rfq-filters-badge { display: none; }

@media (max-width: 992px) {
    .rfq-search-bar .rfq-search-input-wrap {
        flex: 1 1 220px;
        max-width: none;
    }
    .rfq-search-bar select {
        flex: 0 1 200px !important;
        min-width: 160px;
        max-width: 200px !important;
    }
}

@media (max-width: 768px) {
    .rfq-search-bar {
        flex-direction: column;
        align-items: stretch !important;
    }

    .rfq-search-row {
        display: flex;
        width: 100%;
        gap: 12px;
        align-items: center;
    }
    .rfq-search-row .rfq-search-input-wrap {
        flex: 1 1 auto !important;
        max-width: none !important;
    }

    .rfq-filters-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 0 0 auto;
        height: 40px;
        padding: 0 14px;
        border-radius: 10px;
        border: 1px solid #E8E6E1;
        background: #FFFFFF;
        color: ${CRIMSON};
        font-weight: 600;
        font-size: 13px;
        white-space: nowrap;
        cursor: pointer;
        font-family: inherit;
        position: relative;
    }
    .rfq-filters-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 16px;
        height: 16px;
        border-radius: 999px;
        background: ${CRIMSON};
        color: var(--brand-primary-foreground);
        font-size: 10px;
        font-weight: 700;
        padding: 0 4px;
        line-height: 1;
    }

    .rfq-filters-collapse {
        display: none;
        flex-direction: column;
        gap: 12px;
        width: 100%;
    }
    .rfq-filters-collapse.is-open {
        display: flex;
    }
    .rfq-filters-collapse select {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        flex: none !important;
    }

    .rfq-date-row {
        display: flex;
        gap: 12px;
        width: 100%;
    }
    .rfq-date-row .rfq-date-field {
        flex: 1 1 50%;
        min-width: 0;
    }
    .rfq-date-row .rfq-date-field input {
        min-width: 0;
        flex: 1;
        width: 100%;
    }

    .rfq-filters-collapse .rfq-export-btn {
        margin-left: 0 !important;
        width: 100%;
        justify-content: center;
    }
}

@media (max-width: 420px) {
    .rfq-date-row {
        flex-direction: column;
    }
    .rfq-date-row .rfq-date-field {
        flex: 1 1 100%;
        width: 100%;
        justify-content: space-between;
    }
}

.rfq-footer-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.75rem;
    gap: 10px;
    flex-wrap: wrap;
}
@media (max-width: 576px) {
    .rfq-footer-row {
        justify-content: center;
        text-align: center;
    }
    .rfq-footer-row nav {
        width: 100%;
        display: flex;
        justify-content: center;
    }
}

.rfq-action-btn {
    width: auto;
}
@media (max-width: 576px) {
    .rfq-action-btn {
        width: 100%;
    }
}

/* ---------- RFQ table: fits its own container, never scrolls sideways ----------
   table-layout:fixed with percentage columns is applied unconditionally —
   percentages size against the table's actual container (which may be
   narrower than the browser window, e.g. inside a sidebar layout), so this
   guarantees no overflow regardless of viewport width. */
.rfq-table {
    table-layout: fixed;
    width: 100%;
}
.rfq-col-no { width: 14%; }
.rfq-col-title { width: 26%; }
.rfq-col-date { width: 18%; }
.rfq-col-invite { width: 15%; }
.rfq-col-status { width: 15%; }
.rfq-col-action { width: 12%; }

.rfq-table th {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.rfq-table td {
    overflow-wrap: break-word;
}
.rfq-table .rfq-label-short {
    display: none;
}
.rfq-table td .rfq-desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.rfq-table td .rfq-rfqno,
.rfq-table td .rfq-date {
    display: block;
}
.rfq-table .rfq-action-btn {
    white-space: normal !important;
    line-height: 1.15;
    width: 100% !important;
    padding-left: 4px !important;
    padding-right: 4px !important;
    font-size: 0.78rem !important;
}

/* Ease padding/font down a notch once things start feeling tight */
@media (max-width: 992px) {
    .rfq-col-no { width: 13%; }
    .rfq-col-title { width: 25%; }
    .rfq-col-date { width: 18%; }
    .rfq-col-invite { width: 15%; }
    .rfq-col-status { width: 15%; }
    .rfq-col-action { width: 14%; }

    .rfq-table th, .rfq-table td {
        padding-left: 10px !important;
        padding-right: 10px !important;
        font-size: 0.82rem;
    }
    .rfq-table .badge {
        font-size: 0.68rem !important;
        padding: 5px 8px !important;
    }
    .rfq-table .rfq-action-btn {
        font-size: 0.72rem !important;
        padding: 0 6px !important;
    }
}

/* Below this point there just isn't room for full labels, so abbreviate
   and shrink further — the columns themselves never lose their percentage
   share, so the table still can't overflow */
@media (max-width: 768px) {
    .rfq-col-no { width: 15%; }
    .rfq-col-title { width: 24%; }
    .rfq-col-date { width: 18%; }
    .rfq-col-invite { width: 14%; }
    .rfq-col-status { width: 14%; }
    .rfq-col-action { width: 15%; }

    .rfq-table th, .rfq-table td {
        padding-left: 6px !important;
        padding-right: 6px !important;
        font-size: 0.72rem;
    }
    .rfq-table td .rfq-desc {
        font-size: 0.64rem;
        -webkit-line-clamp: 1;
    }
    .rfq-table td .rfq-days-left {
        font-size: 0.64rem;
    }
    .rfq-table .badge {
        font-size: 0.6rem !important;
        padding: 4px 5px !important;
        white-space: normal;
    }
    .rfq-table .rfq-action-btn {
        height: 30px !important;
        padding: 0 6px !important;
        font-size: 0.64rem !important;
    }
    .rfq-table .rfq-label-full {
        display: none;
    }
    .rfq-table .rfq-label-short {
        display: inline;
    }
}

@media (max-width: 480px) {
    .rfq-col-no { width: 14%; }
    .rfq-col-title { width: 22%; }
    .rfq-col-date { width: 17%; }
    .rfq-col-invite { width: 15%; }
    .rfq-col-status { width: 15%; }
    .rfq-col-action { width: 17%; }

    .rfq-table th, .rfq-table td {
        padding-left: 4px !important;
        padding-right: 4px !important;
        font-size: 0.62rem;
    }
    .rfq-table td .rfq-desc,
    .rfq-table td .rfq-days-left {
        display: none;
    }
    .rfq-table .badge {
        font-size: 0.52rem !important;
        padding: 3px 4px !important;
    }
    .rfq-table .rfq-action-btn {
        height: 26px !important;
        padding: 0 3px !important;
        font-size: 0.55rem !important;
    }
}
`;

/* ---------- Icons ---------- */
const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke={CRIMSON} strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke={CRIMSON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconAward = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="8" r="5" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M8.5 12.5L7 21l5-2.5 5 2.5-1.5-8.5" stroke={CRIMSON} strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconSearch = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const IconFilter = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 5h16M7 12h10M10 19h4" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const RFQList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [rfqs, setRFQs] = useState([]);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [showFilters, setShowFilters] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadRFQs();
    }, [])

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filter, dateFrom, dateTo]);

    const loadRFQs = async () => {
        try {
            const response = await getMyRFQs();
            setRFQs(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false)
        }
    }

    const filteredRFQs = useMemo(() => {
        return rfqs.filter((rfq) => {
            const matchesSearch =
                rfq.rfq_number
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                rfq.title
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "ALL"
                    ? true
                    : rfq.invitation_status === filter;

            const closing = rfq.closing_date ? new Date(rfq.closing_date) : null;

            const matchesFrom =
                !dateFrom || (closing && closing >= new Date(dateFrom));

            const matchesTo =
                !dateTo || (closing && closing <= new Date(dateTo));

            return matchesSearch && matchesFilter && matchesFrom && matchesTo;
        });
    }, [rfqs, search, filter, dateFrom, dateTo]);

    const activeFilterCount =
        (filter !== "ALL" ? 1 : 0) +
        (dateFrom ? 1 : 0) +
        (dateTo ? 1 : 0);

    const stats = useMemo(() => {
        return {
            open: rfqs.filter((r) => r.status === "PUBLISHED").length,

            submitted: rfqs.filter(
                (r) => r.invitation_status === "RESPONDED"
            ).length,

            awarded: rfqs.filter((r) => r.status === "AWARDED").length,

            closingSoon: rfqs.filter((r) => {
                const today = new Date();
                const closing = new Date(r.closing_date);

                const diff =
                    (closing - today) /
                    (1000 * 60 * 60 * 24);

                return diff <= 7 && diff >= 0;
            }).length,
        };
    }, [rfqs]);

    const invitationBadge = (status) => {
        switch (status) {
            case "INVITED":
                return { label: "INVITED", bg: "#E8EEFB", color: "#2452B8" };
            case "VIEWED":
                return { label: "VIEWED", bg: "#E1F5FE", color: "#0277BD" };
            case "RESPONDED":
                return { label: "RESPONDED", bg: "#E6F4EA", color: "#1E7E34" };
            case "DECLINED":
                return { label: "DECLINED", bg: "#FCE8E6", color: "#C62828" };
            default:
                return { label: status, bg: "#EAEAEA", color: "#555555" };
        }
    };

    const rfqStatusBadge = (status) => {
        switch (status) {
            case "PUBLISHED":
                return { label: "PUBLISHED", bg: "#E6F4EA", color: "#1E7E34" };
            case "UNDER_EVALUATION":
                return { label: "UNDER EVALUATION", bg: "#FFF3CD", color: "#8A6D00" };
            case "CLOSED":
                return { label: "CLOSED", bg: "#EAEAEA", color: "#555555" };
            case "AWARDED":
                return { label: "AWARDED", bg: "#E8EEFB", color: "#2452B8" };
            default:
                return { label: status, bg: "#F1F1F1", color: "#555555" };
        }
    };

    const daysLeft = (closingDate) => {
        const today = new Date();

        const closing = new Date(closingDate);

        const diff = Math.ceil(
            (closing - today) /
            (1000 * 60 * 60 * 24)
        );

        if (diff < 0) return "Closed";

        if (diff === 0) return "Closes Today";

        if (diff === 1) return "1 Day Left";

        return `${diff} Days Left`;
    };

    const handleExport = () => {
        const rows = filteredRFQs.map((rfq) => ({
            "RFQ Number": rfq.rfq_number,
            "Title": rfq.title,
            "Closing Date": rfq.closing_date ? new Date(rfq.closing_date).toLocaleDateString() : "-",
            "Invitation Status": rfq.invitation_status,
            "RFQ Status": rfq.status,
        }));
        exportToCSV(rows, `my_rfqs_${Date.now()}.csv`);
    };

    const pageCount = Math.max(1, Math.ceil(filteredRFQs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleRFQs = filteredRFQs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <SupplierLayout>
            <style>{responsiveCss}</style>
            <div className="container-fluid p-0">

                {/* Header */}
                <div className="rfq-header-row">
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Request for Quotations
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            View all procurement opportunities.
                        </p>
                    </div>
                </div>

                {/* KPI cards */}
                <div className="rfq-kpi-grid">

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClipboard />
                            <p style={styles.statLabel}>Open RFQs</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.open}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconCheckCircle />
                            <p style={styles.statLabel}>Submitted</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.submitted}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconAward />
                            <p style={styles.statLabel}>Awarded</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.awarded}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />
                            <p style={styles.statLabel}>Closing Soon</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.closingSoon}</p>
                        </div>
                    </div>

                </div>

                {/* Search / filter / date range / export bar */}
                <div className="rfq-search-bar" style={styles.searchBar}>

                    <div className="rfq-search-row">

                        <div className="rfq-search-input-wrap" style={styles.searchInputWrap}>
                            <span style={styles.searchIcon}>
                                <IconSearch />
                            </span>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search RFQ Number or Title..."
                                style={styles.searchInput}
                            />
                        </div>

                        <button
                            type="button"
                            className="rfq-filters-toggle"
                            onClick={() => setShowFilters((prev) => !prev)}
                        >
                            <IconFilter />
                            Filters
                            {activeFilterCount > 0 && (
                                <span className="rfq-filters-badge">{activeFilterCount}</span>
                            )}
                        </button>

                    </div>

                    <div className={`rfq-filters-collapse${showFilters ? " is-open" : ""}`}>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            style={styles.select}
                        >
                            <option value="ALL">All Invitations</option>
                            <option value="INVITED">Invited</option>
                            <option value="VIEWED">Viewed</option>
                            <option value="RESPONDED">Responded</option>
                            <option value="DECLINED">Declined</option>
                        </select>

                        <div className="rfq-date-row">

                            <div className="rfq-date-field" style={styles.dateFieldWrap}>
                                <span style={styles.dateLabel}>From</span>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    style={styles.dateInput}
                                />
                            </div>

                            <div className="rfq-date-field" style={styles.dateFieldWrap}>
                                <span style={styles.dateLabel}>To</span>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    style={styles.dateInput}
                                />
                            </div>

                        </div>

                        <button
                            className="rfq-export-btn"
                            style={styles.exportBtn}
                            onClick={handleExport}
                        >
                            <IconDownload />
                            Export List
                        </button>

                    </div>

                </div>

                {/* Table */}
                <div className="border rounded">

                    <div
                        className="d-flex align-items-center px-3 py-3"
                        style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ color: CRIMSON, fontFamily }}>Request for Quotations</span>
                    </div>

                    <div className="rfq-table-scroll">
                        <table className="table align-middle mb-0 rfq-table">
                            <colgroup>
                                <col className="rfq-col-no" />
                                <col className="rfq-col-title" />
                                <col className="rfq-col-date" />
                                <col className="rfq-col-invite" />
                                <col className="rfq-col-status" />
                                <col className="rfq-col-action" />
                            </colgroup>
                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>RFQ No.</th>
                                    <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Title</th>
                                    <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                        <span className="rfq-label-full">Closing Date</span>
                                        <span className="rfq-label-short">Closing</span>
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                        <span className="rfq-label-full">Invitation</span>
                                        <span className="rfq-label-short">Invite</span>
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Status</th>
                                    <th className="text-uppercase small fw-semibold py-3 pe-3 text-center" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <div className="spinner-border" style={{ color: CRIMSON }} />
                                        </td>
                                    </tr>
                                ) : visibleRFQs.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <h6 className="mb-1" style={{ fontFamily }}>No RFQs Found</h6>
                                            <p className="text-muted mb-0" style={{ fontFamily, fontSize: "0.85rem" }}>
                                                There are currently no RFQ invitations.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    visibleRFQs.map((rfq) => {
                                        const invBadge = invitationBadge(rfq.invitation_status);
                                        const statBadge = rfqStatusBadge(rfq.status);

                                        return (
                                            <tr key={rfq.id}>
                                                <td className="ps-3 fw-bold"><span className="rfq-rfqno">{rfq.rfq_number}</span></td>

                                                <td>
                                                    <div className="fw-semibold">{rfq.title}</div>
                                                    <small className="text-muted rfq-desc">{rfq.description}</small>
                                                </td>

                                                <td>
                                                    <div className="rfq-date">{new Date(rfq.closing_date).toLocaleDateString()}</div>
                                                    <small className="rfq-days-left" style={{ color: CRIMSON }}>{daysLeft(rfq.closing_date)}</small>
                                                </td>

                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{ backgroundColor: invBadge.bg, color: invBadge.color, fontWeight: 600, fontSize: "0.75rem" }}
                                                    >
                                                        {invBadge.label}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{ backgroundColor: statBadge.bg, color: statBadge.color, fontWeight: 600, fontSize: "0.75rem" }}
                                                    >
                                                        {statBadge.label}
                                                    </span>
                                                </td>

                                                <td className="text-center pe-3">
                                                    <button
                                                        className="rfq-action-btn"
                                                        style={styles.actionBtn}
                                                        onClick={() => navigate(`/supplier/rfqs/${rfq.id}`)}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer / pagination */}
                <div className="rfq-footer-row">
                    <span className="small text-muted" style={{ fontFamily }}>
                        Showing {filteredRFQs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredRFQs.length)} of {filteredRFQs.length} RFQs
                    </span>
                    <nav>
                        <ul className="pagination pagination-sm mb-0 flex-wrap">
                            <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                                <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                    ‹
                                </button>
                            </li>
                            {Array.from({ length: pageCount }, (_, index) => (
                                <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                    <button
                                        className="page-link"
                                        style={safePage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON } : {}}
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
        </SupplierLayout>
    );
}

export default RFQList;

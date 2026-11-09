import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FileCheck2, Clock3, Trophy, XCircle, Search, Download, Filter } from "lucide-react";

import { getMyQuotations } from "../../services/supplierQuotationService";

import { useAlert } from "../../contexts/useAlert";

const CRIMSON = "var(--brand-primary)";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const TABS = [
    { label: "All", value: "All" },
    { label: "Submitted", value: "Submitted" },
    { label: "Under Evaluation", value: "Under Evaluation" },
    { label: "Awarded", value: "Awarded" },
    { label: "Not Recommended", value: "Not Recommended" },
    { label: "Not Awarded", value: "Not Awarded" },
    { label: "Cancelled", value: "Cancelled" },
];

const statusStyles = {

    SUBMITTED: {
        bg: "#eef2ff",
        color: "#4338ca",
        border: "#c7d2fe",
    },

    UNDER_EVALUATION: {
        bg: "#fff4e0",
        color: "#a05c00",
        border: "#f5d080",
    },

    RECOMMENDED: {
        bg: "#e7f3ff",
        color: "#0b63b6",
        border: "#9cc7f5",
    },

    AWARDED: {
        bg: "#e6f9f0",
        color: "#1a7a45",
        border: "#7dd4a8",
    },

    NOT_RECOMMENDED: {
        bg: "#fde8e8",
        color: "#7a1620",
        border: "#f0a0a0",
    },

    NOT_AWARDED: {
        bg: "#fde8e8",
        color: "#7a1620",
        border: "#f0a0a0",
    },

    CANCELLED: {
        bg: "#f0f0f0",
        color: "#4b5563",
        border: "#d1d5db",
    }

};

const STATUS_LABELS = {
    SUBMITTED: "Submitted",
    UNDER_EVALUATION: "Under Evaluation",
    RECOMMENDED: "Recommended",
    NOT_RECOMMENDED: "Not Awarded",
    NOT_AWARDED: "Not Awarded",
    AWARDED: "Awarded",
    CANCELLED: "Cancelled"
};

const formatPeso = (n) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
        fontSize: "26px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },

    /* ---------- Search / Filter bar (mirrors RFQList exactly) ---------- */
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
        display: "flex",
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
};

/* ---------- Simple CSV export helper (matches RFQList pattern) ---------- */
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
   Mirrors the RFQList pattern exactly: desktop/tablet keeps search input,
   select, date range, and export button in one row via "display: contents"
   wrappers. Mobile (<=768px) collapses the select/date/export group behind
   a "Filters" toggle so the search bar doesn't dominate the screen. */
const responsiveCss = `
.mq-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-top: 8px;
    margin-bottom: 16px;
}
@media (max-width: 992px) {
    .mq-kpi-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
@media (max-width: 576px) {
    .mq-kpi-grid {
        grid-template-columns: 1fr;
    }
}

/* ---------- Search / filter bar ---------- */
.mq-search-bar {
    flex-wrap: wrap;
    row-gap: 12px;
}

.mq-search-row { display: contents; }
.mq-filters-collapse { display: contents; }
.mq-date-row { display: contents; }
.mq-filters-toggle { display: none; }
.mq-filters-badge { display: none; }

@media (max-width: 992px) {
    .mq-search-bar .mq-search-input-wrap {
        flex: 1 1 220px;
        max-width: none;
    }
    .mq-search-bar select {
        flex: 0 1 200px !important;
        min-width: 160px;
        max-width: 200px !important;
    }
}

@media (max-width: 768px) {
    .mq-search-bar {
        flex-direction: column;
        align-items: stretch !important;
    }

    .mq-search-row {
        display: flex;
        width: 100%;
        gap: 12px;
        align-items: center;
    }
    .mq-search-row .mq-search-input-wrap {
        flex: 1 1 auto !important;
        max-width: none !important;
    }

    .mq-filters-toggle {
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
    .mq-filters-badge {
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

    .mq-filters-collapse {
        display: none;
        flex-direction: column;
        gap: 12px;
        width: 100%;
    }
    .mq-filters-collapse.is-open {
        display: flex;
    }
    .mq-filters-collapse select {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        flex: none !important;
    }

    .mq-date-row {
        display: flex;
        gap: 12px;
        width: 100%;
    }
    .mq-date-row .mq-date-field {
        flex: 1 1 50%;
        min-width: 0;
    }
    .mq-date-row .mq-date-field input {
        min-width: 0;
        flex: 1;
        width: 100%;
    }

    .mq-filters-collapse .mq-export-btn {
        margin-left: 0 !important;
        width: 100%;
        justify-content: center;
    }
}

@media (max-width: 420px) {
    .mq-date-row {
        flex-direction: column;
    }
    .mq-date-row .mq-date-field {
        flex: 1 1 100%;
        width: 100%;
        justify-content: space-between;
    }
}

.mq-footer-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.75rem;
    gap: 10px;
    flex-wrap: wrap;
}
@media (max-width: 576px) {
    .mq-footer-row {
        justify-content: center;
        text-align: center;
    }
    .mq-footer-row nav {
        width: 100%;
        display: flex;
        justify-content: center;
    }
}

.mq-action-btn {
    width: auto;
}
@media (max-width: 576px) {
    .mq-action-btn {
        width: 100%;
    }
}

/* ---------- Quotations table: fits its own container, never scrolls sideways ---------- */
.mq-table {
    table-layout: fixed;
    width: 100%;
}
.mq-col-rfq { width: 34%; }
.mq-col-status { width: 20%; }
.mq-col-amount { width: 20%; }
.mq-col-submitted { width: 14%; }
.mq-col-action { width: 12%; }

.mq-table th {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.mq-table td {
    overflow-wrap: break-word;
}
.mq-table .mq-label-short {
    display: none;
}
.mq-table .mq-action-btn {
    white-space: normal !important;
    line-height: 1.15;
    width: 100% !important;
    padding-left: 4px !important;
    padding-right: 4px !important;
    font-size: 0.78rem !important;
}

@media (max-width: 992px) {
    .mq-col-rfq { width: 32%; }
    .mq-col-status { width: 20%; }
    .mq-col-amount { width: 20%; }
    .mq-col-submitted { width: 14%; }
    .mq-col-action { width: 14%; }

    .mq-table th, .mq-table td {
        padding-left: 10px !important;
        padding-right: 10px !important;
        font-size: 0.82rem;
    }
    .mq-table .badge {
        font-size: 0.68rem !important;
        padding: 5px 8px !important;
    }
    .mq-table .mq-action-btn {
        font-size: 0.72rem !important;
        padding: 0 6px !important;
    }
}

@media (max-width: 768px) {
    .mq-col-rfq { width: 30%; }
    .mq-col-status { width: 20%; }
    .mq-col-amount { width: 20%; }
    .mq-col-submitted { width: 15%; }
    .mq-col-action { width: 15%; }

    .mq-table th, .mq-table td {
        padding-left: 6px !important;
        padding-right: 6px !important;
        font-size: 0.72rem;
    }
    .mq-table .badge {
        font-size: 0.6rem !important;
        padding: 4px 5px !important;
        white-space: normal;
    }
    .mq-table .mq-action-btn {
        height: 30px !important;
        padding: 0 6px !important;
        font-size: 0.64rem !important;
    }
    .mq-table .mq-label-full {
        display: none;
    }
    .mq-table .mq-label-short {
        display: inline;
    }
}

@media (max-width: 480px) {
    .mq-col-rfq { width: 32%; }
    .mq-col-status { width: 20%; }
    .mq-col-amount { width: 20%; }
    .mq-col-submitted { width: 13%; }
    .mq-col-action { width: 15%; }

    .mq-table th, .mq-table td {
        padding-left: 4px !important;
        padding-right: 4px !important;
        font-size: 0.62rem;
    }
    .mq-table .badge {
        font-size: 0.52rem !important;
        padding: 3px 4px !important;
    }
    .mq-table .mq-action-btn {
        height: 26px !important;
        padding: 0 3px !important;
        font-size: 0.55rem !important;
    }
}
`;

const MyQuotations = () => {

    const { showAlert } = useAlert();
    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showFilters, setShowFilters] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const stats = {
        all: quotations.length,
        submitted: quotations.filter(q => q.status === "SUBMITTED").length,
        underEvaluation: quotations.filter(q => q.status === "UNDER_EVALUATION").length,
        awarded: quotations.filter(q => q.status === "AWARDED").length,
        notAwarded: quotations.filter(q => q.status === "NOT_RECOMMENDED").length,
        cancelled: quotations.filter(q => q.status === "CANCELLED").length,
    };

    const filtered = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return quotations.filter(q => {
            const matchesStatus = (() => {
                switch (statusFilter) {
                    case "Submitted":
                        return q.status === "SUBMITTED";
                    case "Under Evaluation":
                        return q.status === "UNDER_EVALUATION";
                    case "Awarded":
                        return q.status === "AWARDED";
                    case "Not Awarded":
                        return q.status === "NOT_RECOMMENDED";
                    case "Cancelled":
                        return q.status === "CANCELLED";
                    default:
                        return true;
                }
            })();

            const matchesSearch =
                keyword.length === 0 ||
                q.rfq_number?.toLowerCase().includes(keyword) ||
                q.title?.toLowerCase().includes(keyword);

            const submitted = q.submitted_at ? new Date(q.submitted_at) : null;

            const matchesFrom =
                !dateFrom || (submitted && submitted >= new Date(dateFrom));

            const matchesTo =
                !dateTo || (submitted && submitted <= new Date(dateTo));

            return matchesStatus && matchesSearch && matchesFrom && matchesTo;
        });
    }, [quotations, statusFilter, search, dateFrom, dateTo]);

    const activeFilterCount =
        (statusFilter !== "All" ? 1 : 0) +
        (dateFrom ? 1 : 0) +
        (dateTo ? 1 : 0);

    useEffect(() => {
        fetchQuotations();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, search, dateFrom, dateTo]);

    const fetchQuotations = async () => {
        try {
            const response = await getMyQuotations();
            setQuotations(response.data.data);
        } catch (error) {
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to fetch data. Please try again."
            })
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const handleExport = () => {
        const rows = filtered.map((q) => ({
            "RFQ Number": q.rfq_number,
            "Title": q.title,
            "Status": STATUS_LABELS[q.status] || q.status,
            "Quotation Amount": formatPeso(q.total_amount),
            "Submitted": q.submitted_at ? new Date(q.submitted_at).toLocaleDateString() : "-",
        }));
        exportToCSV(rows, `my_quotations_${Date.now()}.csv`);
    };

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleQuotations = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <SupplierLayout>
            <style>{responsiveCss}</style>
            <div style={{ fontFamily }}>
                <PageHeader
                    title="My Quotations"
                    subtitle="Track and manage all your submitted quotations"
                />
                {loading ? (

                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }}></div>
                    </div>

                ) : (
                    <>
                        {/* KPI cards */}
                        <div className="mq-kpi-grid">

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <FileCheck2 size={16} color={CRIMSON} strokeWidth={1.8} />
                                    <p style={styles.statLabel}>Submitted</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>{stats.submitted}</p>
                                </div>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <Clock3 size={16} color={CRIMSON} strokeWidth={1.8} />
                                    <p style={styles.statLabel}>Under Evaluation</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>{stats.underEvaluation}</p>
                                </div>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <Trophy size={16} color={CRIMSON} strokeWidth={1.8} />
                                    <p style={styles.statLabel}>Awarded</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>{stats.awarded}</p>
                                </div>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statHeader}>
                                    <XCircle size={16} color={CRIMSON} strokeWidth={1.8} />
                                    <p style={styles.statLabel}>Not Awarded</p>
                                </div>
                                <div style={styles.statValueRow}>
                                    <p style={styles.statValue}>{stats.notAwarded}</p>
                                </div>
                            </div>

                        </div>

                        {/* Search / filter / date range / export bar — matches RFQList exactly,
                            including the mobile "Filters" collapse toggle */}
                        <div className="mq-search-bar" style={styles.searchBar}>

                            <div className="mq-search-row">

                                <div className="mq-search-input-wrap" style={styles.searchInputWrap}>
                                    <span style={styles.searchIcon}>
                                        <Search size={14} />
                                    </span>
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search RFQ number or title..."
                                        style={styles.searchInput}
                                    />
                                </div>

                                <button
                                    type="button"
                                    className="mq-filters-toggle"
                                    onClick={() => setShowFilters((prev) => !prev)}
                                >
                                    <Filter size={14} color={CRIMSON} />
                                    Filters
                                    {activeFilterCount > 0 && (
                                        <span className="mq-filters-badge">{activeFilterCount}</span>
                                    )}
                                </button>

                            </div>

                            <div className={`mq-filters-collapse${showFilters ? " is-open" : ""}`}>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    style={styles.select}
                                >
                                    {TABS.map((tab) => (
                                        <option key={tab.value} value={tab.value}>{tab.label}</option>
                                    ))}
                                </select>

                                <div className="mq-date-row">

                                    <div className="mq-date-field" style={styles.dateFieldWrap}>
                                        <span style={styles.dateLabel}>From</span>
                                        <input
                                            type="date"
                                            value={dateFrom}
                                            onChange={(e) => setDateFrom(e.target.value)}
                                            style={styles.dateInput}
                                        />
                                    </div>

                                    <div className="mq-date-field" style={styles.dateFieldWrap}>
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
                                    className="mq-export-btn"
                                    style={styles.exportBtn}
                                    onClick={handleExport}
                                >
                                    <Download size={14} color="var(--brand-primary-foreground)" />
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
                                <span className="fw-bold" style={{ color: CRIMSON, fontFamily }}>My Quotations</span>
                            </div>

                            <div className="mq-table-scroll">
                                <table className="table align-middle mb-0 mq-table">
                                    <colgroup>
                                        <col className="mq-col-rfq" />
                                        <col className="mq-col-status" />
                                        <col className="mq-col-amount" />
                                        <col className="mq-col-submitted" />
                                        <col className="mq-col-action" />
                                    </colgroup>
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th className="text-uppercase small fw-semibold py-3 ps-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>RFQ</th>
                                            <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Status</th>
                                            <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                                <span className="mq-label-full">Quotation Amount</span>
                                                <span className="mq-label-short">Amount</span>
                                            </th>
                                            <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Submitted</th>
                                            <th className="text-uppercase small fw-semibold py-3 pe-3 text-center" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visibleQuotations.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="text-center py-5">
                                                    <h6 className="mb-1" style={{ fontFamily }}>No Quotations Found</h6>
                                                    <p className="text-muted mb-0" style={{ fontFamily, fontSize: "0.85rem" }}>
                                                        There are no quotations under <strong>{statusFilter}</strong>.
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            visibleQuotations.map((q) => {
                                                const st = statusStyles[q.status];
                                                return (
                                                    <tr key={q.id}>
                                                        <td className="ps-3">
                                                            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "4px" }}>
                                                                {q.rfq_number}
                                                            </div>
                                                            <div className="fw-bold" style={{ color: INK }}>{q.title}</div>
                                                        </td>

                                                        <td>
                                                            <span
                                                                className="badge rounded-pill px-3 py-2"
                                                                style={{
                                                                    backgroundColor: st?.bg,
                                                                    color: st?.color,
                                                                    fontWeight: 600,
                                                                    fontSize: "0.75rem",
                                                                }}
                                                            >
                                                                {STATUS_LABELS[q.status] || q.status}
                                                            </span>
                                                        </td>

                                                        <td className="fw-bold" style={{ color: INK }}>
                                                            {formatPeso(q.total_amount)}
                                                        </td>

                                                        <td>
                                                            {new Date(q.submitted_at).toLocaleDateString()}
                                                        </td>

                                                        <td className="text-center pe-3">
                                                            <button
                                                                className="mq-action-btn"
                                                                style={styles.actionBtn}
                                                                onClick={() => navigate(`/supplier/quotations/${q.id}`)}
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
                        <div className="mq-footer-row">
                            <span className="small text-muted" style={{ fontFamily }}>
                                Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} quotations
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
                    </>
                )}

            </div>
        </SupplierLayout>
    );
};

export default MyQuotations;

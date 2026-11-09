import SupplierLayout from "../../layouts/SupplierLayout";

import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { getMyPurchaseOrders } from "../../services/purchaseOrderService";

import { useAlert } from "../../contexts/useAlert";

const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    ISSUED: { bg: "#E7F1FF", color: "#0D6EFD" },
    ACCEPTED: { bg: "#E3F0FF", color: "#1560BD" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
    CANCELLED: { bg: "#FBE7E7", color: "#8B0000" },
};

const styles = {
    /* ---------- KPI cards ---------- */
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
};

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

const responsiveCss = `
.po-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-top: 8px;
    margin-bottom: 16px;
}
@media (max-width: 992px) {
    .po-kpi-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
@media (max-width: 576px) {
    .po-kpi-grid {
        grid-template-columns: 1fr;
    }
}

.po-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    gap: 12px;
    flex-wrap: wrap;
}

/* ---------- Search / filter bar ---------- */
.po-search-bar {
    flex-wrap: wrap;
    row-gap: 12px;
}

.po-search-row { display: contents; }
.po-filters-collapse { display: contents; }
.po-date-row { display: contents; }
.po-filters-toggle { display: none; }
.po-filters-badge { display: none; }

@media (max-width: 992px) {
    .po-search-bar .po-search-input-wrap {
        flex: 1 1 220px;
        max-width: none;
    }
    .po-search-bar select {
        flex: 0 1 200px !important;
        min-width: 160px;
        max-width: 200px !important;
    }
}

@media (max-width: 768px) {
    .po-search-bar {
        flex-direction: column;
        align-items: stretch !important;
    }

    .po-search-row {
        display: flex;
        width: 100%;
        gap: 12px;
        align-items: center;
    }
    .po-search-row .po-search-input-wrap {
        flex: 1 1 auto !important;
        max-width: none !important;
    }

    .po-filters-toggle {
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
    .po-filters-badge {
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

    .po-filters-collapse {
        display: none;
        flex-direction: column;
        gap: 12px;
        width: 100%;
    }
    .po-filters-collapse.is-open {
        display: flex;
    }
    .po-filters-collapse select {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        flex: none !important;
    }

    .po-date-row {
        display: flex;
        gap: 12px;
        width: 100%;
    }
    .po-date-row .po-date-field {
        flex: 1 1 50%;
        min-width: 0;
    }
    .po-date-row .po-date-field input {
        min-width: 0;
        flex: 1;
        width: 100%;
    }

    .po-filters-collapse .po-export-btn {
        margin-left: 0 !important;
        width: 100%;
        justify-content: center;
    }
}

@media (max-width: 420px) {
    .po-date-row {
        flex-direction: column;
    }
    .po-date-row .po-date-field {
        flex: 1 1 100%;
        width: 100%;
        justify-content: space-between;
    }
}

/* ---------- PO table: fits its own container, never scrolls sideways ----------
   table-layout:fixed with percentage columns is applied unconditionally —
   percentages size against the table's actual container (which may be
   narrower than the browser window, e.g. inside a sidebar layout), so this
   guarantees no overflow regardless of viewport width. */
.po-table {
    table-layout: fixed;
    width: 100%;
}
.po-col-details { width: 14%; }
.po-col-reference { width: 26%; }
.po-col-date { width: 18%; }
.po-col-amount { width: 15%; }
.po-col-status { width: 15%; }
.po-col-action { width: 12%; }

.po-table th {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.po-table td {
    overflow-wrap: break-word;
}
.po-table .po-label-short {
    display: none;
}
.po-table .po-action-btn {
    white-space: normal !important;
    line-height: 1.15;
    width: 100% !important;
    padding-left: 4px !important;
    padding-right: 4px !important;
    font-size: 0.78rem !important;
}

/* Ease padding/font down a notch once things start feeling tight */
@media (max-width: 992px) {
    .po-col-details { width: 13%; }
    .po-col-reference { width: 25%; }
    .po-col-date { width: 18%; }
    .po-col-amount { width: 15%; }
    .po-col-status { width: 15%; }
    .po-col-action { width: 14%; }

    .po-table th, .po-table td {
        padding-left: 10px !important;
        padding-right: 10px !important;
        font-size: 0.82rem;
    }
    .po-table .badge {
        font-size: 0.68rem !important;
        padding: 5px 8px !important;
    }
    .po-table .po-action-btn {
        font-size: 0.72rem !important;
        padding: 0 6px !important;
    }
}

/* Below this point there just isn't room for full labels, so abbreviate
   and shrink further — the columns themselves never lose their percentage
   share, so the table still can't overflow */
@media (max-width: 768px) {
    .po-col-details { width: 15%; }
    .po-col-reference { width: 24%; }
    .po-col-date { width: 18%; }
    .po-col-amount { width: 14%; }
    .po-col-status { width: 14%; }
    .po-col-action { width: 15%; }

    .po-table th, .po-table td {
        padding-left: 6px !important;
        padding-right: 6px !important;
        font-size: 0.72rem;
    }
    .po-table .badge {
        font-size: 0.6rem !important;
        padding: 4px 5px !important;
        white-space: normal;
    }
    .po-table .po-action-btn {
        height: 30px !important;
        padding: 0 6px !important;
        font-size: 0.64rem !important;
    }
    .po-table .po-label-full {
        display: none;
    }
    .po-table .po-label-short {
        display: inline;
    }
}

@media (max-width: 480px) {
    .po-col-details { width: 14%; }
    .po-col-reference { width: 22%; }
    .po-col-date { width: 17%; }
    .po-col-amount { width: 15%; }
    .po-col-status { width: 15%; }
    .po-col-action { width: 17%; }

    .po-table th, .po-table td {
        padding-left: 4px !important;
        padding-right: 4px !important;
        font-size: 0.62rem;
    }
    .po-table .badge {
        font-size: 0.52rem !important;
        padding: 3px 4px !important;
    }
    .po-table .po-action-btn {
        height: 26px !important;
        padding: 0 3px !important;
        font-size: 0.55rem !important;
    }
}
`;

/* ---------- Icons ---------- */
const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);
const IconTruck = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="7" width="12" height="9" rx="1.5" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M14 10h4l3 3v3h-7v-6z" stroke={CRIMSON} strokeWidth="1.7" strokeLinejoin="round" />
        <circle cx="7" cy="18.5" r="1.6" stroke={CRIMSON} strokeWidth="1.5" />
        <circle cx="17.5" cy="18.5" r="1.6" stroke={CRIMSON} strokeWidth="1.5" />
    </svg>
);
const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke={CRIMSON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
const IconWallet = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M3 10h18" stroke={CRIMSON} strokeWidth="1.7" />
        <circle cx="17" cy="14" r="1.4" fill={CRIMSON} />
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
        <path d="M4 5h16M7 12h10M10 19h4" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const PurchaseOrderList = () => {

    const { showAlert } = useAlert();
    const navigate = useNavigate();
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchPurchaseOrders();
    }, []);

    const fetchPurchaseOrders = async () => {
        try {
            setLoading(true);
            const response = await getMyPurchaseOrders();
            setPurchaseOrders(response.data);
        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to fetch data. Please try again."
            })
        } finally {
            setLoading(false);
        }
    };

    const filteredOrders = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return purchaseOrders.filter((po) => {
            const matchesSearch =
                normalizedSearch.length === 0 ||
                [po.po_number, po.rfq_number, po.pr_number, po.status, po.rfq_number ? "RFQ" : "Direct Acquisition"]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedSearch);

            const matchesStatus =
                statusFilter === "ALL" || po.status === statusFilter;

            const issued = po.issued_at ? new Date(po.issued_at) : null;

            const matchesFrom =
                !dateFrom || (issued && issued >= new Date(dateFrom));

            const matchesTo =
                !dateTo || (issued && issued <= new Date(dateTo));

            return matchesSearch && matchesStatus && matchesFrom && matchesTo;
        });
    }, [purchaseOrders, search, statusFilter, dateFrom, dateTo]);

    const visibleOrders = filteredOrders;

    const activeFilterCount =
        (statusFilter !== "ALL" ? 1 : 0) +
        (dateFrom ? 1 : 0) +
        (dateTo ? 1 : 0);

    const stats = useMemo(() => {
        return {
            total: purchaseOrders.length,
            issued: purchaseOrders.filter((po) => po.status === "ISSUED").length,
            accepted: purchaseOrders.filter((po) => po.status === "ACCEPTED").length,
            totalValue: purchaseOrders.reduce(
                (sum, po) => sum + Number(po.amount || 0),
                0
            ),
        };
    }, [purchaseOrders]);

    const handleExport = () => {
        const rows = filteredOrders.map((po) => ({
            "PO Number": po.po_number,
            "RFQ Reference": po.rfq_number || (po.pr_number ? "Direct Acquisition" : "-"),
            "PR Number": po.pr_number,
            "Issued Date": po.issued_at ? new Date(po.issued_at).toLocaleDateString() : "-",
            "Amount": po.amount,
            "Status": po.status,
        }));
        exportToCSV(rows, `my_purchase_orders_${Date.now()}.csv`);
    };

    if (loading) {
        return (
            <SupplierLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            </SupplierLayout>
        );
    }

    if (!loading && purchaseOrders.length === 0) {
        return (
            <SupplierLayout>
                <style>{responsiveCss}</style>

                <div className="po-header-row">
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Purchase Orders
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Manage and track your active procurement contracts.
                        </p>
                    </div>
                </div>

                <div className="card shadow-sm">

                    <div className="card-body text-center py-5">

                        <i className="bi bi-inbox fs-1 text-muted"></i>

                        <h5 className="mt-3">
                            No Purchase Orders
                        </h5>

                        <p className="text-muted mb-0">
                            You don't have any issued purchase orders yet.
                        </p>

                    </div>

                </div>

            </SupplierLayout>
        );
    }

    return (
        <SupplierLayout>
            <style>{responsiveCss}</style>
            <div className="container-fluid p-0">

                {/* Header */}
                <div className="po-header-row">
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Purchase Orders
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Manage and track your active procurement contracts.
                        </p>
                    </div>
                </div>

                {/* KPI cards */}
                <div className="po-kpi-grid">

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClipboard />
                            <p style={styles.statLabel}>Total Orders</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.total}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconTruck />
                            <p style={styles.statLabel}>Issued</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.issued}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconCheckCircle />
                            <p style={styles.statLabel}>Accepted</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.accepted}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconWallet />
                            <p style={styles.statLabel}>Total Value</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={{ ...styles.statValue, fontSize: "20px" }}>
                                ₱{stats.totalValue.toLocaleString("en-PH", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </p>
                        </div>
                    </div>

                </div>

                {/* Search / filter / date range / export bar — collapses behind a
                    "Filters" toggle on mobile, same as RFQList */}
                <div className="po-search-bar" style={styles.searchBar}>

                    <div className="po-search-row">

                        <div className="po-search-input-wrap" style={styles.searchInputWrap}>
                            <span style={styles.searchIcon}>
                                <IconSearch />
                            </span>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search PO Number, RFQ, or PR Reference..."
                                style={styles.searchInput}
                            />
                        </div>

                        <button
                            type="button"
                            className="po-filters-toggle"
                            onClick={() => setShowFilters((prev) => !prev)}
                        >
                            <IconFilter />
                            Filters
                            {activeFilterCount > 0 && (
                                <span className="po-filters-badge">{activeFilterCount}</span>
                            )}
                        </button>

                    </div>

                    <div className={`po-filters-collapse${showFilters ? " is-open" : ""}`}>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={styles.select}
                        >
                            <option value="ALL">All Statuses</option>
                            <option value="DRAFT">Draft</option>
                            <option value="ISSUED">Issued</option>
                            <option value="ACCEPTED">Accepted</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="RECEIVED">Received</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>

                        <div className="po-date-row">

                            <div className="po-date-field" style={styles.dateFieldWrap}>
                                <span style={styles.dateLabel}>From</span>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    style={styles.dateInput}
                                />
                            </div>

                            <div className="po-date-field" style={styles.dateFieldWrap}>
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
                            className="po-export-btn"
                            style={styles.exportBtn}
                            onClick={handleExport}
                        >
                            <IconDownload />
                            Export List
                        </button>

                    </div>

                </div>

                {/* ---------- Table: fixed-layout percentage columns, same
                     easing behavior as RFQList's table at each breakpoint ---------- */}
                <div className="border rounded">
                    <table className="table align-middle mb-0 po-table">
                        <colgroup>
                            <col className="po-col-details" />
                            <col className="po-col-reference" />
                            <col className="po-col-date" />
                            <col className="po-col-amount" />
                            <col className="po-col-status" />
                            <col className="po-col-action" />
                        </colgroup>
                        <thead>
                            <tr style={{ backgroundColor: CRIMSON }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                    PO Details
                                </th>
                                <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                    <span className="po-label-full">Reference &amp; Category</span>
                                    <span className="po-label-short">Reference</span>
                                </th>
                                <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                    <span className="po-label-full">Issued Date</span>
                                    <span className="po-label-short">Issued</span>
                                </th>
                                <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                    <span className="po-label-full">Total Amount</span>
                                    <span className="po-label-short">Amount</span>
                                </th>
                                <th className="text-uppercase small fw-semibold py-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Status</th>
                                <th className="text-uppercase small fw-semibold py-3 text-end pe-3" style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleOrders.length > 0 ? (
                                visibleOrders.map((po) => (
                                    <tr key={po.id}>
                                        <td className="ps-3">
                                            <div className="fw-bold">{po.po_number}</div>
                                        </td>
                                        <td>
                                            <div className="fw-semibold">{po.rfq_number || "Direct Acquisition"}</div>                                           {po.pr_number && <div className="small text-muted">PR {po.pr_number}</div>}
                                        </td>
                                        <td>{po.issued_at
                                            ? new Date(po.issued_at).toLocaleDateString("en-PH")
                                            : "-"}</td>
                                        <td className="fw-bold">₱{Number(po.amount).toLocaleString("en-PH", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}</td>
                                        <td>
                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    backgroundColor: statusStyles[po.status]?.bg,
                                                    color: statusStyles[po.status]?.color,
                                                    fontWeight: 600,
                                                    fontSize: "0.75rem",
                                                }}
                                            >
                                                {po.status}
                                            </span>
                                        </td>
                                        <td className="text-center pe-3">
                                            <button
                                                className="po-action-btn"
                                                onClick={() => navigate(`/supplier/po/${po.id}`)}
                                                style={{
                                                    backgroundColor: CRIMSON,
                                                    color: "var(--brand-primary-foreground)",
                                                    border: "none",
                                                    borderRadius: "6px",
                                                    height: "34px",
                                                    padding: "0 16px",
                                                    fontSize: "0.8rem",
                                                    fontWeight: 600,
                                                    cursor: "pointer",
                                                    whiteSpace: "nowrap",
                                                    fontFamily,
                                                }}
                                            >
                                                VIEW DETAILS
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No purchase orders match your current filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </SupplierLayout>
    );
};

export default PurchaseOrderList;

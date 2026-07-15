import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../components/procurement/ProcurementPageHeader";

import { getPurchaseOrders } from "../../services/purchaseOrderService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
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
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

const IconList = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 13h6M9 17h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconClipboard = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconPeso = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="#8B0000" strokeWidth="1.5" strokeLinecap="round"/>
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

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    ISSUED: { bg: "#E7F1FF", color: "#0D6EFD" },
    ACCEPTED: { bg: "#E3F0FF", color: "#1560BD" },
    DELIVERED: { bg: "#FFF3CD", color: "#8A6D00" },
    RECEIVED: { bg: "#E6F4EA", color: "#1E7E34" },
    COMPLETED: { bg: "#EAEAEA", color: "#1A1A1A" },
    CANCELLED: { bg: "#FBE7E7", color: "#8B0000" },
};

const statusOptions = ["ALL", "DRAFT", "ISSUED", "ACCEPTED", "DELIVERED", "RECEIVED", "COMPLETED", "CANCELLED"];

const PurchaseOrderList = () => {

    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchPurchaseOrders();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const fetchPurchaseOrders = async () => {
        try {
            const response = await getPurchaseOrders();
            setPurchaseOrders(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (purchaseOrders.length === 0) return;

        const headers = ["PO Number", "RFQ", "Department", "Supplier", "Amount", "Status"];

        const rows = purchaseOrders.map((po) => [
            po.po_number,
            po.rfq_number,
            po.department,
            po.supplier,
            po.amount,
            po.status,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `purchase-orders-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredPOs = useMemo(() => {
        const keyword = search.toLowerCase();

        return purchaseOrders.filter((po) => {
            const matchesStatus =
                statusFilter === "ALL" || po.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                po.po_number?.toLowerCase().includes(keyword) ||
                po.rfq_number?.toLowerCase().includes(keyword) ||
                po.department?.toLowerCase().includes(keyword) ||
                po.supplier?.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || !po.created_at || new Date(po.created_at) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || !po.created_at || new Date(po.created_at) <= new Date(dateTo);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [purchaseOrders, search, statusFilter, dateFrom, dateTo]);

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: "#8B0000" }}></div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    const totalPOs = purchaseOrders.length;

    const draftPOs = purchaseOrders.filter(
        po => po.status === "DRAFT"
    ).length;

    const issuedPOs = purchaseOrders.filter(
        po => po.status === "ISSUED"
    ).length;

    const totalAmount = purchaseOrders.reduce(
        (sum, po) => sum + Number(po.amount),
        0
    );

    const pageCount = Math.max(1, Math.ceil(filteredPOs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePOs = filteredPOs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title="Purchase Orders"
                subtitle="Manage and issue generated purchase orders."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconList />
                        <p style={styles.statLabel}>TOTAL PURCHASE ORDERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalPOs}</p>
                    </div>
                    <p style={styles.statSubtext}>All purchase orders</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>DRAFT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{draftPOs}</p>
                    </div>
                    <p style={styles.statSubtext}>Not yet issued</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>ISSUED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={{ ...styles.statValue, color: "#1E7E34" }}>{issuedPOs}</p>
                    </div>
                    <p style={styles.statSubtext}>Sent to supplier</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPeso />
                        <p style={styles.statLabel}>TOTAL AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            ₱{totalAmount.toLocaleString(
                                "en-PH",
                                {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                }
                            )}
                        </p>
                    </div>
                    <p style={styles.statSubtext}>Combined PO value</p>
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
                        placeholder="Search by PO, RFQ, department, or supplier..."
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
                            {opt === "ALL" ? "All Status" : opt.replaceAll("_", " ")}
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

                <button
                    style={styles.exportBtn}
                    onClick={handleExport}
                    disabled={purchaseOrders.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "#8B0000" }}>Purchase Orders</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>PO Number</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>RFQ</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>Supplier</th>

                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>Amount</th>

                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>

                                <th
                                    width="140"
                                    className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white"
                                    style={{ backgroundColor: "#8B0000" }}
                                >
                                    Action
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {visiblePOs.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="text-center py-4 text-muted"
                                    >
                                        No purchase orders found.
                                    </td>

                                </tr>

                            ) : (

                                visiblePOs.map((po) => (

                                    <tr key={po.id}>

                                        <td className="ps-3 fw-bold">
                                            {po.po_number}
                                        </td>

                                        <td>
                                            {po.rfq_number}
                                        </td>

                                        <td>
                                            {po.department}
                                        </td>

                                        <td className="text-center">
                                            {po.supplier}
                                        </td>

                                        <td className="text-center fw-bold">
                                            ₱{Number(po.amount).toLocaleString(
                                                "en-PH",
                                                {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                }
                                            )}
                                        </td>

                                        <td className="text-center">

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    backgroundColor: (statusStyles[po.status] || statusStyles.DRAFT).bg,
                                                    color: (statusStyles[po.status] || statusStyles.DRAFT).color,
                                                    fontWeight: 600,
                                                    fontSize: "0.75rem",
                                                }}
                                            >
                                                {po.status.replaceAll("_", " ")}
                                            </span>

                                        </td>

                                        <td className="text-center pe-3">

                                            <Link
                                                to={`/head/po/${po.id}`}
                                                style={{
                                                    backgroundColor: "#8B0000",
                                                    color: "#fff",
                                                    borderRadius: "6px",
                                                    padding: "0.35rem 1.0rem",
                                                    fontSize: "0.8rem",
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                    textDecoration: "none",
                                                    display: "inline-block",
                                                }}
                                            >
                                                VIEW DETAILS
                                            </Link>

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredPOs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredPOs.length)} of {filteredPOs.length} purchase orders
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

        </ProcurementHeadLayout>
    );

};

export default PurchaseOrderList;
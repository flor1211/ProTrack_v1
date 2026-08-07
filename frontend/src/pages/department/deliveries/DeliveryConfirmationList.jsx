import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import { getDeliveryConfirmations } from "../../../services/deliveryService";

/* ---------- Design tokens (matches DeliveryList) ---------- */
const CRIMSON = "#8B0000";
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
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Icons (same style/stroke as DeliveryList) ---------- */
const IconTruck = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="7" width="13" height="10" rx="1.5" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M14 10h4l3 3v4h-7v-7z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <circle cx="6" cy="19" r="1.7" stroke="#8B0000" strokeWidth="1.5"/>
        <circle cx="17.5" cy="19" r="1.7" stroke="#8B0000" strokeWidth="1.5"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconArrowUpRight = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 17L17 7M17 7H9M17 7V15" stroke={CRIMSON} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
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

const statusBadge = (status) => {
    if (status === "RECEIVED") {
        return { label: "Received", bg: "#E6F4EA", color: "#1E7E34" };
    }
    return { label: status.replaceAll("_", " "), bg: "#FFF3CD", color: "#8A6D00" };
};

const DeliveryConfirmationList = () => {

    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const fetchDeliveries = async () => {

        try {
            setLoading(true);
            const response = await getDeliveryConfirmations();
            setDeliveries(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }

    };

    useEffect(() => {
        fetchDeliveries();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter]);

    const statusOptions = useMemo(() => {
        const unique = Array.from(new Set(deliveries.map((po) => po.status)));
        return ["ALL", ...unique];
    }, [deliveries]);

    const handleExport = () => {
        if (deliveries.length === 0) return;

        const headers = ["PO Number", "Supplier", "Department", "Status", "Delivered At"];

        const rows = deliveries.map((po) => [
            po.po_number,
            po.supplier,
            po.department,
            statusBadge(po.status).label,
            po.delivered_at ? new Date(po.delivered_at).toLocaleString() : "-",
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `delivery-confirmations-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredDeliveries = useMemo(() => {
        const keyword = search.toLowerCase();
        return deliveries.filter((po) => {
            const matchesStatus = statusFilter === "ALL" || po.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                po.po_number?.toLowerCase().includes(keyword) ||
                po.supplier?.toLowerCase().includes(keyword) ||
                po.department?.toLowerCase().includes(keyword);

            return matchesStatus && matchesSearch;
        });
    }, [deliveries, search, statusFilter]);

    const receivedCount = deliveries.filter((po) => po.status === "RECEIVED").length;
    const pendingCount = deliveries.length - receivedCount;

    const pageCount = Math.max(1, Math.ceil(filteredDeliveries.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleDeliveries = filteredDeliveries.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <DepartmentLayout>

            <PageHeader
                title="Delivery Confirmation"
                subtitle="Review received deliveries and confirm completion."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconTruck />
                        <p style={styles.statLabel}>TOTAL DELIVERIES</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{deliveries.length}</p>
                        <p style={styles.statSubtext}>All purchase orders</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>RECEIVED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{receivedCount}</p>
                        <p style={styles.statSubtext}>
                            <IconArrowUpRight />
                            Awaiting confirmation
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClock />
                        <p style={styles.statLabel}>PENDING</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{pendingCount}</p>
                        <p style={styles.statSubtext}>Not yet received</p>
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
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search PO Number, Supplier, or Department..."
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

                <button
                    style={styles.exportBtn}
                    onClick={handleExport}
                    disabled={deliveries.length === 0}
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
                    <span className="fw-bold" style={{ color: "#8B0000" }}>Deliveries Confirmation</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>PO Number</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Supplier</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Delivered At</th>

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
                                                colSpan="6"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "#8B0000" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visibleDeliveries.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="6" className="text-center py-4 text-muted">
                                                    No deliveries awaiting confirmation found.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visibleDeliveries.map((po) => {

                                            const badge = statusBadge(po.status);

                                            return (

                                            <tr
                                                key={po.id}
                                            >

                                                <td className="ps-3 fw-bold">

                                                    {po.po_number}

                                                </td>

                                                <td>

                                                    {po.supplier}

                                                </td>

                                                <td>

                                                    {po.department}

                                                </td>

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

                                                <td>

                                                    {po.delivered_at
                                                        ? new Date(po.delivered_at).toLocaleString()
                                                        : "-"}

                                                </td>

                                                <td className="text-center">

                                                    <Link
                                                        to={`/department/deliveries/${po.id}`}
                                                        className="btn btn-sm"
                                                        style={{
                                                            backgroundColor: "#8B0000",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 1.0rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        VIEW
                                                    </Link>

                                                </td>

                                            </tr>

                                        );})

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredDeliveries.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredDeliveries.length)} of {filteredDeliveries.length} deliveries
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

        </DepartmentLayout>
    );

};

export default DeliveryConfirmationList;
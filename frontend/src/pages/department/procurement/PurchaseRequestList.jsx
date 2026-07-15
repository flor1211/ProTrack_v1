import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";

import { getPurchaseRequests } from "../../../services/procurementService";

/* ---------- Design tokens (matches RFQ List styling) ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- Title row ---------- */
    titleRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "20px",
        flexWrap: "wrap",
        gap: "12px",
    },
    pageTitle: {
        margin: 0,
        fontWeight: 700,
        fontSize: "1.4rem",
        color: "#1F2329",
        fontFamily,
    },
    pageSubtitle: {
        margin: 0,
        marginTop: "2px",
        color: "#6B6B6B",
        fontSize: "0.88rem",
        fontFamily,
    },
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
        backgroundColor: CRIMSON,
        cursor: "pointer",
        whiteSpace: "nowrap",
        textDecoration: "none",
        fontFamily,
        flexShrink: 0,
    },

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

    /* ---------- Panel header ---------- */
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

    /* ---------- Row subtext ---------- */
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
        <rect x="6" y="4" width="12" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 11h6M9 15h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconPen = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 20l4.2-.9L19 8.3a1.7 1.7 0 000-2.4l-1.9-1.9a1.7 1.7 0 00-2.4 0L4 14.8 3 20z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M13 6.5l4.5 4.5" stroke="#8B0000" strokeWidth="1.7"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconCrossCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round"/>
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

const IconPlus = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
);

const badgeColors = {
    secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const getStatusVariant = (status) => {
    switch (status) {
        case "DRAFT":
            return "secondary";
        case "SUBMITTED":
            return "warning";
        case "APPROVED":
            return "success";
        case "REJECTED":
            return "danger";
        default:
            return "dark";
    }
};

const StatusBadge = ({ status }) => {
    const { bg, color } = badgeColors[getStatusVariant(status)];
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
            {status}
        </span>
    );
};

const pageSize = 10;

const PurchaseRequestList = () => {

    const navigate = useNavigate();

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);

            const response = await getPurchaseRequests();
            setPurchaseRequests(response.data.data);
        } catch (error) {
            console.error("Failed to load Purchase Requests.", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const statistics = useMemo(() => {
        return {
            total: purchaseRequests.length,

            draft: purchaseRequests.filter(
                pr => pr.status === "DRAFT"
            ).length,

            submitted: purchaseRequests.filter(
                pr => pr.status === "SUBMITTED"
            ).length,

            approved: purchaseRequests.filter(
                pr => pr.status === "APPROVED"
            ).length,
        };
    }, [purchaseRequests]);

    const filteredPurchaseRequests = useMemo(() => {
        const keyword = search.toLowerCase();

        return purchaseRequests.filter((pr) => {

            const matchesSearch =
                keyword.length === 0 ||
                pr.pr_number?.toLowerCase().includes(keyword) ||
                pr.purpose?.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                pr.status === statusFilter;

            const created = pr.created_at ? new Date(pr.created_at) : null;

            const matchesFrom =
                !dateFrom || (created && created >= new Date(dateFrom));

            const matchesTo =
                !dateTo || (created && created <= new Date(dateTo));

            return (
                matchesSearch &&
                matchesStatus &&
                matchesFrom &&
                matchesTo
            );

        });
    }, [purchaseRequests, search, statusFilter, dateFrom, dateTo]);

    const pageCount = Math.max(1, Math.ceil(filteredPurchaseRequests.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePurchaseRequests = filteredPurchaseRequests.slice((safePage - 1) * pageSize, safePage * pageSize);

    const handleExport = () => {
        if (filteredPurchaseRequests.length === 0) return;

        const headers = ["PR Number", "Purpose", "Total Amount", "Status", "Created"];

        const rows = filteredPurchaseRequests.map((pr) => [
            pr.pr_number,
            pr.purpose,
            Number(pr.total_amount || 0).toFixed(2),
            pr.status,
            formatDate(pr.created_at),
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `purchase-requests-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (

        <DepartmentLayout>

            {/* Title row with Create Purchase Request beside the page title */}
            <div style={styles.titleRow}>

                <div>
                    <h4 style={styles.pageTitle}>Purchase Requests</h4>
                    <p style={styles.pageSubtitle}>Manage department purchase requests.</p>
                </div>

                <button
                    style={styles.createBtn}
                    onClick={() => navigate("create")}
                >
                    <IconPlus />
                    Create Purchase Request
                </button>

            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL REQUESTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.total}</p>
                        <p style={styles.statSubtext}>All records</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPen />
                        <p style={styles.statLabel}>DRAFT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.draft}</p>
                        <p style={styles.statSubtext}>Not yet submitted</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>SUBMITTED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.submitted}</p>
                        <p style={styles.statSubtext}>Awaiting approval</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCrossCircle />
                        <p style={styles.statLabel}>APPROVED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{statistics.approved}</p>
                        <p style={styles.statSubtext}>Ready for RFQ</p>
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
                        placeholder="Search by PR number or purpose..."
                        style={styles.searchInput}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={styles.select}
                >
                    <option value="ALL">All Status</option>
                    <option value="DRAFT">Draft</option>
                    <option value="SUBMITTED">Submitted</option>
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

                <button
                    style={styles.exportBtn}
                    onClick={handleExport}
                    disabled={purchaseRequests.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Purchase Request List</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>PR Number</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Purpose</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Total Amount</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Status</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Created</th>

                                <th
                                    width="130"
                                    className="text-uppercase small fw-semibold py-3 text-white text-center"
                                    style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}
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

                                    visiblePurchaseRequests.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="6" className="text-center py-4 text-muted">
                                                    No Purchase Requests found.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visiblePurchaseRequests.map((pr) => (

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
                                                    {pr.purpose}
                                                </td>

                                                <td className="text-center fw-semibold">
                                                    ₱{Number(pr.total_amount || 0).toLocaleString("en-PH", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </td>

                                                <td className="text-center">
                                                    <StatusBadge status={pr.status} />
                                                </td>

                                                <td className="text-center" style={{ whiteSpace: "nowrap" }}>
                                                    {formatDate(pr.created_at)}
                                                </td>

                                                <td className="text-center">

                                                    <Link
                                                        to={`/department/pr/${pr.id}`}
                                                        style={{
                                                            backgroundColor: "#8B0000",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 1.0rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                            display: "inline-block",
                                                            textDecoration: "none",
                                                        }}
                                                    >
                                                        VIEW DETAILS
                                                    </Link>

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
                    Showing {filteredPurchaseRequests.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredPurchaseRequests.length)} of {filteredPurchaseRequests.length} purchase requests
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

export default PurchaseRequestList;
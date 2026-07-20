import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAwardRecommendations } from "../../../services/procurementService";

/* ---------- Design tokens (matches Fiscal Year List styling) ---------- */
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

    /* ---------- Search / Filter bar (matches Fiscal Year List exactly) ---------- */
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
};

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="4" width="12" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 11h6M9 15h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconWallet = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M3 10h18" stroke="#8B0000" strokeWidth="1.7"/>
        <circle cx="16.5" cy="14.5" r="1.3" fill="#8B0000"/>
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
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

const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

const statusBadge = (status) => {
    if (status === "RECOMMENDED") {
        return { label: "Recommended", bg: "#FFF3CD", color: "#8A6D00" };
    }
    if (status === "APPROVED") {
        return { label: "Approved", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (status === "REJECTED") {
        return { label: "Rejected", bg: "#F8D7DA", color: "#842029" };
    }
    return { label: status, bg: "#EAEAEA", color: "#555555" };
};

const AwardRecommendationList = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchRecommendations();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const fetchRecommendations = async () => {
        try {
            setLoading(true);

            const response = await getAwardRecommendations();
            setRecommendations(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (recommendations.length === 0) return;

        const headers = ["RFQ No.", "PR No.", "Department", "Recommended Supplier", "Amount", "Date Recommended", "Status"];

        const rows = recommendations.map((item) => [
            item.rfq_number,
            item.pr_number,
            item.department,
            item.recommended_supplier,
            Number(item.recommended_amount || 0).toFixed(2),
            formatDate(item.recommended_at),
            statusBadge(item.status).label,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `award-recommendations-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const totalRecommendations = recommendations.length;

    const totalRecommendedAmount = recommendations.reduce(
        (sum, item) => sum + Number(item.recommended_amount || 0),
        0
    );

    const pendingApproval = recommendations.filter(
        (item) => item.status === "RECOMMENDED"
    ).length;

    const statusOptions = useMemo(() => {
        const uniqueLabels = Array.from(
            new Set(recommendations.map((item) => statusBadge(item.status).label))
        );
        return ["ALL", ...uniqueLabels];
    }, [recommendations]);

    const filteredRecommendations = useMemo(() => {
        const keyword = search.toLowerCase();

        return recommendations.filter((item) => {
            const badge = statusBadge(item.status);

            const matchesStatus =
                statusFilter === "ALL" || badge.label === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                item.rfq_number.toLowerCase().includes(keyword) ||
                item.pr_number.toLowerCase().includes(keyword) ||
                item.department.toLowerCase().includes(keyword) ||
                item.recommended_supplier.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || new Date(item.recommended_at) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || new Date(item.recommended_at) <= new Date(dateTo);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [recommendations, search, statusFilter, dateFrom, dateTo]);

    const pageCount = Math.max(1, Math.ceil(filteredRecommendations.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleRecommendations = filteredRecommendations.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (

        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title="Award Recommendations"
                subtitle="Review BAC supplier recommendations before awarding procurement."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL RECOMMENDATIONS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalRecommendations}</p>
                        <p style={styles.statSubtext}>All submissions</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconWallet />
                        <p style={styles.statLabel}>TOTAL RECOMMENDED AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            ₱{totalRecommendedAmount.toLocaleString("en-PH", {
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

            {/* Search / filters bar (exact match to Fiscal Year List) */}
            <div style={styles.searchBar}>

                <div style={styles.searchInputWrap}>
                    <span style={styles.searchIcon}>
                        <IconSearch />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search RFQ, PR, Department or Supplier..."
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
                            {opt === "ALL" ? "All Status" : opt}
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
                    disabled={recommendations.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Award Recommendations</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>RFQ No.</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>PR No.</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Recommended Supplier</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Amount</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Date Recommended</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Status</th>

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
                                                colSpan="8"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "#8B0000" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visibleRecommendations.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="8" className="text-center py-4 text-muted">
                                                    No award recommendations available.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visibleRecommendations.map((item) => {

                                            const badge = statusBadge(item.status);

                                            return (

                                            <tr
                                                key={item.id}
                                            >

                                                <td className="ps-3 fw-bold">

                                                    {item.rfq_number}

                                                </td>

                                                <td>

                                                    {item.pr_number}

                                                </td>

                                                <td>

                                                    {item.department}

                                                </td>

                                                <td>

                                                    {item.recommended_supplier}

                                                </td>

                                                <td className="text-center fw-semibold">

                                                    ₱{Number(item.recommended_amount).toLocaleString("en-PH", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}

                                                </td>

                                                <td className="text-center" style={{ whiteSpace: "nowrap" }}>

                                                    {formatDate(item.recommended_at)}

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

                                                <td className="text-center">

                                                    <Link
                                                        to={`/head/recommendations/${item.id}`}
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

                                        );})

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredRecommendations.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredRecommendations.length)} of {filteredRecommendations.length} recommendations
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

export default AwardRecommendationList;
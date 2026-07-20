import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import BACLayout from "../../layouts/BACLayout";
import BACPageHeader from "../../components/bac/BACPageHeader";

import { getAllPurchaseRequests } from "../../services/procurementService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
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
        minWidth: "200px",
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

/* ---------- Icons ---------- */
const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconCalendar = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="16" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M3 9.5h18" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 3v4M16 3v4" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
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

const statusStyles = {
    BAC_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    BAC_RECOMMENDED: { bg: "#E6F4EA", color: "#1E7E34" },
    BAC_REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
    BAC_RETURNED: { bg: "#E7F1FF", color: "#0D6EFD" },
};

const statusOptions = ["ALL", "BAC_REVIEW", "BAC_RECOMMENDED", "BAC_REJECTED", "BAC_RETURNED"];

const statusLabel = (status) =>
    status === "ALL" ? "All Status" :
    status === "BAC_REVIEW" ? "Waiting for Review" :
    status === "BAC_RECOMMENDED" ? "Recommended" :
    status === "BAC_REJECTED" ? "Rejected" :
    status === "BAC_RETURNED" ? "Returned" :
    status.replaceAll("_", " ");

const BACReviewList = () => {

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);

            const response = await getAllPurchaseRequests();

            const approvedPR = response.data.data.filter(
                (pr) => (pr.status === "BAC_REVIEW" ||
                    pr.status === 'BAC_RECOMMENDED' ||
                    pr.status === 'BAC_RETURNED' ||
                    pr.status === 'BAC_REJECTED')
            )

            console.log(approvedPR);

            setPurchaseRequests(approvedPR);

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

    const filteredPurchaseRequests = useMemo(() => {
        const keyword = search.toLowerCase();

        return purchaseRequests.filter((pr) => {
            const matchesStatus =
                statusFilter === "ALL" || pr.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                (pr.pr_number ?? "").toLowerCase().includes(keyword) ||
                (pr.department_name ?? "").toLowerCase().includes(keyword) ||
                (pr.purpose ?? "").toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || !pr.approved_at || new Date(pr.approved_at) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || !pr.approved_at || new Date(pr.approved_at) <= new Date(dateTo);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [purchaseRequests, statusFilter, search, dateFrom, dateTo]);

    const handleExport = () => {
        if (filteredPurchaseRequests.length === 0) return;

        const headers = ["PR Number", "Department", "Purpose", "Total Amount", "Approved Date", "Status"];

        const rows = filteredPurchaseRequests.map((pr) => [
            pr.pr_number,
            pr.department_name,
            pr.purpose,
            formatCurrency(pr.total_amount),
            pr.approved_at ? formatDate(pr.approved_at) : "-",
            statusLabel(pr.status),
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell ?? ""}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `bac-purchase-requests-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getStatusBadge = (status) => {

        const style = statusStyles[status] || { bg: "#EAEAEA", color: "#555555" };

        const label = statusLabel(status);

        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    fontFamily,
                }}
            >
                {label}
            </span>
        );
    };

    /* ---------- KPI values (frontend-only, derived from fetched data) ---------- */
    const totalCount = purchaseRequests.length;
    const waitingCount = purchaseRequests.filter((pr) => pr.status === "BAC_REVIEW").length;
    const recommendedCount = purchaseRequests.filter((pr) => pr.status === "BAC_RECOMMENDED").length;
    const attentionCount = purchaseRequests.filter(
        (pr) => pr.status === "BAC_REJECTED" || pr.status === "BAC_RETURNED"
    ).length;

    const pageCount = Math.max(1, Math.ceil(filteredPurchaseRequests.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePurchaseRequests = filteredPurchaseRequests.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    return (

        <BACLayout>
            <BACPageHeader
                title="AI Compliance Assessment"
                subtitle="Assess approved Purchase Requests before BAC recommendation."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL PRS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalCount}</p>
                        <p style={styles.statSubtext}>For BAC review</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCalendar />
                        <p style={styles.statLabel}>WAITING FOR REVIEW</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{waitingCount}</p>
                        <p style={styles.statSubtext}>Pending BAC action</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>RECOMMENDED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{recommendedCount}</p>
                        <p style={styles.statSubtext}>Endorsed by BAC</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCrossCircle />
                        <p style={styles.statLabel}>NEEDS ATTENTION</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{attentionCount}</p>
                        <p style={styles.statSubtext}>Rejected or returned</p>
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
                        placeholder="Search by PR number, department, or purpose..."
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
                            {statusLabel(opt)}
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
                    disabled={filteredPurchaseRequests.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ fontFamily }}>Purchase Requests for Review</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0" style={{ tableLayout: "fixed", width: "100%", fontFamily }}>

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON, width: "11%", whiteSpace: "nowrap" }}>PR Number</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, width: "16%", whiteSpace: "nowrap" }}>Department</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, width: "30%", whiteSpace: "nowrap" }}>Purpose</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, width: "12%", whiteSpace: "nowrap", textAlign: "center" }}>Total Amount</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, width: "12%", whiteSpace: "nowrap", textAlign: "center" }}>Approved Date</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, width: "10%", whiteSpace: "nowrap", textAlign: "center" }}>Status</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, width: "9%", whiteSpace: "nowrap", textAlign: "center" }}>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="7" className="text-center py-5">
                                        <div className="spinner-border" style={{ color: CRIMSON }} />
                                    </td>
                                </tr>

                            ) : visiblePurchaseRequests.length === 0 ? (

                                <tr>
                                    <td colSpan="7" className="text-center py-4 text-muted">
                                        No approved Purchase Requests found.
                                    </td>
                                </tr>

                            ) : (

                                visiblePurchaseRequests.map((pr) => (

                                    <tr key={pr.id}>

                                        <td className="ps-3 fw-bold" style={{ whiteSpace: "nowrap", paddingRight: "20px", color: INK }}>{pr.pr_number}</td>

                                        <td className="ps-2">{pr.department_name}</td>

                                        <td>{pr.purpose}</td>

                                        <td className="fw-semibold" style={{ textAlign: "center" }}>
                                            ₱
                                            {Number(pr.total_amount).toLocaleString()}
                                        </td>

                                        <td style={{ textAlign: "center" }}>
                                            {pr.approved_at
                                                ? new Date(pr.approved_at).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td style={{ textAlign: "center" }}>
                                            <div className="d-flex justify-content-center">
                                                {getStatusBadge(pr.status)}
                                            </div>
                                        </td>
                                        <td style={{ textAlign: "center" }}>

                                            <Link
                                                to={`/bac/pr/${pr.id}/compliance`}
                                                className="btn btn-sm"
                                                style={{
                                                    backgroundColor: CRIMSON,
                                                    color: "#fff",
                                                    borderRadius: "6px",
                                                    padding: "0.35rem 0.7rem",
                                                    fontSize: "0.8rem",
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                View Details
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

        </BACLayout>
    );
};

export default BACReviewList;
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import BACPageHeader from "../../../components/bac/BACPageHeader"
import BACLayout from "../../../layouts/BACLayout";

import { getEvaluationRFQs } from "../../../services/quotationEvaluationService";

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

const IconAward = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="8" r="5" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 12.5L7.5 20l4.5-2.5 4.5 2.5-1.5-7.5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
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

/* ---------- Date formatting helper (letter month, same pattern as FiscalYear pages) ---------- */
const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

/* ---------- Status badge helper (pastel pill, same pattern as FiscalYear pages) ---------- */
const statusBadge = (status) => {
    switch (status) {
        case "CLOSED":
            return { label: "Closed", bg: "#FFF3CD", color: "#8A6D00" };
        case "RECOMMENDED":
            return { label: "Recommended", bg: "#E6F4EA", color: "#1E7E34" };
        case "AWARDED":
            return { label: "Awarded", bg: "#E3F0FF", color: "#1560BD" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
};

const statusOptions = ["ALL", "CLOSED", "RECOMMENDED", "AWARDED"];

const EvaluationList = () => {

    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchRFQs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const fetchRFQs = async () => {
        try {
            setLoading(true);
            const response = await getEvaluationRFQs();
            setRFQs(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (rfqs.length === 0) return;

        const headers = ["RFQ Number", "PR Number", "Department", "Closing Date", "Quotations", "Status"];

        const rows = rfqs.map((rfq) => [
            rfq.rfq_number,
            rfq.pr_number,
            rfq.department_name,
            formatDate(rfq.closing_date),
            rfq.quotation_count,
            statusBadge(rfq.status).label,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `rfq-evaluations-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredRFQs = useMemo(() => {
        const keyword = search.toLowerCase();

        return rfqs.filter((rfq) => {
            const badge = statusBadge(rfq.status);

            const matchesStatus =
                statusFilter === "ALL" || rfq.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                rfq.rfq_number?.toLowerCase().includes(keyword) ||
                rfq.pr_number?.toLowerCase().includes(keyword) ||
                rfq.department_name?.toLowerCase().includes(keyword) ||
                badge.label.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || new Date(rfq.closing_date) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || new Date(rfq.closing_date) <= new Date(dateTo);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [rfqs, search, statusFilter, dateFrom, dateTo]);

    const closedCount = rfqs.filter((rfq) => rfq.status === "CLOSED").length;
    const recommendedCount = rfqs.filter((rfq) => rfq.status === "RECOMMENDED").length;
    const awardedCount = rfqs.filter((rfq) => rfq.status === "AWARDED").length;

    const pageCount = Math.max(1, Math.ceil(filteredRFQs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleRFQs = filteredRFQs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <BACLayout>

            <BACPageHeader
                title="Quotation Evaluation"
                subtitle="Evaluate supplier quotations for closed Requests for Quotation."
            />

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL RFQS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfqs.length}</p>
                        <p style={styles.statSubtext}>All evaluation requests</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCalendar />
                        <p style={styles.statLabel}>READY FOR EVALUATION</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{closedCount}</p>
                        <p style={styles.statSubtext}>Awaiting evaluation</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>RECOMMENDED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{recommendedCount}</p>
                        <p style={styles.statSubtext}>Supplier selected</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconAward />
                        <p style={styles.statLabel}>AWARDED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{awardedCount}</p>
                        <p style={styles.statSubtext}>Contract awarded</p>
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
                        placeholder="Search by RFQ, PR, or department..."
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
                            {opt === "ALL" ? "All Status" : statusBadge(opt).label}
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
                    disabled={rfqs.length === 0}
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
                    <span className="fw-bold" style={{ color: "#8B0000" }}>Requests for Quotation</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>RFQ Number</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>PR Number</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Closing Date</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", textAlign: "center"}}>Quotations</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", textAlign: "center" }}>Status</th>

                                <th
                                    width="120"
                                    className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center"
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
                                                colSpan="7"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "#8B0000" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visibleRFQs.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="7" className="text-center py-4 text-muted">
                                                    No RFQs ready for evaluation.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visibleRFQs.map((rfq) => {

                                            const badge = statusBadge(rfq.status);

                                            return (

                                            <tr key={rfq.id}>

                                                <td className="ps-3 fw-bold">

                                                    {rfq.rfq_number}

                                                </td>

                                                <td>

                                                    {rfq.pr_number}

                                                </td>

                                                <td>

                                                    {rfq.department_name}

                                                </td>

                                                <td className="text-center">
                                                {formatDate(rfq.closing_date)}
                                            </td>

                                                <td className="text-center">

                                                    {rfq.quotation_count}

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

                                                <td className="text-center pe-3">

                                                    <Link
                                                        to={`/bac/evaluation/${rfq.id}`}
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
                                                        EVALUATE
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
                    Showing {filteredRFQs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredRFQs.length)} of {filteredRFQs.length} RFQs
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

        </BACLayout>
    );

};

export default EvaluationList;
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FileCheck2, Clock3, Trophy, XCircle, Search } from "lucide-react";

import { getMyQuotations } from "../../services/supplierQuotationService";

const CRIMSON = "#7a1620";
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

    actionBtn: {
        height: "34px",
        borderRadius: "6px",
        border: "none",
        padding: "0 16px",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

const MyQuotations = () => {

    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);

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

            return matchesStatus && matchesSearch;
        });
    }, [quotations, statusFilter, search]);

    useEffect(() => {

        fetchQuotations();

    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, search]);

    const fetchQuotations = async () => {
        try {
            const response = await getMyQuotations();
            setQuotations(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleQuotations = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <SupplierLayout>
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
                        <div style={styles.cardGrid}>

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

                        {/* Search / filter bar */}
                        <div style={styles.searchBar}>

                            <div style={styles.searchInputWrap}>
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

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                style={styles.select}
                            >
                                {TABS.map((tab) => (
                                    <option key={tab.value} value={tab.value}>{tab.label}</option>
                                ))}
                            </select>

                        </div>

                        {/* Table */}
                        <div className="border rounded">

                            <div
                                className="d-flex align-items-center px-3 py-3"
                                style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                            >
                                <span className="fw-bold" style={{ color: CRIMSON, fontFamily }}>My Quotations</span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: CRIMSON }}>
                                            <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON }}>RFQ</th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Status</th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Quotation Amount</th>
                                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Submitted</th>
                                            <th width="150" className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: CRIMSON }}>Action</th>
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
                                                            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: CRIMSON, marginBottom: "4px" }}>
                                                                {q.rfq_number}
                                                            </div>
                                                            <div className="fw-bold">{q.title}</div>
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

                                                        <td className="fw-bold" style={{ color: CRIMSON }}>
                                                            {formatPeso(q.total_amount)}
                                                        </td>

                                                        <td>
                                                            {new Date(q.submitted_at).toLocaleDateString()}
                                                        </td>

                                                        <td className="text-center pe-3">
                                                            <button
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
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <span className="small text-muted" style={{ fontFamily }}>
                                Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} quotations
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
                    </>
                )}

            </div>
        </SupplierLayout >
    );
};

export default MyQuotations;
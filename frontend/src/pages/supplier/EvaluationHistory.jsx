import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const MAROON = "#8B0000";

// ---- Inline SVG icons ----

const IconDownload = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconSearch = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="7" stroke="#9CA3AF" strokeWidth="2"/>
        <path d="M20 20l-3.5-3.5" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

const IconChevronLeft = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 6l-6 6 6 6" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconChevronRightSmall = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 6l6 6-6 6" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconArrowLeft = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke={MAROON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

// ---- Status badge ----

const StatusBadge = ({ status }) => {
    const styles = {
        EXCELLENT: { bg: "#EFF6FF", color: "#2563EB", border: "#BFDBFE" },
        "ABOVE AVERAGE": { bg: "#F0FDF4", color: "#16A34A", border: "#BBF7D0" },
        STANDARD: { bg: "#FFFBEB", color: "#D97706", border: "#FDE68A" },
        "BELOW AVERAGE": { bg: "#FEF2F2", color: "#DC2626", border: "#FECACA" },
    };
    const s = styles[status] || { bg: "#F3F4F6", color: "#374151", border: "#E5E7EB" };
    return (
        <span
            style={{
                display: "inline-block",
                backgroundColor: s.bg,
                color: s.color,
                border: `1px solid ${s.border}`,
                fontSize: "0.72rem",
                fontWeight: 600,
                padding: "0.25em 0.75em",
                borderRadius: 999,
                letterSpacing: "0.03em",
            }}
        >
            {status}
        </span>
    );
};

// ---- Table row ----

const EvaluationRow = ({ po, date, score, status, onClick }) => (
    <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
        <td className="py-3 ps-3">
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: MAROON }}>{po}</div>
            <div style={{ fontSize: "0.78rem", color: "#9CA3AF" }}>Evaluation Record</div>
        </td>
        <td className="py-3" style={{ fontSize: "0.88rem", color: "#374151" }}>
            {date}
        </td>
        <td className="py-3">
            <span style={{ fontWeight: 700, fontSize: "1rem", color: "#1F2329" }}>{score}</span>
            <span style={{ fontSize: "0.78rem", color: "#9CA3AF" }}>/100</span>
        </td>
        <td className="py-3">
            <StatusBadge status={status} />
        </td>
        <td className="py-3 pe-3 text-end">
            <button
                onClick={onClick}
                style={{
                    backgroundColor: MAROON,
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    padding: "0.35rem 1rem",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    letterSpacing: "0.03em",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                }}
            >
                View Details
            </button>
        </td>
    </tr>
);

// ---- Main component ----

const EvaluationHistory = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTab, setActiveTab] = useState("ALL");

    const evaluations = [
        { po: "PO-2024-013", date: "May 12, 2024", score: 94, status: "EXCELLENT" },
        { po: "PO-2024-014", date: "May 15, 2024", score: 85, status: "ABOVE AVERAGE" },
        { po: "PO-2024-012", date: "May 08, 2024", score: 72, status: "STANDARD" },
        { po: "PO-2024-011", date: "May 02, 2024", score: 48, status: "BELOW AVERAGE" },
    ];

    const tabs = [
        { key: "ALL", label: "All Evaluations", count: 24 },
        { key: "EXCELLENT", label: "Excellent", count: 6 },
        { key: "ABOVE AVERAGE", label: "Above Average", count: 8 },
        { key: "STANDARD", label: "Standard", count: 7 },
        { key: "BELOW AVERAGE", label: "Below Average", count: 3 },
    ];

    const totalEvaluations = tabs.find((t) => t.key === activeTab)?.count ?? evaluations.length;
    const pageSize = 8;
    const totalPages = Math.ceil(totalEvaluations / pageSize);
    const rangeStart = (currentPage - 1) * pageSize + 1;
    const rangeEnd = Math.min(currentPage * pageSize, totalEvaluations);

    const filteredEvaluations = evaluations.filter((e) => {
        const matchesTab = activeTab === "ALL" || e.status === activeTab;
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            e.po.toLowerCase().includes(term) || e.status.toLowerCase().includes(term);
        return matchesTab && matchesSearch;
    });

    const handleTabClick = (key) => {
        setActiveTab(key);
        setCurrentPage(1);
    };

    const handleRowClick = (po) => {
        navigate(`/supplier/evaluation-history/${po}`);
    };

    return (
        <SupplierLayout>
            {/* Back to My Performance */}
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate("/supplier/performance")}
                    style={{
                        background: "none",
                        border: "1px solid #D1D5DB",
                        borderRadius: 6,
                        width: 34,
                        height: 34,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        flexShrink: 0,
                    }}
                >
                    <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </button>
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329" }}>Evaluation History</h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem" }}>Review comprehensive performance scores and status reports for all completed purchase orders.</p>
                </div>
            </div>

            {/* Status tabs */}
            <div className="d-flex gap-4 mb-4" style={{ borderBottom: "1px solid #E5E7EB" }}>
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => handleTabClick(tab.key)}
                        style={{
                            background: "none",
                            border: "none",
                            borderBottom: activeTab === tab.key ? `2px solid ${MAROON}` : "2px solid transparent",
                            borderRadius: 0,
                            padding: "0.6rem 0",
                            fontSize: "0.88rem",
                            fontWeight: 600,
                            color: activeTab === tab.key ? MAROON : "#6B7280",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                        }}
                    >
                        {tab.label} ({tab.count})
                    </button>
                ))}
            </div>

            {/* Search + Export PDF */}
            <div className="d-flex align-items-center gap-2 mb-3">
                <div
                    className="d-flex align-items-center gap-2 bg-white flex-fill px-3"
                    style={{ border: "1px solid #E5E7EB", height: 42, borderRadius: 4 }}
                >
                    <input
                        type="text"
                        placeholder="Search PO, RFQ, category, or status"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border-0 flex-fill"
                        style={{ outline: "none", fontSize: "0.88rem", backgroundColor: "transparent" }}
                    />
                    <IconSearch />
                </div>

                <button
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        backgroundColor: MAROON,
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        padding: "0.6rem 1.1rem",
                        fontSize: "0.88rem",
                        fontWeight: 600,
                        height: 42,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                    }}
                >
                    <IconDownload /> Export PDF
                </button>
            </div>

            {/* Table — sharp edges */}
            <div style={{ backgroundColor: "#fff", border: "1px solid #E5E7EB" }}>
                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">All Evaluations</span>
                </div>
                <table className="table mb-0" style={{ backgroundColor: "transparent", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            {["PO Number", "Date", "Performance Score", "Status", "Actions"].map((col, i) => (
                                <th
                                    key={col}
                                    className={`py-3 ${i === 0 ? "ps-3" : ""} ${i === 4 ? "pe-3 text-end" : ""}`}
                                    style={{
                                        fontSize: "0.72rem",
                                        fontWeight: 700,
                                        color: "#fff",
                                        letterSpacing: "0.05em",
                                        backgroundColor: MAROON,
                                        border: "none",
                                        textTransform: "uppercase",
                                    }}
                                >
                                    {col}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEvaluations.length > 0 ? (
                            filteredEvaluations.map((e) => (
                                <EvaluationRow key={e.po} {...e} onClick={() => handleRowClick(e.po)} />
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="text-center py-5" style={{ color: "#9CA3AF", fontSize: "0.88rem" }}>
                                    No evaluations found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Footer: showing X-Y of Z + pagination */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                        padding: "0.75rem 1rem",
                        borderTop: "1px solid #E5E7EB",
                    }}
                >
                    <span style={{ fontSize: "0.83rem", color: "#6B7280" }}>
                        Showing {rangeStart}-{rangeEnd} of {totalEvaluations} evaluations
                    </span>

                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <button
                            style={{
                                width: 32,
                                height: 32,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: "1px solid #E5E7EB",
                                backgroundColor: "#fff",
                                borderRadius: 4,
                                cursor: currentPage === 1 ? "not-allowed" : "pointer",
                                opacity: currentPage === 1 ? 0.4 : 1,
                                padding: 0,
                            }}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                        >
                            <IconChevronLeft />
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                style={{
                                    width: 32,
                                    height: 32,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: 0,
                                    fontSize: "0.85rem",
                                    fontWeight: 600,
                                    border: page === currentPage ? "none" : "1px solid #E5E7EB",
                                    backgroundColor: page === currentPage ? MAROON : "#fff",
                                    color: page === currentPage ? "#fff" : "#1F2329",
                                    borderRadius: 4,
                                    cursor: "pointer",
                                }}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            style={{
                                width: 32,
                                height: 32,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: "1px solid #E5E7EB",
                                backgroundColor: "#fff",
                                borderRadius: 4,
                                cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                                opacity: currentPage === totalPages ? 0.4 : 1,
                                padding: 0,
                            }}
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                        >
                            <IconChevronRightSmall />
                        </button>
                    </div>
                </div>
            </div>
        </SupplierLayout>
    );
};

export default EvaluationHistory;
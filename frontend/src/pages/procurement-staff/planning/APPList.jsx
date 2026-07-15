import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";
import CreateAPPModal from "../../../components/procurement/modals/CreateAPPModal";

import { getAPPs } from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Status color logic ---------- */
/* Yellow = draft/pending/under review, Green = positive outcome, Red = negative outcome */
const YELLOW = { bg: "#FFF3CD", color: "#8A6D00" };
const GREEN = { bg: "#E6F4EA", color: "#1E7E34" };
const RED = { bg: "#FBE7E7", color: "#8B0000" };

const getStatusStyle = (status) => {
    switch (status) {
        case "APPROVED":
            return GREEN;
        case "REJECTED":
            return RED;
        case "DRAFT":
        case "SUBMITTED":
        case "UNDER_REVIEW":
            return YELLOW;
        default:
            return YELLOW;
    }
};

const styles = {
    /* ---------- Header row (title/subtitle + action button) ---------- */
    headerRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        marginBottom: "8px",
    },
    headerTitleWrap: {
        flex: "1 1 auto",
        minWidth: 0,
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
        fontSize: "22px",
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
    createBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 20px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        whiteSpace: "nowrap",
        fontFamily,
        flexShrink: 0,
        cursor: "pointer",
    },
};

const IconList = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 13h6M9 17h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconEdit = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 20h9" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconShieldCheck = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 12l2 2 4-4" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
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
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
);

const statusOptions = ["ALL", "DRAFT", "SUBMITTED", "APPROVED", "REJECTED"];

const APPList = () => {
    const navigate = useNavigate();

    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadAPPs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, search, dateFrom, dateTo]);

    const loadAPPs = async () => {
        try {
            setLoading(true);

            const response = await getAPPs();

            setApps(response.data.data || []);
        } catch (error) {
            console.error(error);
            alert("Unable to load APPs.");
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getStatusBadge = (status) => {
        const style = getStatusStyle(status);

        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                }}
            >
                {status}
            </span>
        );
    };

    const filteredApps = useMemo(() => {
        const keyword = search.toLowerCase();

        return apps.filter((app) => {
            const matchesStatus =
                statusFilter === "ALL" || app.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                (app.fiscal_year?.toString() || "").toLowerCase().includes(keyword) ||
                app.status.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || (app.created_at && new Date(app.created_at) >= new Date(dateFrom));

            const matchesDateTo =
                !dateTo || (app.created_at && new Date(app.created_at) <= new Date(dateTo));

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [apps, search, statusFilter, dateFrom, dateTo]);

    const kpis = useMemo(() => {
        const totalBudget = filteredApps.reduce(
            (sum, app) => sum + Number(app.total_budget || 0),
            0
        );

        return {
            total: filteredApps.length,
            draft: filteredApps.filter((app) => app.status === "DRAFT").length,
            submitted: filteredApps.filter((app) => app.status === "SUBMITTED").length,
            approved: filteredApps.filter((app) => app.status === "APPROVED").length,
            totalBudget,
        };
    }, [filteredApps]);

    const pageCount = Math.max(1, Math.ceil(filteredApps.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleApps = filteredApps.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementStaffLayout>
            <div className="container-fluid p-0">

                {/* Header row: title/subtitle on the left, Create APP centered vertically on the right */}
                <div style={styles.headerRow}>
                    <div style={styles.headerTitleWrap}>
                        <PageHeader
                            title="Annual Procurement Plans"
                            subtitle="Create, manage, and submit your Annual Procurement Plans."
                        />
                    </div>

                    <button
                        type="button"
                        style={styles.createBtn}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <IconPlus />
                        Create APP
                    </button>
                </div>

                {/* KPI cards */}
                <div style={styles.cardGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconList />
                            <p style={styles.statLabel}>TOTAL APPS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.total}</p>
                        </div>
                        <p style={styles.statSubtext}>All annual procurement plans</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconEdit />
                            <p style={styles.statLabel}>DRAFT</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.draft}</p>
                        </div>
                        <p style={styles.statSubtext}>Still being prepared</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />
                            <p style={styles.statLabel}>SUBMITTED</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.submitted}</p>
                        </div>
                        <p style={styles.statSubtext}>Awaiting head approval</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconShieldCheck />
                            <p style={styles.statLabel}>APPROVED</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={{ ...styles.statValue, color: "#1E7E34" }}>{kpis.approved}</p>
                        </div>
                        <p style={styles.statSubtext}>Fully approved plans</p>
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
                            placeholder="Search by fiscal year or status..."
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
                                {opt === "ALL" ? "All Status" : opt.charAt(0) + opt.slice(1).toLowerCase()}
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

                    <button style={styles.exportBtn}>
                        <IconDownload />
                        Export List
                    </button>

                </div>

                <div className="border rounded">
                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ fontFamily }}>All Annual Procurement Plans</span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border" style={{ color: "#8B0000" }} />
                        </div>
                    ) : (
                        <table className="table align-middle mb-0" style={{ fontFamily }}>
                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }} width="60">#</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Fiscal Year</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>Total Budget</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>Created</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white" style={{ backgroundColor: "#8B0000" }} width="150">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleApps.length > 0 ? (
                                    visibleApps.map((app, index) => (
                                        <tr key={app.id}>
                                            <td className="ps-3 fw-semibold">{(safePage - 1) * pageSize + index + 1}</td>

                                            <td>
                                                <div className="fw-bold">FY {app.fiscal_year}</div>
                                                <div className="small text-muted">APP</div>
                                            </td>

                                            <td className="fw-bold text-center">{formatCurrency(app.total_budget)}</td>

                                            <td className="text-center">{formatDate(app.created_at)}</td>

                                            <td className="text-center">{getStatusBadge(app.status)}</td>

                                            <td className="text-center pe-3">
                                                <button
                                                    className="btn btn-sm"
                                                    onClick={() => navigate(`/staff/apps/${app.id}`)}
                                                    style={{
                                                        backgroundColor: "#8B0000",
                                                        color: "#fff",
                                                        borderRadius: "6px",
                                                        padding: "0.35rem 0.7rem",
                                                        fontSize: "0.8rem",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {app.status === "DRAFT" ? "MANAGE" : "VIEW DETAILS"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-4 text-muted">
                                            No Annual Procurement Plans found. Try changing your search or status filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-muted">
                        Showing {filteredApps.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredApps.length)} of {filteredApps.length} APPs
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
            </div>

            <CreateAPPModal
                show={showCreateModal}
                onHide={() => setShowCreateModal(false)}
                onSuccess={(appId) => {
                    setShowCreateModal(false);
                    loadAPPs();
                    navigate(`/staff/apps/${appId}`);
                }}
            />
        </ProcurementStaffLayout>
    );
};

export default APPList;
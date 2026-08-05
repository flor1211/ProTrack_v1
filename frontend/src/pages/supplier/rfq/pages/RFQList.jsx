import SupplierLayout from "../../../../layouts/SupplierLayout";
import PageHeader from "../../../../components/supplier/SupplierPageHeader";

import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from "react-router-dom";

import { getMyRFQs } from "../../../../services/supplierRFQService";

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

    /* ---------- Buttons ---------- */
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
    actionBtnDisabled: {
        height: "34px",
        borderRadius: "6px",
        border: "none",
        padding: "0 16px",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: "#C9A2A6",
        cursor: "not-allowed",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Icons ---------- */
const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke={CRIMSON} strokeWidth="1.7"/>
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M8 12h8M8 16h5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke={CRIMSON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconAward = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="8" r="5" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M8.5 12.5L7 21l5-2.5 5 2.5-1.5-8.5" stroke={CRIMSON} strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconSearch = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const RFQList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [rfqs, setRFQs] = useState([]);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadRFQs();
    }, [])

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filter]);

    const loadRFQs = async () => {
        try {
            const response = await getMyRFQs();
            setRFQs(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false)
        }
    }

    const filteredRFQs = useMemo(() => {
        return rfqs.filter((rfq) => {
            const matchesSearch =
                rfq.rfq_number
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                rfq.title
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "ALL"
                    ? true
                    : rfq.invitation_status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [rfqs, search, filter]);

    const stats = useMemo(() => {
        return {
            open: rfqs.filter((r) => r.status === "PUBLISHED").length,

            submitted: rfqs.filter(
                (r) => r.invitation_status === "RESPONDED"
            ).length,

            awarded: rfqs.filter((r) => r.status === "AWARDED").length,

            closingSoon: rfqs.filter((r) => {
                const today = new Date();
                const closing = new Date(r.closing_date);

                const diff =
                    (closing - today) /
                    (1000 * 60 * 60 * 24);

                return diff <= 7 && diff >= 0;
            }).length,
        };
    }, [rfqs]);

    const invitationBadge = (status) => {
        switch (status) {
            case "INVITED":
                return { label: "INVITED", bg: "#E8EEFB", color: "#2452B8" };
            case "VIEWED":
                return { label: "VIEWED", bg: "#E1F5FE", color: "#0277BD" };
            case "RESPONDED":
                return { label: "RESPONDED", bg: "#E6F4EA", color: "#1E7E34" };
            case "DECLINED":
                return { label: "DECLINED", bg: "#FCE8E6", color: "#C62828" };
            default:
                return { label: status, bg: "#EAEAEA", color: "#555555" };
        }
    };

    const rfqStatusBadge = (status) => {
        switch (status) {
            case "PUBLISHED":
                return { label: "PUBLISHED", bg: "#E6F4EA", color: "#1E7E34" };
            case "UNDER_EVALUATION":
                return { label: "UNDER EVALUATION", bg: "#FFF3CD", color: "#8A6D00" };
            case "CLOSED":
                return { label: "CLOSED", bg: "#EAEAEA", color: "#555555" };
            case "AWARDED":
                return { label: "AWARDED", bg: "#E8EEFB", color: "#2452B8" };
            default:
                return { label: status, bg: "#F1F1F1", color: "#555555" };
        }
    };

    const daysLeft = (closingDate) => {
        const today = new Date();

        const closing = new Date(closingDate);

        const diff = Math.ceil(
            (closing - today) /
            (1000 * 60 * 60 * 24)
        );

        if (diff < 0) return "Closed";

        if (diff === 0) return "Closes Today";

        if (diff === 1) return "1 Day Left";

        return `${diff} Days Left`;
    };

    const pageCount = Math.max(1, Math.ceil(filteredRFQs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleRFQs = filteredRFQs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <SupplierLayout>
            <div className="container-fluid p-0">

                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Request for Quotations
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            View all procurement opportunities.
                        </p>
                    </div>
                </div>

                {/* KPI cards */}
                <div style={styles.cardGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClipboard />
                            <p style={styles.statLabel}>Open RFQs</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.open}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconCheckCircle />
                            <p style={styles.statLabel}>Submitted</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.submitted}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconAward />
                            <p style={styles.statLabel}>Awarded</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.awarded}</p>
                        </div>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />
                            <p style={styles.statLabel}>Closing Soon</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{stats.closingSoon}</p>
                        </div>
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
                            placeholder="Search RFQ Number or Title..."
                            style={styles.searchInput}
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        style={styles.select}
                    >
                        <option value="ALL">All Invitations</option>
                        <option value="INVITED">Invited</option>
                        <option value="VIEWED">Viewed</option>
                        <option value="RESPONDED">Responded</option>
                        <option value="DECLINED">Declined</option>
                    </select>

                </div>

                {/* Table */}
                <div className="border rounded">

                    <div
                        className="d-flex align-items-center px-3 py-3"
                        style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ color: CRIMSON, fontFamily }}>Request for Quotations</span>
                    </div>

                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON }}>RFQ No.</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Title</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Closing Date</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Invitation</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Status</th>
                                    <th width="140" className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: CRIMSON }}>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <div className="spinner-border" style={{ color: CRIMSON }} />
                                        </td>
                                    </tr>
                                ) : visibleRFQs.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <h6 className="mb-1" style={{ fontFamily }}>No RFQs Found</h6>
                                            <p className="text-muted mb-0" style={{ fontFamily, fontSize: "0.85rem" }}>
                                                There are currently no RFQ invitations.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    visibleRFQs.map((rfq) => {
                                        const invBadge = invitationBadge(rfq.invitation_status);
                                        const statBadge = rfqStatusBadge(rfq.status);

                                        return (
                                            <tr key={rfq.id}>
                                                <td className="ps-3 fw-bold">{rfq.rfq_number}</td>

                                                <td>
                                                    <div className="fw-semibold">{rfq.title}</div>
                                                    <small className="text-muted">{rfq.description}</small>
                                                </td>

                                                <td>
                                                    <div>{new Date(rfq.closing_date).toLocaleDateString()}</div>
                                                    <small style={{ color: CRIMSON }}>{daysLeft(rfq.closing_date)}</small>
                                                </td>

                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{ backgroundColor: invBadge.bg, color: invBadge.color, fontWeight: 600, fontSize: "0.75rem" }}
                                                    >
                                                        {invBadge.label}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{ backgroundColor: statBadge.bg, color: statBadge.color, fontWeight: 600, fontSize: "0.75rem" }}
                                                    >
                                                        {statBadge.label}
                                                    </span>
                                                </td>

                                                <td className="text-center pe-3">
                                                    <button
                                                        style={styles.actionBtn}
                                                        onClick={() => navigate(`/supplier/rfqs/${rfq.id}`)}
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

            </div>
        </SupplierLayout>
    );
}

export default RFQList;
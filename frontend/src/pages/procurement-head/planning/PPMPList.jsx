import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Card,
    Table,
    Form,
    Button,
    Spinner,
    Badge,
} from "react-bootstrap";

import ProcurementLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAllPPMP } from "../../../services/planningService";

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
};

const IconList = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 13h6M9 17h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconPeso = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="#8B0000" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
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

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#E7F1FF", color: "#0D6EFD" },
    UNDER_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
};

const statusOptions = ["ALL", "DRAFT", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"];

const PPMPManagementList = () => {
    const navigate = useNavigate();

    const [ppmps, setPPMPs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchPPMPs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, search, dateFrom, dateTo]);

    const fetchPPMPs = async () => {
        try {
            setLoading(true);

            const response = await getAllPPMP();

            setPPMPs(response.data.data);
        } catch (error) {
            console.error("Failed to load reviewed PPMPs", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPPMPs = useMemo(() => {
        const keyword = search.toLowerCase();

        return ppmps.filter((ppmp) => {
            const matchesStatus =
                statusFilter === "ALL" || ppmp.status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                ppmp.department_name.toLowerCase().includes(keyword) ||
                ppmp.fiscal_year.toString().includes(keyword) ||
                ppmp.status.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || (ppmp.reviewed_at && new Date(ppmp.reviewed_at) >= new Date(dateFrom));

            const matchesDateTo =
                !dateTo || (ppmp.reviewed_at && new Date(ppmp.reviewed_at) <= new Date(dateTo));

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [ppmps, search, statusFilter, dateFrom, dateTo]);

    const kpis = useMemo(() => {
        const totalBudget = filteredPPMPs.reduce(
            (sum, ppmp) => sum + Number(ppmp.total_budget || 0),
            0
        );

        return {
            total: filteredPPMPs.length,
            totalBudget,
            approved: filteredPPMPs.filter((ppmp) => ppmp.status === "APPROVED").length,
            underReview: filteredPPMPs.filter((ppmp) => ppmp.status === "UNDER_REVIEW").length,
        };
    }, [filteredPPMPs]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";

            case "SUBMITTED":
                return "info";

            case "UNDER_REVIEW":
                return "warning";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";
            default:
                return "secondary";
        }
    };

    const pageCount = Math.max(1, Math.ceil(filteredPPMPs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = filteredPPMPs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementLayout>
            <div className="container-fluid p-0">
                <PageHeader
                    title="PPMP Management"
                    subtitle="View and manage Project Procurement Management Plans."
                />

                {/* KPI cards */}
                <div style={styles.cardGrid}>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconList />
                            <p style={styles.statLabel}>TOTAL PPMPS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.total}</p>
                        </div>
                        <p style={styles.statSubtext}>All submitted plans</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconPeso />
                            <p style={styles.statLabel}>TOTAL BUDGET</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱{kpis.totalBudget.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Combined requested amount</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />
                            <p style={styles.statLabel}>UNDER REVIEW</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.underReview}</p>
                        </div>
                        <p style={styles.statSubtext}>Awaiting your action</p>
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
                            placeholder="Search department, fiscal year, or status..."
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

                    <button style={styles.exportBtn}>
                        <IconDownload />
                        Export List
                    </button>

                </div>

                <div className="border rounded">
                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{
                            backgroundColor: "#ffffff",
                            color: "#8B0000",
                            borderRadius: "0.375rem 0.375rem 0 0",
                        }}
                    >
                        <span className="fw-bold" style={{ fontFamily }}>All PPMPs</span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" style={{ color: "#8B0000" }} />
                        </div>
                    ) : (
                        <Table responsive className="align-middle mb-0" style={{ fontFamily }}>
                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th
                                        className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        PPMP No.
                                    </th>
                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        Department
                                    </th>
                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        Fiscal Year
                                    </th>
                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        Total Budget
                                    </th>
                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        Reviewed Date
                                    </th>
                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        Status
                                    </th>
                                    <th
                                        width="120"
                                        className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white"
                                        style={{ backgroundColor: "#8B0000" }}
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {visiblePPMPs.length > 0 ? (
                                    visiblePPMPs.map((ppmp) => (
                                        <tr key={ppmp.id}>
                                            <td className="ps-3 fw-bold">
                                                {ppmp.id.slice(0, 8).toUpperCase()}
                                            </td>

                                            <td>{ppmp.department_name}</td>

                                            <td className="text-center">{ppmp.fiscal_year}</td>

                                            <td className="fw-bold text-center">
                                                ₱
                                                {Number(ppmp.total_budget).toLocaleString(
                                                    "en-PH",
                                                    {
                                                        minimumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>

                                            <td className="text-center">
                                                {ppmp.reviewed_at
                                                    ? new Date(
                                                          ppmp.reviewed_at
                                                      ).toLocaleDateString()
                                                    : "-"}
                                            </td>

                                            <td className="text-center">
                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={{
                                                        backgroundColor:
                                                            statusStyles[ppmp.status]?.bg,
                                                        color: statusStyles[ppmp.status]?.color,
                                                        fontWeight: 600,
                                                        fontSize: "0.75rem",
                                                    }}
                                                >
                                                    {ppmp.status.replaceAll("_", " ")}
                                                </span>
                                            </td>

                                            <td className="text-center pe-3">
                                                <button
                                                    className="btn btn-sm"
                                                    onClick={() =>
                                                        navigate(`/head/ppmps/${ppmp.id}`)
                                                    }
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
                                                    {ppmp.status === "UNDER_REVIEW"
                                                        ? "REVIEW DETAILS"
                                                        : "VIEW DETAILS"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="text-center py-4 text-muted">
                                            No PPMPs found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </div>

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-muted">
                        Showing {filteredPPMPs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredPPMPs.length)} of {filteredPPMPs.length} PPMPs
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
        </ProcurementLayout>
    );
};

export default PPMPManagementList;
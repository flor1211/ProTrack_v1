import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import CreateFiscalYearModal from "../../../components/tenantadmin/modals/CreateFiscalYearModal";

import {
    getFiscalYears
} from "../../../services/planningService";

/* ---------- Design tokens (matches PPMPManagementList / Procurement Head styling) ---------- */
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

    /* ---------- Panel header (Create Fiscal Year) ---------- */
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
    createBtn: {
        height: "40px",
        border: "none",
        borderRadius: "6px",
        backgroundColor: CRIMSON,
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
};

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

/* ---------- Date formatting helper (letter month, no logic change) ---------- */
const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

const statusBadge = (fy) => {
    if (fy.is_closed) {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    if (fy.is_active) {
        return { label: "Active", bg: "#E6F4EA", color: "#1E7E34" };
    }
    return { label: "Inactive", bg: "#FFF3CD", color: "#8A6D00" };
};

const statusOptions = ["ALL", "Active", "Inactive", "Closed"];

const FiscalYearList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [fiscalYears, setFiscalYears] = useState([]);

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadFiscalYears();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const loadFiscalYears = async () => {

        try {

            setLoading(true);

            const response = await getFiscalYears();

            setFiscalYears(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    const handleExport = () => {
        if (fiscalYears.length === 0) return;

        const headers = ["Fiscal Year", "Start Date", "End Date", "Status"];

        const rows = fiscalYears.map((fy) => [
            `FY ${fy.year}`,
            formatDate(fy.start_date),
            formatDate(fy.end_date),
            statusBadge(fy).label,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `fiscal-years-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredFiscalYears = useMemo(() => {
        const keyword = search.toLowerCase();

        return fiscalYears.filter((fy) => {
            const badge = statusBadge(fy);

            const matchesStatus =
                statusFilter === "ALL" || badge.label === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                `fy ${fy.year}`.toLowerCase().includes(keyword) ||
                badge.label.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || new Date(fy.start_date) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || new Date(fy.start_date) <= new Date(dateTo);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [fiscalYears, search, statusFilter, dateFrom, dateTo]);

    const activeFY =
        fiscalYears.find(
            fy => fy.is_active
        );

    const closedFY =
        fiscalYears.filter(
            fy => fy.is_closed
        ).length;

    const pageCount = Math.max(1, Math.ceil(filteredFiscalYears.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleFiscalYears = filteredFiscalYears.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (

        <TenantAdminLayout>

            <div className="d-flex justify-content-between align-items-start">
                <PageHeader
                    title="Fiscal Years"
                    subtitle="Manage procurement planning periods."
                />
                <button
                    style={styles.createBtn}
                    onClick={() => setShowCreateModal(true)}
                >
                    + Create Fiscal Year
                </button>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCalendar />
                        <p style={styles.statLabel}>TOTAL FISCAL YEARS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{fiscalYears.length}</p>
                        <p style={styles.statSubtext}>All planning periods</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>ACTIVE FISCAL YEAR</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{activeFY?.year ?? "-"}</p>
                        <p style={styles.statSubtext}>
                            <IconArrowUpRight />
                            Currently open
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCrossCircle />
                        <p style={styles.statLabel}>CLOSED FISCAL YEARS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{closedFY}</p>
                        <p style={styles.statSubtext}>No longer editable</p>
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
                    disabled={fiscalYears.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Fiscal Years</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Fiscal Year</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Start Date</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>End Date</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>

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
                                                colSpan="5"
                                                className="text-center py-5"
                                            >

                                                <div className="spinner-border" style={{ color: "#8B0000" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visibleFiscalYears.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4 text-muted">
                                                    No fiscal years found.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visibleFiscalYears.map((fy) => {

                                            const badge = statusBadge(fy);

                                            return (

                                            <tr
                                                key={fy.id}
                                            >

                                                <td className="ps-3 fw-bold">

                                                    FY {fy.year}

                                                </td>

                                                <td>

                                                    {formatDate(fy.start_date)}

                                                </td>

                                                <td>

                                                    {formatDate(fy.end_date)}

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

                                                <td className="text-center">

                                                    <button
                                                        className="btn btn-sm"
                                                        onClick={() =>
                                                            navigate(
                                                                `/tenant/fy/${fy.id}`
                                                            )
                                                        }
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
                                                        VIEW DETAILS
                                                    </button>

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
                    Showing {filteredFiscalYears.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredFiscalYears.length)} of {filteredFiscalYears.length} fiscal years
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

            <CreateFiscalYearModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={() => {

                    setShowCreateModal(false);

                    loadFiscalYears();

                }}

            />

        </TenantAdminLayout>

    );

};

export default FiscalYearList;
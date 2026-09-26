import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import CreateDepartmentModal from "../../../components/tenantadmin/modals/CreateDepartmentModal";

import {
    getDepartments
} from "../../../services/planningService";

/* ---------- Design tokens (matches Fiscal Year List styling) ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as the Fiscal Year List. */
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

    /* ---------- Panel header (Create Department) ---------- */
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

const IconBuilding = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="3" width="12" height="18" rx="1" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M16 9h4v12h-4" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M7.5 7h2M7.5 11h2M7.5 15h2M12 7h1M12 11h1M12 15h1" stroke="#8B0000" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconCrossCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7" />
        <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" />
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
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Date formatting helper (letter month, no logic change) ---------- */
const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

const statusBadge = (department) => {
    if (department.is_active) {
        return { label: "Active", bg: "#E6F4EA", color: "#1E7E34" };
    }
    return { label: "Inactive", bg: "#EAEAEA", color: "#555555" };
};

const statusOptions = ["ALL", "Active", "Inactive"];

const DepartmentList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [departments, setDepartments] = useState([]);

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadDepartments();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const loadDepartments = async () => {

        try {

            setLoading(true);

            const response = await getDepartments();

            setDepartments(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    const handleExport = () => {
        if (departments.length === 0) return;

        const headers = ["Department", "Description", "Status", "Created"];

        const rows = departments.map((department) => [
            department.name,
            department.description || "-",
            statusBadge(department).label,
            formatDate(department.created_at),
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `departments-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredDepartments = useMemo(() => {
        const keyword = search.toLowerCase();

        return departments.filter((department) => {
            const badge = statusBadge(department);

            const matchesStatus =
                statusFilter === "ALL" || badge.label === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                department.name.toLowerCase().includes(keyword) ||
                (department.code || "").toLowerCase().includes(keyword) ||
                (department.description || "").toLowerCase().includes(keyword) ||
                badge.label.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || new Date(department.created_at) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || new Date(department.created_at) <= new Date(dateTo);

            return matchesStatus && matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [departments, search, statusFilter, dateFrom, dateTo]);

    const activeDepartments =
        departments.filter(
            department => department.is_active
        ).length;

    const inactiveDepartments =
        departments.filter(
            department => !department.is_active
        ).length;

    const pageCount = Math.max(1, Math.ceil(filteredDepartments.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleDepartments = filteredDepartments.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (

        <TenantAdminLayout>

            <div className="d-flex justify-content-between align-items-start">
                <PageHeader
                    title="Departments"
                    subtitle="Manage organizational units within your institution."
                />
                <button
                    style={styles.createBtn}
                    onClick={() => setShowCreateModal(true)}
                >
                    + Create Department
                </button>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconBuilding />
                        <p style={styles.statLabel}>TOTAL DEPARTMENTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{departments.length}</p>
                        <p style={styles.statSubtext}>All organizational units</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>ACTIVE DEPARTMENTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{activeDepartments}</p>
                        <p style={styles.statSubtext}>Currently operating</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCrossCircle />
                        <p style={styles.statLabel}>INACTIVE DEPARTMENTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{inactiveDepartments}</p>
                        <p style={styles.statSubtext}>Not currently active</p>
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
                        placeholder="Search by department, code, or status..."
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
                    disabled={departments.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Departments</span>
                </div>

                <div className="table-responsive">

                    <table
                        className="table align-middle mb-0"
                        style={{ tableLayout: "fixed", width: "100%", borderCollapse: "collapse" }}
                    >

                        <colgroup>
                            <col style={{ width: "21%" }} />
                            <col style={{ width: "7%" }} />
                            <col style={{ width: "30%" }} />
                            <col style={{ width: "14%" }} />
                            <col style={{ width: "14%" }} />
                            <col style={{ width: "14%" }} />
                        </colgroup>

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Code</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Description</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Created</th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-white"
                                    style={{ backgroundColor: "#8B0000", textAlign: "right", paddingRight: "18px" }}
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
                                                style={{ borderBottom: "1px solid #F0F0F0" }}
                                            >

                                                <div className="spinner-border" style={{ color: "#8B0000" }} />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visibleDepartments.length === 0 ?

                                        (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4 text-muted" style={{ borderBottom: "1px solid #F0F0F0" }}>
                                                    No departments found.
                                                </td>
                                            </tr>
                                        )

                                        :

                                        visibleDepartments.map((department) => {

                                            const badge = statusBadge(department);

                                            return (

                                                <tr
                                                    key={department.id}
                                                >

                                                    <td
                                                        className="ps-3 fw-bold"
                                                        style={{
                                                            verticalAlign: "top",
                                                            paddingTop: "14px",
                                                            paddingBottom: "14px",
                                                            borderBottom: "1px solid #F0F0F0",
                                                        }}
                                                    >

                                                        {department.name}

                                                    </td>

                                                    <td
                                                        style={{
                                                            verticalAlign: "top",
                                                            paddingTop: "14px",
                                                            paddingBottom: "14px",
                                                            borderBottom: "1px solid #F0F0F0",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >

                                                        {department.code}

                                                    </td>

                                                    <td
                                                        style={{
                                                            verticalAlign: "top",
                                                            paddingTop: "14px",
                                                            paddingBottom: "14px",
                                                            borderBottom: "1px solid #F0F0F0",
                                                        }}
                                                    >

                                                        <div
                                                            style={{
                                                                display: "-webkit-box",
                                                                WebkitLineClamp: 2,
                                                                WebkitBoxOrient: "vertical",
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis",
                                                                lineHeight: 1.4,
                                                            }}
                                                        >

                                                            {department.description || "-"}

                                                        </div>

                                                    </td>

                                                    <td
                                                        style={{
                                                            verticalAlign: "top",
                                                            paddingTop: "14px",
                                                            paddingBottom: "14px",
                                                            borderBottom: "1px solid #F0F0F0",
                                                        }}
                                                    >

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

                                                    <td
                                                        style={{
                                                            verticalAlign: "top",
                                                            paddingTop: "14px",
                                                            paddingBottom: "14px",
                                                            borderBottom: "1px solid #F0F0F0",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >

                                                        {formatDate(department.created_at)}

                                                    </td>

                                                    <td
                                                        style={{
                                                            verticalAlign: "top",
                                                            paddingTop: "14px",
                                                            paddingBottom: "14px",
                                                            borderBottom: "1px solid #F0F0F0",
                                                            textAlign: "right",
                                                            paddingRight: "18px",
                                                        }}
                                                    >

                                                        <button
                                                            className="btn btn-sm"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/tenant/departments/${department.id}`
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

                                            );
                                        })

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredDepartments.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredDepartments.length)} of {filteredDepartments.length} departments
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

            <CreateDepartmentModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={() => {

                    setShowCreateModal(false);

                    loadDepartments();

                }}

            />

        </TenantAdminLayout>

    );

};

export default DepartmentList;
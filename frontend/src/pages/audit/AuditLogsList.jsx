import { useEffect, useMemo, useState } from "react";

import ProcurementStaffLayout from '../../layouts/ProcurementStaffLayout';
import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import DepartmentLayout from "../../layouts/DepartmentLayout";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import BACLayout from "../../layouts/BACLayout";

import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { useAuth } from '../../contexts/AuthContext';

import {
    getAuditLogs,
    getAuditLogSummary,
    getAuditLogFilters,
} from '../../services/auditLogService';

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';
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
        backgroundColor: "#FFFFFF",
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

    statValue: {
        fontSize: "28px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },

    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },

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
        flex: "1 1 280px",
        maxWidth: "360px",
    },

    searchInput: {
        width: "100%",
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

    searchIcon: {
        position: "absolute",
        left: "14px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9A9A9A",
        pointerEvents: "none",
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

    tableHeader: {
        backgroundColor: CRIMSON,
    },

    moduleBadge: {
        backgroundColor: "#F9E6E6",
        color: CRIMSON,
        fontWeight: 700,
        fontSize: "0.72rem",
        letterSpacing: "0.02em",
    },

    actionBadge: {
        backgroundColor: "#F3F4F6",
        color: "#374151",
        fontWeight: 600,
        fontSize: "0.72rem",
    },

};

const IconActivity = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M3 12h4l2-8 4 16 2-8h6"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const IconClock = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle
            cx="12"
            cy="12"
            r="9"
            stroke={CRIMSON}
            strokeWidth="1.7"
        />

        <path
            d="M12 7v5l3.5 2"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
        />
    </svg>
);

const IconAI = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinejoin="round"
        />

        <path
            d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16z"
            stroke={CRIMSON}
            strokeWidth="1.4"
            strokeLinejoin="round"
        />
    </svg>
);

const IconDocument = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M7 3h7l4 4v14a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinejoin="round"
        />

        <path
            d="M14 3v4h4"
            stroke={CRIMSON}
            strokeWidth="1.7"
        />

        <path
            d="M9 12h6M9 16h6"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
        />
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
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const formatModule = (module) => {
    if (!module) return "-";

    return module
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatAction = (action) => {
    if (!action) return "-";

    return action.replaceAll("_", " ");
};

const formatDateTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const AuditLogs = () => {

    const { user } = useAuth();

    const [logs, setLogs] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [summary, setSummary] = useState({
        total_activities: 0,
        today_activities: 0,
        ai_activities: 0,
        procurement_actions: 0,
    });

    const [filterOptions, setFilterOptions] = useState({
        modules: [],
        actions: [],
        roles: [],
    });

    const [loading, setLoading] = useState(true);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [moduleFilter, setModuleFilter] = useState("ALL");
    const [actionFilter, setActionFilter] = useState("ALL");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [selectedLog, setSelectedLog] = useState(null);

    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;

    // FETCH AUDIT LOGS
    const fetchAuditLogs = async () => {

        try {

            setLoading(true);
            setError("");

            const params = {
                page: currentPage,
                page_size: pageSize,
            };

            if (debouncedSearch) {
                params.search = debouncedSearch;
            }

            if (moduleFilter !== "ALL") {
                params.module = moduleFilter;
            }

            if (actionFilter !== "ALL") {
                params.action = actionFilter;
            }

            if (roleFilter !== "ALL") {
                params.role = roleFilter;
            }

            if (dateFrom) {
                params.date_from = dateFrom;
            }

            if (dateTo) {
                params.date_to = dateTo;
            }

            const response = await getAuditLogs(params);

            const data = response.data;

            setLogs(data?.data || []);
            setTotalCount(data?.count || 0);
            setTotalPages(data?.total_pages || 0);

        } catch (error) {

            console.error(
                "Failed to load audit logs:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to load audit logs."
            );

            setLogs([]);
            setTotalCount(0);
            setTotalPages(0);

        } finally {

            setLoading(false);

        }
    };
    // FETCH SUMMARY
    const fetchSummary = async () => {

        try {

            setSummaryLoading(true);

            const response = await getAuditLogSummary();

            setSummary(
                response.data?.data || {
                    total_activities: 0,
                    today_activities: 0,
                    ai_activities: 0,
                    procurement_actions: 0,
                }
            );

        } catch (error) {

            console.error("Failed to load audit summary:", error);

        } finally {

            setSummaryLoading(false);

        }

    };

    // FETCH FILTER OPTIONS
    const fetchFilterOptions = async () => {

        try {

            const response = await getAuditLogFilters();

            setFilterOptions(
                response.data?.data || {
                    modules: [],
                    actions: [],
                    roles: [],
                }
            );

        } catch (error) {

            console.error(
                "Failed to load audit filter options:",
                error
            );

        }

    };

    useEffect(() => {
        fetchAuditLogs();
        fetchSummary();
        fetchFilterOptions();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [
        debouncedSearch,
        moduleFilter,
        actionFilter,
        roleFilter,
        dateFrom,
        dateTo,
    ]);

    useEffect(() => {
        fetchAuditLogs();
    }, [
        currentPage,
        debouncedSearch,
        moduleFilter,
        actionFilter,
        roleFilter,
        dateFrom,
        dateTo,
    ]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(
                search.trim()
            );
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    const firstResult =
        totalCount === 0
            ? 0
            : (currentPage - 1) * pageSize + 1;

    const lastResult = Math.min(
        currentPage * pageSize,
        totalCount
    );

    const getActionStyle = (action) => {

        const normalized = action?.toUpperCase();

        if (
            normalized?.includes("APPROVED") ||
            normalized === "ACCEPTED" ||
            normalized === "AWARDED" ||
            normalized === "COMPLETED"
        ) {
            return {
                backgroundColor: "#EAF7EF",
                color: "#187A42",
            };
        }

        if (
            normalized?.includes("REJECTED") ||
            normalized === "NOT_AWARDED"
        ) {
            return {
                backgroundColor: "#FDECEC",
                color: "#B42318",
            };
        }

        if (
            normalized?.includes("SUBMITTED") ||
            normalized === "PUBLISHED"
        ) {
            return {
                backgroundColor: "#FFF4E5",
                color: "#9A5B00",
            };
        }

        return styles.actionBadge;
    };

    const content = (
        <>
            <PageHeader
                title="Audit Logs"
                subtitle="Track important activities and changes across the procurement system."
            />


            {/* KPIs */}
            <div
                style={styles.cardGrid}
                className="audit-summary-grid"
            >

                <div style={styles.statCard}>

                    <div style={styles.statHeader}>
                        <IconActivity />

                        <p style={styles.statLabel}>
                            TOTAL ACTIVITIES
                        </p>
                    </div>

                    <p style={styles.statValue}>
                        {summaryLoading
                            ? "—"
                            : summary.total_activities}
                    </p>

                    <p style={styles.statSubtext}>
                        Recorded system activities
                    </p>

                </div>


                <div style={styles.statCard}>

                    <div style={styles.statHeader}>
                        <IconClock />

                        <p style={styles.statLabel}>
                            TODAY'S ACTIVITIES
                        </p>
                    </div>

                    <p style={styles.statValue}>
                        {summaryLoading
                            ? "—"
                            : summary.today_activities}
                    </p>

                    <p style={styles.statSubtext}>
                        Activities recorded today
                    </p>

                </div>


                <div style={styles.statCard}>

                    <div style={styles.statHeader}>
                        <IconAI />

                        <p style={styles.statLabel}>
                            AI ACTIVITIES
                        </p>
                    </div>

                    <p style={styles.statValue}>
                        {summaryLoading
                            ? "—"
                            : summary.ai_activities}
                    </p>

                    <p style={styles.statSubtext}>
                        AI and compliance activity
                    </p>

                </div>


                <div style={styles.statCard}>

                    <div style={styles.statHeader}>
                        <IconDocument />

                        <p style={styles.statLabel}>
                            PROCUREMENT ACTIONS
                        </p>
                    </div>

                    <p style={styles.statValue}>
                        {summaryLoading
                            ? "—"
                            : summary.procurement_actions}
                    </p>

                    <p style={styles.statSubtext}>
                        Procurement-related activity
                    </p>

                </div>

            </div>

            {/* Search / Filters */}
            <div style={styles.searchBar}>

                <div style={styles.searchInputWrap}>

                    <span style={styles.searchIcon}>
                        <IconSearch />
                    </span>

                    <input
                        type="text"
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search user, action, description, or record ID..."
                        style={styles.searchInput}
                    />

                </div>

                <select
                    value={moduleFilter}
                    onChange={(e) =>
                        setModuleFilter(e.target.value)
                    }
                    style={styles.select}
                >

                    <option value="ALL">
                        All Modules
                    </option>

                    {filterOptions.modules.map((module) => (
                        <option
                            key={module}
                            value={module}
                        >
                            {formatModule(module)}
                        </option>
                    ))}

                </select>

                <select
                    value={actionFilter}
                    onChange={(e) =>
                        setActionFilter(e.target.value)
                    }
                    style={styles.select}
                >

                    <option value="ALL">
                        All Actions
                    </option>

                    {filterOptions.actions.map((action) => (

                        <option
                            key={action}
                            value={action}
                        >
                            {formatAction(action)}
                        </option>

                    ))}

                </select>

                <select
                    value={roleFilter}
                    onChange={(e) =>
                        setRoleFilter(e.target.value)
                    }
                    style={styles.select}
                >

                    <option value="ALL">
                        All Roles
                    </option>

                    {filterOptions.roles.map((role) => (

                        <option
                            key={role}
                            value={role}
                        >
                            {formatModule(role)}
                        </option>

                    ))}

                </select>

                <div className="d-flex align-items-center gap-2">
                    <div>
                        <label className="small text-muted d-block mb-1">
                            From
                        </label>

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) =>
                                setDateFrom(e.target.value)
                            }
                            style={styles.select}
                        />
                    </div>


                    <div>
                        <label className="small text-muted d-block mb-1">
                            To
                        </label>

                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) =>
                                setDateTo(e.target.value)
                            }
                            style={styles.select}
                        />
                    </div>



                </div>

                <button
                    type="button"
                    className="btn btn-sm"
                    style={{
                        height: "40px",
                        borderRadius: "10px",
                        border: "1px solid #E0DCDC",
                        backgroundColor: "#FFFFFF",
                        color: "#555",
                        fontWeight: 600,
                    }}
                    onClick={() => {
                        setSearch("");
                        setDebouncedSearch("");
                        setModuleFilter("ALL");
                        setActionFilter("ALL");
                        setRoleFilter("ALL");
                        setDateFrom("");
                        setDateTo("");
                        setCurrentPage(1);
                    }}
                >
                    Clear Filters
                </button>


            </div>

            {error && (
                <div
                    className="alert alert-danger d-flex justify-content-between align-items-center"
                    role="alert"
                >
                    <span>
                        {error}
                    </span>

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => {
                            fetchAuditLogs();
                            fetchSummary();
                            fetchFilterOptions();
                        }}
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="border rounded">
                <div
                    className="d-flex align-items-center justify-content-between px-3 py-3"
                    style={{
                        backgroundColor: "#FFFFFF",
                        borderRadius: "0.375rem 0.375rem 0 0",
                    }}
                >
                    <div>

                        <span
                            className="fw-bold"
                            style={{ color: CRIMSON }}
                        >
                            System Activity
                        </span>

                        {!loading && (
                            <span className="text-muted small ms-2">
                                {totalCount} records
                            </span>
                        )}

                    </div>

                </div>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr style={styles.tableHeader}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3">
                                    Date & Time
                                </th>

                                <th className="text-uppercase small fw-semibold py-3">
                                    User
                                </th>

                                <th className="text-uppercase small fw-semibold py-3">
                                    Role
                                </th>

                                <th className="text-uppercase small fw-semibold py-3">
                                    Module
                                </th>

                                <th className="text-uppercase small fw-semibold py-3">
                                    Action
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 pe-3">
                                    Description
                                </th>

                            </tr>

                        </thead>

                        <tbody>
                            {loading ? (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="text-center py-5"
                                    >

                                        <div
                                            className="spinner-border"
                                            style={{ color: CRIMSON }}
                                        />

                                        <p className="text-muted small mt-3 mb-0">
                                            Loading audit logs...
                                        </p>

                                    </td>

                                </tr>

                            ) : logs.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="6"
                                        className="text-center py-5"
                                    >

                                        <div
                                            className="fw-semibold mb-1"
                                            style={{ color: INK }}
                                        >
                                            No audit activity found
                                        </div>

                                        <div className="text-muted small mb-3">
                                            No records match the current search and filters.
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-sm"
                                            style={{
                                                backgroundColor: CRIMSON,
                                                color: "#FFFFFF",
                                                border: "none",
                                                borderRadius: "8px",
                                                padding: "7px 14px",
                                            }}
                                            onClick={() => {
                                                setSearch("");
                                                setDebouncedSearch("");
                                                setModuleFilter("ALL");
                                                setActionFilter("ALL");
                                                setRoleFilter("ALL");
                                                setDateFrom("");
                                                setDateTo("");
                                                setCurrentPage(1);
                                            }}
                                        >
                                            Clear Filters
                                        </button>

                                    </td>

                                </tr>

                            ) : (

                                logs.map((log) => (

                                    <tr
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        style={{
                                            cursor: "pointer",
                                        }}
                                        title="View audit log details"
                                    >

                                        <td className="ps-3">

                                            <div
                                                className="fw-semibold"
                                                style={{
                                                    color: INK,
                                                    fontSize: "0.85rem",
                                                }}
                                            >
                                                {formatDateTime(
                                                    log.created_at
                                                )}
                                            </div>

                                        </td>


                                        <td>

                                            <div
                                                className="fw-semibold"
                                                style={{
                                                    color: INK,
                                                    fontSize: "0.85rem",
                                                }}
                                            >
                                                {log.user || "System"}
                                            </div>

                                        </td>


                                        <td>

                                            {log.role ? (

                                                <span
                                                    className="text-muted"
                                                    style={{
                                                        fontSize: "0.78rem",
                                                    }}
                                                >
                                                    {formatModule(log.role)}
                                                </span>

                                            ) : (
                                                "-"
                                            )}

                                        </td>


                                        <td>

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={styles.moduleBadge}
                                            >
                                                {formatModule(log.module)}
                                            </span>

                                        </td>


                                        <td>

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    ...styles.actionBadge,
                                                    ...getActionStyle(log.action),
                                                }}
                                            >
                                                {formatAction(log.action)}
                                            </span>

                                        </td>


                                        <td className="pe-3">

                                            <div
                                                style={{
                                                    fontSize: "0.83rem",
                                                    color: "#555",
                                                    maxWidth: "420px",
                                                }}
                                            >
                                                {log.description || "—"}
                                            </div>

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* PAGINATION */}
            <div className="d-flex justify-content-between align-items-center mt-3">

                <span className="small text-muted">

                    {totalCount === 0
                        ? "No activities"
                        : `Showing ${firstResult}-${lastResult} of ${totalCount} activities`
                    }

                </span>

                <nav>

                    <ul className="pagination pagination-sm mb-0">

                        <li
                            className={`page-item ${currentPage <= 1
                                ? "disabled"
                                : ""
                                }`}
                        >

                            <button
                                className="page-link"
                                disabled={currentPage <= 1}
                                onClick={() =>
                                    setCurrentPage(
                                        (prev) => Math.max(prev - 1, 1)
                                    )
                                }
                            >
                                ‹
                            </button>

                        </li>


                        <li className="page-item active">

                            <button
                                className="page-link"
                                style={{
                                    backgroundColor: CRIMSON,
                                    borderColor: CRIMSON,
                                }}
                            >
                                {currentPage}
                            </button>

                        </li>


                        <li
                            className={`page-item ${currentPage >= totalPages
                                ? "disabled"
                                : ""
                                }`}
                        >

                            <button
                                className="page-link"
                                disabled={currentPage >= totalPages}
                                onClick={() =>
                                    setCurrentPage(
                                        (prev) =>
                                            Math.min(
                                                prev + 1,
                                                totalPages
                                            )
                                    )
                                }
                            >
                                ›
                            </button>

                        </li>

                    </ul>

                </nav>

            </div>

            {/* Modal */}
            {selectedLog && (

                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor: "rgba(0, 0, 0, 0.45)",
                    }}
                    onClick={() => setSelectedLog(null)}
                >

                    <div
                        className="modal-dialog modal-dialog-centered modal-lg"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="modal-content border-0 shadow">

                            <div className="modal-header">

                                <div>

                                    <h5
                                        className="modal-title fw-bold mb-1"
                                        style={{ color: CRIMSON }}
                                    >
                                        Audit Log Details
                                    </h5>

                                    <small className="text-muted">
                                        System activity record
                                    </small>

                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() =>
                                        setSelectedLog(null)
                                    }
                                />

                            </div>


                            <div className="modal-body">

                                <div className="row g-4">

                                    <div className="col-md-6">

                                        <label className="small text-muted fw-semibold">
                                            USER
                                        </label>

                                        <div className="mt-1">
                                            {selectedLog.user || "System"}
                                        </div>

                                    </div>


                                    <div className="col-md-6">

                                        <label className="small text-muted fw-semibold">
                                            ROLE
                                        </label>

                                        <div className="mt-1">
                                            {formatModule(
                                                selectedLog.role
                                            )}
                                        </div>

                                    </div>


                                    <div className="col-md-6">

                                        <label className="small text-muted fw-semibold">
                                            MODULE
                                        </label>

                                        <div className="mt-1">

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={styles.moduleBadge}
                                            >
                                                {formatModule(
                                                    selectedLog.module
                                                )}
                                            </span>

                                        </div>

                                    </div>


                                    <div className="col-md-6">

                                        <label className="small text-muted fw-semibold">
                                            ACTION
                                        </label>

                                        <div className="mt-1">

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    ...styles.actionBadge,
                                                    ...getActionStyle(selectedLog.action),
                                                }}
                                            >
                                                {formatAction(
                                                    selectedLog.action
                                                )}
                                            </span>

                                        </div>

                                    </div>


                                    <div className="col-12">

                                        <label className="small text-muted fw-semibold">
                                            DATE & TIME
                                        </label>

                                        <div className="mt-1">
                                            {formatDateTime(
                                                selectedLog.created_at
                                            )}
                                        </div>

                                    </div>


                                    <div className="col-12">

                                        <label className="small text-muted fw-semibold">
                                            RECORD ID
                                        </label>

                                        <div
                                            className="mt-1 p-2 rounded"
                                            style={{
                                                backgroundColor: "#F7F7F7",
                                                fontFamily:
                                                    "monospace",
                                                fontSize: "0.8rem",
                                                wordBreak:
                                                    "break-all",
                                            }}
                                        >
                                            {selectedLog.record_id || "—"}
                                        </div>

                                    </div>


                                    <div className="col-12">

                                        <label className="small text-muted fw-semibold">
                                            DESCRIPTION
                                        </label>

                                        <div
                                            className="mt-1 p-3 rounded"
                                            style={{
                                                backgroundColor: "#FAFAFA",
                                                border:
                                                    "1px solid #EEEEEE",
                                                lineHeight: 1.6,
                                            }}
                                        >
                                            {selectedLog.description ||
                                                "No description provided."}
                                        </div>

                                    </div>

                                </div>

                            </div>


                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() =>
                                        setSelectedLog(null)
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </>
    );

    const renderWithLayout = (content) => {
        switch (user?.role) {

            case "TENANT_ADMIN":
                return (
                    <TenantAdminLayout>
                        {content}
                    </TenantAdminLayout>
                );

            case "PROCUREMENT_HEAD":
                return (
                    <ProcurementHeadLayout>
                        {content}
                    </ProcurementHeadLayout>
                );

            case "PROCUREMENT_STAFF":
                return (
                    <ProcurementStaffLayout>
                        {content}
                    </ProcurementStaffLayout>
                );

            case "DEPARTMENT_HEAD":
                return (
                    <DepartmentLayout>
                        {content}
                    </DepartmentLayout>
                );

            case "BAC_MEMBER":
                return (
                    <BACLayout>
                        {content}
                    </BACLayout>
                );

            default:
                return (
                    <div className="p-5">
                        Unknown role: {user?.role || "NO ROLE"}
                    </div>
                );
        }
    };

    return renderWithLayout(content);
};

export default AuditLogs;
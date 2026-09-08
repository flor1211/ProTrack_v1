import { useEffect, useState } from "react";

import {
    Search,
    Funnel,
    Eye,
    ChevronLeft,
    ChevronRight,
    Activity,
} from "react-bootstrap-icons";

import {
    getAuditLogs,
    getAuditLogSummary,
    getAuditLogFilters,
} from "../../services/auditLogService";

import SuperAdminLayout from "../../layouts/SuperAdminLayout";

import AuditLogDetailsModal from "../../components/auditlogs/auditDetailsModal";

const AuditLogs = () => {

    const [logs, setLogs] = useState([]);

    const [summary, setSummary] = useState({
        total_activities: 0,
        today_activities: 0,
        ai_activities: 0,
        procurement_actions: 0,
    });

    const [filters, setFilters] = useState({
        search: "",
        tenant: "",
        module: "",
        action: "",
        role: "",
        date_from: "",
        date_to: "",
    });

    const [filterOptions, setFilterOptions] = useState({
        modules: [],
        actions: [],
        roles: [],
    });

    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        count: 0,
        next: null,
        previous: null,
    });

    const [selectedLog, setSelectedLog] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    const loadSummary = async () => {

        try {
            const response = await getAuditLogSummary();
            const data = response.data || response;
            if (data.success) {
                setSummary(data.data);
            }
        } catch (error) {
            console.error("Failed to load audit summary:", error);
        }
    };

    const loadFilterOptions = async () => {
        try {
            const response = await getAuditLogFilters();
            const data = response.data || response;
            if (data.success) {
                setFilterOptions(
                    data.data
                );
            }
        } catch (error) {
            console.error("Failed to load audit filters:", error);

        }
    };

    const loadLogs = async () => {
        try {
            setLoading(true);
            const response =
                await getAuditLogs({
                    ...filters,
                    page,
                });

            const data = response.data || response;

            if (data.success) {
                setLogs(data.data || []);
                setPagination({
                    count: data.pagination?.count || 0,
                    next: data.pagination?.next || null,
                    previous: data.pagination?.previous || null,
                });

            }

        } catch (error) {
            console.error("Failed to load audit logs:", error);
            setLogs([]);
        } finally {
            setLoading(false);
        }
    };

    const handleViewLog = (log) => {
        setSelectedLog(log);
        setShowDetailsModal(true);
    };

    useEffect(() => {
        loadSummary();
        loadFilterOptions();
    }, []);

    useEffect(() => {
        loadLogs();
    }, [filters, page]);

    const handleFilterChange = (e) => {
        const {
            name,
            value,
        } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));

        setPage(1);
    };


    const clearFilters = () => {
        setFilters({
            search: "",
            module: "",
            action: "",
            role: "",
            date_from: "",
            date_to: "",
        });
        setPage(1);
    };


    return (
        <SuperAdminLayout>
            <div style={styles.page}>


                <div style={styles.header}>

                    <div>

                        <h1 style={styles.title}>
                            Audit Logs
                        </h1>

                        <p style={styles.subtitle}>
                            Monitor system activities
                            and user actions
                        </p>

                    </div>

                </div>

                <div style={styles.summaryGrid}>

                    <SummaryCard
                        title="Total Activities"
                        value={
                            summary.total_activities
                        }
                    />

                    <SummaryCard
                        title="Today's Activities"
                        value={
                            summary.today_activities
                        }
                    />

                    <SummaryCard
                        title="AI Activities"
                        value={
                            summary.ai_activities
                        }
                    />

                    <SummaryCard
                        title="Procurement Actions"
                        value={
                            summary.procurement_actions
                        }
                    />

                </div>


                <div style={styles.filterCard}>

                    <div style={styles.filterHeader}>

                        <div style={styles.filterTitle}>

                            <Funnel size={14} />

                            Filters

                        </div>

                        <button
                            type="button"
                            onClick={clearFilters}
                            style={styles.clearButton}
                        >
                            Clear Filters
                        </button>

                    </div>


                    <div style={styles.filterGrid}>

                        {/* Search */}

                        <div
                            style={{
                                ...styles.field,
                                gridColumn:
                                    "span 2",
                            }}
                        >

                            <label style={styles.label}>
                                Search
                            </label>

                            <div
                                style={
                                    styles.inputWrapper
                                }
                            >

                                <Search
                                    size={14}
                                    color="#9CA3AF"
                                />

                                <input
                                    type="text"
                                    name="search"
                                    value={
                                        filters.search
                                    }
                                    onChange={
                                        handleFilterChange
                                    }
                                    placeholder="Search audit logs..."
                                    style={
                                        styles.input
                                    }
                                />

                            </div>

                        </div>

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Tenant
                            </label>

                            <select
                                name="tenant"
                                value={filters.tenant}
                                onChange={handleFilterChange}
                                style={styles.select}
                            >
                                <option value="">
                                    All Tenants
                                </option>

                                {filterOptions.tenants?.map((tenant) => (
                                    <option
                                        key={tenant.id}
                                        value={tenant.id}
                                    >
                                        {tenant.organization_name}
                                    </option>
                                ))}
                            </select>

                        </div>


                        {/* Module */}

                        <FilterSelect
                            label="Module"
                            name="module"
                            value={
                                filters.module
                            }
                            options={
                                filterOptions.modules
                            }
                            onChange={
                                handleFilterChange
                            }
                        />


                        {/* Action */}

                        <FilterSelect
                            label="Action"
                            name="action"
                            value={
                                filters.action
                            }
                            options={
                                filterOptions.actions
                            }
                            onChange={
                                handleFilterChange
                            }
                        />


                        {/* Role */}

                        <FilterSelect
                            label="Role"
                            name="role"
                            value={
                                filters.role
                            }
                            options={
                                filterOptions.roles
                            }
                            onChange={
                                handleFilterChange
                            }
                        />


                        {/* Date From */}

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Date From
                            </label>

                            <input
                                type="date"
                                name="date_from"
                                value={
                                    filters.date_from
                                }
                                onChange={
                                    handleFilterChange
                                }
                                style={
                                    styles.dateInput
                                }
                            />

                        </div>


                        {/* Date To */}

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Date To
                            </label>

                            <input
                                type="date"
                                name="date_to"
                                value={
                                    filters.date_to
                                }
                                onChange={
                                    handleFilterChange
                                }
                                style={
                                    styles.dateInput
                                }
                            />

                        </div>

                    </div>

                </div>


                <div style={styles.tableCard}>

                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>
                                        Date & Time
                                    </th>

                                    <th style={styles.th}>
                                        Tenant
                                    </th>

                                    <th style={styles.th}>
                                        User
                                    </th>

                                    <th style={styles.th}>
                                        Role
                                    </th>

                                    <th style={styles.th}>
                                        Module
                                    </th>

                                    <th style={styles.th}>
                                        Action
                                    </th>

                                    <th
                                        style={{
                                            ...styles.th,
                                            textAlign: "center",
                                            width: "70px",
                                        }}
                                    >
                                        View
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            style={styles.empty}
                                        >
                                            Loading audit logs...
                                        </td>
                                    </tr>

                                ) : logs.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            style={styles.empty}
                                        >
                                            <Activity
                                                size={22}
                                                color="#9CA3AF"
                                            />

                                            <div>
                                                No audit logs found.
                                            </div>
                                        </td>
                                    </tr>

                                ) : (

                                    logs.map((log) => (

                                        <tr
                                            key={log.id}
                                            style={styles.tr}
                                        >

                                            {/* Date */}

                                            <td style={styles.td}>
                                                {formatDate(
                                                    log.created_at
                                                )}
                                            </td>


                                            {/* Tenant */}

                                            <td style={styles.td}>

                                                <div
                                                    style={
                                                        styles.tenantName
                                                    }
                                                >
                                                    {log.tenant ||
                                                        "System"}
                                                </div>

                                            </td>


                                            {/* User */}

                                            <td style={styles.td}>

                                                <div
                                                    style={
                                                        styles.userName
                                                    }
                                                >
                                                    {log.user ||
                                                        "System"}
                                                </div>

                                            </td>


                                            {/* Role */}

                                            <td style={styles.td}>

                                                <span
                                                    style={
                                                        styles.roleBadge
                                                    }
                                                >
                                                    {formatRole(
                                                        log.role
                                                    )}
                                                </span>

                                            </td>


                                            {/* Module */}

                                            <td style={styles.td}>
                                                {log.module || "—"}
                                            </td>


                                            {/* Action */}

                                            <td style={styles.td}>

                                                <span
                                                    style={
                                                        styles.actionBadge
                                                    }
                                                >
                                                    {log.action || "—"}
                                                </span>

                                            </td>


                                            {/* Description */}

                                            <td
                                                style={{
                                                    ...styles.td,
                                                    maxWidth: "300px",
                                                }}
                                            >
                                                <div
                                                    style={
                                                        styles.description
                                                    }
                                                >
                                                    {log.description ||
                                                        "—"}
                                                </div>
                                            </td>

                                            <td
                                                style={{
                                                    ...styles.td,
                                                    textAlign: "center",
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    style={styles.viewButton}
                                                    title="View Details"
                                                    onClick={() => {
                                                        setSelectedLog(log);
                                                        setShowDetailsModal(true);
                                                    }}
                                                >
                                                    <Eye size={14} />
                                                </button>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>
                    </div>


                    <div
                        style={
                            styles.pagination
                        }
                    >

                        <div
                            style={
                                styles.paginationInfo
                            }
                        >
                            Showing{" "}
                            {logs.length} of{" "}
                            {pagination.count}
                        </div>


                        <div
                            style={
                                styles.paginationButtons
                            }
                        >

                            <button
                                type="button"
                                disabled={
                                    !pagination.previous
                                }
                                onClick={() =>
                                    setPage(
                                        (prev) =>
                                            Math.max(
                                                prev - 1,
                                                1
                                            )
                                    )
                                }
                                style={
                                    styles.pageButton
                                }
                            >
                                <ChevronLeft
                                    size={14}
                                />
                            </button>


                            <span
                                style={
                                    styles.pageNumber
                                }
                            >
                                {page}
                            </span>


                            <button
                                type="button"
                                disabled={
                                    !pagination.next
                                }
                                onClick={() =>
                                    setPage(
                                        (prev) =>
                                            prev + 1
                                    )
                                }
                                style={
                                    styles.pageButton
                                }
                            >
                                <ChevronRight
                                    size={14}
                                />
                            </button>

                        </div>

                    </div>

                </div>

            </div>

            {showDetailsModal && (
                <AuditLogDetailsModal
                    log={selectedLog}
                    onClose={() => {
                        setShowDetailsModal(false);
                        setSelectedLog(null);
                    }}
                />
            )}
        </SuperAdminLayout>


    );
};

const SummaryCard = ({
    title,
    value,
}) => {

    return (

        <div style={styles.summaryCard}>

            <div style={styles.summaryIcon}>
                <Activity size={17} />
            </div>

            <div>

                <div style={styles.summaryLabel}>
                    {title}
                </div>

                <div style={styles.summaryValue}>
                    {value ?? 0}
                </div>

            </div>

        </div>
    );
};

const FilterSelect = ({
    label,
    name,
    value,
    options,
    onChange,
}) => {

    return (

        <div style={styles.field}>

            <label style={styles.label}>
                {label}
            </label>

            <select
                name={name}
                value={value}
                onChange={onChange}
                style={styles.select}
            >

                <option value="">
                    All {label}s
                </option>

                {options.map((option) => (

                    <option
                        key={
                            typeof option === "object"
                                ? option.value
                                : option
                        }
                        value={
                            typeof option === "object"
                                ? option.value
                                : option
                        }
                    >
                        {
                            typeof option === "object"
                                ? option.label
                                : option
                        }
                    </option>

                ))}

            </select>

        </div>
    );
};

const formatDate = (date) => {

    if (!date) return "—";

    return new Date(date).toLocaleString(
        "en-PH",
        {
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }
    );
};


const formatRole = (role) => {

    if (!role) return "—";

    return role
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) =>
            char.toUpperCase()
        );
};


const styles = {

    page: {
        width: "100%",
        maxWidth: "1500px",
        margin: "0 auto",
        fontFamily:
            "'Inter', 'Segoe UI', sans-serif",
    },

    pageHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
    },

    title: {
        margin: 0,
        fontSize: "22px",
        fontWeight: 800,
        color: "#111827",
    },

    subtitle: {
        margin: "5px 0 0",
        fontSize: "12px",
        color: "#6B7280",
    },

    summaryGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(4, 1fr)",
        gap: "14px",
        marginBottom: "18px",
    },

    summaryCard: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        padding: "17px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },

    summaryIcon: {
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        background: "#F3F4F6",
        color: "#374151",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },

    summaryLabel: {
        fontSize: "10px",
        color: "#6B7280",
        marginBottom: "3px",
    },

    summaryValue: {
        fontSize: "19px",
        fontWeight: 800,
        color: "#111827",
    },

    filterCard: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        padding: "18px",
        marginBottom: "18px",
    },

    filterHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "15px",
    },

    filterTitle: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "12px",
        fontWeight: 700,
        color: "#111827",
    },

    clearButton: {
        border: "none",
        background: "transparent",
        color: "#6B7280",
        fontSize: "10px",
        cursor: "pointer",
    },

    filterGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(4, 1fr)",
        gap: "13px",
    },

    field: {
        minWidth: 0,
    },

    label: {
        display: "block",
        marginBottom: "6px",
        fontSize: "10px",
        fontWeight: 600,
        color: "#374151",
    },

    inputWrapper: {
        height: "34px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        padding: "0 10px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
    },

    input: {
        width: "100%",
        border: "none",
        outline: "none",
        fontSize: "11px",
        color: "#111827",
        background: "transparent",
    },

    select: {
        width: "100%",
        height: "34px",
        padding: "0 9px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "11px",
        outline: "none",
    },

    dateInput: {
        width: "100%",
        height: "34px",
        padding: "0 9px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "11px",
        outline: "none",
        boxSizing: "border-box",
    },

    tableCard: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        overflow: "hidden",
    },

    tableHeader: {
        padding: "17px 18px",
        borderBottom: "1px solid #E5E7EB",
    },

    tableTitle: {
        fontSize: "13px",
        fontWeight: 800,
        color: "#111827",
    },

    tableSubtitle: {
        marginTop: "3px",
        fontSize: "10px",
        color: "#9CA3AF",
    },

    tableContainer: {
        width: "100%",
        overflowX: "auto",
    },

    table: {
        width: "100%",
        borderCollapse: "collapse",
        minWidth: "1050px",
    },

    th: {
        padding: "11px 14px",
        textAlign: "left",
        fontSize: "13px",
        fontWeight: 700,
        color: "#6B7280",
        background: "#F9FAFB",
        borderBottom: "1px solid #E5E7EB",
        whiteSpace: "nowrap",
    },

    td: {
        padding: "12px 14px",
        fontSize: "10px",
        color: "#374151",
        borderBottom: "1px solid #F1F5F9",
        whiteSpace: "nowrap",
    },

    tr: {
        transition: "background 0.15s",
    },

    tenantName: {
        fontWeight: 600,
        color: "#111827",
        maxWidth: "180px",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },

    userName: {
        fontWeight: 600,
        color: "#111827",
    },

    roleBadge: {
        display: "inline-flex",
        padding: "4px 7px",
        borderRadius: "5px",
        background: "#F3F4F6",
        color: "#4B5563",
        fontSize: "9px",
        fontWeight: 600,
    },

    actionBadge: {
        display: "inline-flex",
        padding: "4px 7px",
        borderRadius: "5px",
        background: "#EFF6FF",
        color: "#2563EB",
        fontSize: "9px",
        fontWeight: 700,
    },

    description: {
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },

    viewButton: {
        width: "29px",
        height: "29px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    empty: {
        height: "180px",
        textAlign: "center",
        color: "#9CA3AF",
        fontSize: "11px",
        verticalAlign: "middle",
    },

    pagination: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "13px 18px",
        borderTop: "1px solid #E5E7EB",
    },

    paginationInfo: {
        fontSize: "10px",
        color: "#6B7280",
    },

    paginationButtons: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
    },

    pageButton: {
        width: "29px",
        height: "29px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    pageNumber: {
        minWidth: "29px",
        height: "29px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "10px",
        fontWeight: 600,
        color: "#374151",
    },

};


export default AuditLogs;
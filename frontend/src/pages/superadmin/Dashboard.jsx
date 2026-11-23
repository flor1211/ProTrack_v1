import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Building,
    People,
    CheckCircle,
    XCircle,
    ArrowRight,
    ClockHistory,
    Activity,
} from "react-bootstrap-icons";

import SuperAdmin from "../../layouts/SuperAdminLayout";

import { getDashboard } from "../../services/superadminService";

const Dashboard = () => {

    const navigate = useNavigate()
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [stats, setStats] = useState({
        total_tenants: 0,
        active_tenants: 0,
        inactive_tenants: 0,
        total_users: 0,
    });

    const [tenants, setTenants] = useState([]);
    const [recentActivities, setRecentActivities] = useState([]);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getDashboard();

            setStats(data.stats);
            setTenants(data.tenants || []);
            setRecentActivities(data.recent_activities || []);
        } catch (err) {
            console.error(
                "SuperAdmin dashboard error:",
                err
            );

            setError(
                err.message ||
                "Unable to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    };


    return (

        <SuperAdmin>

            <div style={styles.pageHeader}>

                <div>
                    <h4 style={styles.title}>
                        Platform Dashboard
                    </h4>

                    <p style={styles.subtitle}>
                        ProTrack · Multi-tenant Overview
                    </p>
                </div>

                <button
                    onClick={fetchDashboard}
                    style={styles.refreshButton}
                >
                    Refresh
                </button>

            </div>


            {error && (
                <div
                    style={styles.errorBox}
                >
                    {error}
                </div>
            )}


            <div style={styles.statsGrid}>

                {/* Total Tenants */}
                <StatCard
                    icon={<Building size={21} />}
                    label="Total Tenants"
                    value={
                        loading
                            ? "-"
                            : stats.total_tenants
                    }
                    onClick={() =>
                        navigate("/super/tenants")
                    }
                />

                {/* Total Users */}
                <StatCard
                    icon={<People size={21} />}
                    label="Total Users"
                    value={
                        loading
                            ? "-"
                            : stats.total_users
                    }
                    onClick={() =>
                        navigate("/super/users")
                    }
                />

                {/* Active Tenants */}
                <StatCard
                    icon={<CheckCircle size={21} />}
                    label="Active Tenants"
                    value={
                        loading
                            ? "-"
                            : stats.active_tenants
                    }
                    onClick={() =>
                        navigate(
                            "/super/tenants?status=active"
                        )
                    }
                />

                {/* Inactive Tenants */}
                <StatCard
                    icon={<XCircle size={21} />}
                    label="Inactive Tenants"
                    value={
                        loading
                            ? "-"
                            : stats.inactive_tenants
                    }
                    onClick={() =>
                        navigate(
                            "/super/tenants?status=inactive"
                        )
                    }
                />

            </div>

            <div style={styles.contentGrid}>

                <div style={styles.card}>

                    <div style={styles.cardHeader}>

                        <div>
                            <h5 style={styles.cardTitle}>
                                Tenant Overview
                            </h5>

                            <p style={styles.cardSubtitle}>
                                Institutions using ProTrack
                            </p>
                        </div>

                        <button
                            style={styles.viewButton}
                            onClick={() =>
                            (window.location.href =
                                "/super/tenants")
                            }
                        >
                            View All
                        </button>

                    </div>


                    <div
                        style={{
                            overflowX: "auto",
                        }}
                    >
                        <table style={styles.table}>

                            <thead>
                                <tr>
                                    <th style={styles.th}>
                                        Organization
                                    </th>

                                    <th style={styles.th}>
                                        Subdomain
                                    </th>

                                    <th style={styles.th}>
                                        Users
                                    </th>

                                    <th style={styles.th}>
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            style={
                                                styles.emptyCell
                                            }
                                        >
                                            Loading tenants...
                                        </td>
                                    </tr>
                                ) : tenants.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            style={
                                                styles.emptyCell
                                            }
                                        >
                                            No tenants found.
                                        </td>
                                    </tr>
                                ) : (
                                    tenants
                                        .slice(0, 5)
                                        .map(
                                            (tenant) => (
                                                <tr
                                                    key={
                                                        tenant.id
                                                    }
                                                >

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        <div
                                                            style={
                                                                styles.organization
                                                            }
                                                        >
                                                            {
                                                                tenant.organization_name
                                                            }
                                                        </div>
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        <span
                                                            style={
                                                                styles.subdomain
                                                            }
                                                        >
                                                            {
                                                                tenant.subdomain
                                                            }
                                                        </span>
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        {
                                                            tenant.user_count
                                                        }
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        <StatusBadge
                                                            active={
                                                                tenant.is_active
                                                            }
                                                        />
                                                    </td>

                                                </tr>
                                            )
                                        )
                                )}

                            </tbody>

                        </table>
                    </div>

                </div>

                <div style={styles.card}>

                    <div style={styles.cardHeader}>
                        <div>
                            <h5 style={styles.cardTitle}>
                                Tenant Health
                            </h5>

                            <p style={styles.cardSubtitle}>
                                Current platform status
                            </p>
                        </div>
                    </div>

                    <div style={styles.healthList}>

                        {loading ? (
                            <div style={styles.emptyHealth}>
                                Loading...
                            </div>
                        ) : tenants.length === 0 ? (
                            <div style={styles.emptyHealth}>
                                No tenant data.
                            </div>
                        ) : (
                            tenants
                                .slice(0, 5)
                                .map((tenant) => (
                                    <div
                                        key={tenant.id}
                                        style={
                                            styles.healthItem
                                        }
                                    >

                                        <div
                                            style={
                                                styles.healthName
                                            }
                                        >
                                            <span
                                                style={{
                                                    ...styles.healthDot,
                                                    backgroundColor:
                                                        tenant.is_active
                                                            ? "#22c55e"
                                                            : "#ef4444",
                                                }}
                                            />

                                            {
                                                tenant.organization_name
                                            }
                                        </div>

                                        <span
                                            style={{
                                                ...styles.healthStatus,
                                                color: tenant.is_active
                                                    ? "#16a34a"
                                                    : "#dc2626",
                                            }}
                                        >
                                            {tenant.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </span>

                                    </div>
                                ))
                        )}

                    </div>

                </div>

            </div>



            <div style={styles.card}>

                <div style={styles.cardHeader}>

                    <div>
                        <h5 style={styles.cardTitle}>
                            Recent Activity
                        </h5>
                        <p style={styles.cardSubtitle}>
                            Latest activities across the ProTrack platform
                        </p>
                    </div>


                    <button
                        type="button"
                        style={styles.viewButton}
                        onClick={() =>
                        (window.location.href =
                            "/super/logs")
                        }
                    >
                        View All
                    </button>

                </div>

                {loading ? (

                    <div style={styles.activityLoading}>
                        <div
                            style={
                                styles.emptyCell
                            }
                        >
                            Loading tenants...
                        </div>
                    </div>

                ) : recentActivities.length === 0 ? (

                    <div style={styles.emptyActivity}>

                        <ClockHistory size={24} />

                        <div>
                            <div style={styles.emptyTitle}>
                                No recent activity
                            </div>

                            <div style={styles.emptySubtitle}>
                                There are no audit activities to display.
                            </div>
                        </div>

                    </div>

                ) : (

                    <div style={styles.activityTableWrapper}>

                        <table style={styles.activityTable}>

                            <thead>

                                <tr>

                                    <th style={styles.activityTh}>
                                        Activity
                                    </th>

                                    <th style={styles.activityTh}>
                                        User
                                    </th>

                                    <th style={styles.activityTh}>
                                        Module
                                    </th>

                                    <th style={styles.activityTh}>
                                        Date & Time
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {recentActivities.map(
                                    (log) => (

                                        <tr
                                            key={log.id}
                                            style={
                                                styles.activityRow
                                            }
                                        >

                                            <td
                                                style={
                                                    styles.activityTd
                                                }
                                            >

                                                <div
                                                    style={
                                                        styles.activityAction
                                                    }
                                                >
                                                    {formatActivity(
                                                        log
                                                    )}
                                                </div>

                                                <div
                                                    style={
                                                        styles.activityDescription
                                                    }
                                                >
                                                    {log.description ||
                                                        "System activity"}
                                                </div>

                                            </td>


                                            <td
                                                style={
                                                    styles.activityTd
                                                }
                                            >

                                                <div
                                                    style={
                                                        styles.activityUser
                                                    }
                                                >
                                                    {log.user ||
                                                        "System"}
                                                </div>

                                                <div
                                                    style={
                                                        styles.activityRole
                                                    }
                                                >
                                                    {formatRole(
                                                        log.role
                                                    )}
                                                </div>

                                            </td>


                                            <td
                                                style={
                                                    styles.activityTd
                                                }
                                            >

                                                <span
                                                    style={
                                                        styles.moduleBadge
                                                    }
                                                >
                                                    {log.module ||
                                                        "-"}
                                                </span>

                                            </td>


                                            <td
                                                style={
                                                    styles.activityTd
                                                }
                                            >

                                                <div
                                                    style={
                                                        styles.activityDate
                                                    }
                                                >
                                                    {formatDateTime(
                                                        log.created_at
                                                    )}
                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>


            <div style={styles.summaryCard}>

                <div>
                    <h5 style={styles.cardTitle}>
                        Platform Summary
                    </h5>

                    <p style={styles.cardSubtitle}>
                        Current ProTrack tenant statistics
                    </p>
                </div>

                <div style={styles.summaryGrid}>

                    <SummaryItem
                        label="Active Rate"
                        value={
                            stats.total_tenants > 0
                                ? `${Math.round(
                                    (stats.active_tenants /
                                        stats.total_tenants) *
                                    100
                                )}%`
                                : "0%"
                        }
                    />

                    <SummaryItem
                        label="Tenant Users"
                        value={
                            loading
                                ? "-"
                                : stats.total_users
                        }
                    />

                    <SummaryItem
                        label="Registered Tenants"
                        value={
                            loading
                                ? "-"
                                : stats.total_tenants
                        }
                    />

                </div>

            </div>


        </SuperAdmin >

    );
};

const StatCard = ({
    icon,
    label,
    value,
    onClick,
}) => {

    return (
        <div
            style={{
                ...styles.statCard,
                cursor: onClick
                    ? "pointer"
                    : "default",
            }}
            onClick={onClick}
            onMouseEnter={(e) => {

                if (!onClick) return;

                e.currentTarget.style.transform =
                    "translateY(-2px)";

                e.currentTarget.style.boxShadow =
                    "0 6px 16px rgba(15, 23, 42, 0.08)";
            }}
            onMouseLeave={(e) => {

                if (!onClick) return;

                e.currentTarget.style.transform =
                    "translateY(0)";

                e.currentTarget.style.boxShadow =
                    "none";
            }}
        >

            <div style={styles.statIcon}>
                {icon}
            </div>

            <div style={styles.statContent}>

                <div style={styles.statLabel}>
                    {label}
                </div>

                <div style={styles.statValue}>
                    {value}
                </div>

            </div>

        </div>
    );
};

const StatusBadge = ({ active }) => {
    return (
        <span
            style={{
                ...styles.statusBadge,
                backgroundColor: active
                    ? "#dcfce7"
                    : "#fee2e2",
                color: active
                    ? "#15803d"
                    : "#b91c1c",
            }}
        >
            <span
                style={{
                    ...styles.badgeDot,
                    backgroundColor: active
                        ? "#22c55e"
                        : "#ef4444",
                }}
            />

            {active ? "Active" : "Inactive"}
        </span>
    );
};

const SummaryItem = ({
    label,
    value,
}) => {
    return (
        <div style={styles.summaryItem}>

            <div style={styles.summaryLabel}>
                {label}
            </div>

            <div style={styles.summaryValue}>
                {value}
            </div>

        </div>
    );
};

const formatActivity = (log) => {

    if (!log?.action) {
        return "System Activity";
    }

    return log.action
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) =>
            char.toUpperCase()
        );
};

const formatRole = (role) => {

    if (!role) {
        return "";
    }

    return role
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) =>
            char.toUpperCase()
        );
};

const formatDateTime = (date) => {

    if (!date) {
        return "-";
    }

    const value = new Date(date);
    if (Number.isNaN(value.getTime())) {
        return "-";
    }

    return value.toLocaleString(
        "en-PH",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        }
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
        fontSize: "22px",
        fontWeight: 700,
        color: "#111827",
        margin: 0,
    },

    subtitle: {
        margin: "5px 0 0",
        fontSize: "12px",
        color: "#6B7280",
    },

    refreshButton: {
        border: "1px solid #e5e7eb",
        backgroundColor: "#ffffff",
        color: "#374151",
        borderRadius: "7px",
        padding: "8px 14px",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
    },

    errorBox: {
        backgroundColor: "#fee2e2",
        color: "#b91c1c",
        border: "1px solid #fecaca",
        borderRadius: "8px",
        padding: "12px 14px",
        marginBottom: "18px",
        fontSize: "13px",
    },

    statsGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(4, minmax(0, 1fr))",
        gap: "16px",
        marginBottom: "18px",
    },

    statCard: {
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        padding: "18px",
        minHeight: "125px",
        boxShadow:
            "0 1px 3px rgba(0,0,0,0.04)",
    },

    statTop: {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "12px",
    },

    statIcon: {
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        backgroundColor: "#eef2ff",
        color: "#4f46e5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },

    statLabel: {
        fontSize: "11px",
        color: "#6b7280",
        marginBottom: "4px",
    },

    statValue: {
        fontSize: "25px",
        fontWeight: 700,
        color: "#111827",
    },

    contentGrid: {
        display: "grid",
        gridTemplateColumns:
            "minmax(0, 2fr) minmax(280px, 1fr)",
        gap: "18px",
        marginBottom: "18px",
    },

    card: {
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        boxShadow:
            "0 1px 3px rgba(0,0,0,0.04)",
        overflow: "hidden",
    },

    cardHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px",
        borderBottom: "1px solid #f1f5f9",
    },

    cardTitle: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
        margin: 0,
    },

    cardSubtitle: {
        fontSize: "11px",
        color: "#6b7280",
        margin: "4px 0 0",
    },

    viewButton: {
        border: "none",
        background: "none",
        color: "#4f46e5",
        display: "flex",
        alignItems: "center",
        gap: "5px",
        fontSize: "11px",
        fontWeight: 600,
        cursor: "pointer",
    },

    table: {
        width: "100%",
        borderCollapse: "collapse",
    },

    th: {
        textAlign: "left",
        fontSize: "10px",
        color: "#6b7280",
        fontWeight: 700,
        padding: "11px 18px",
        backgroundColor: "#f8fafc",
        borderBottom: "1px solid #e5e7eb",
        whiteSpace: "nowrap",
    },

    td: {
        padding: "13px 18px",
        fontSize: "12px",
        color: "#374151",
        borderBottom: "1px solid #f1f5f9",
    },

    organization: {
        fontWeight: 600,
        color: "#111827",
    },

    subdomain: {
        color: "#6b7280",
        fontFamily: "monospace",
        fontSize: "11px",
    },

    emptyCell: {
        textAlign: "center",
        padding: "35px 18px",
        color: "#9ca3af",
        fontSize: "12px",
    },

    statusBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "4px 8px",
        borderRadius: "999px",
        fontSize: "10px",
        fontWeight: 600,
    },

    badgeDot: {
        width: "5px",
        height: "5px",
        borderRadius: "50%",
    },

    healthList: {
        padding: "8px 18px",
    },

    healthItem: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "13px 0",
        borderBottom: "1px solid #f1f5f9",
        gap: "10px",
    },

    healthName: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "11px",
        fontWeight: 600,
        color: "#374151",
        minWidth: 0,
    },

    healthDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        flexShrink: 0,
    },

    healthStatus: {
        fontSize: "10px",
        fontWeight: 600,
    },

    emptyHealth: {
        textAlign: "center",
        padding: "30px 0",
        color: "#9ca3af",
        fontSize: "12px",
    },

    summaryCard: {
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        padding: "18px",
        boxShadow:
            "0 1px 3px rgba(0,0,0,0.04)",
    },

    summaryGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(3, 1fr)",
        gap: "12px",
        marginTop: "16px",
    },

    summaryItem: {
        backgroundColor: "#f8fafc",
        borderRadius: "8px",
        padding: "14px",
    },

    summaryLabel: {
        fontSize: "10px",
        color: "#6b7280",
        marginBottom: "5px",
    },

    summaryValue: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#111827",
    },

    activityLoading: {
        minHeight: "160px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        color: "#6B7280",
        fontSize: "11px",
    },

    activityTableWrapper: {
        width: "100%",
        overflowX: "auto",
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
        background: "#FFFFFF",
    },

    activityTable: {
        width: "100%",
        borderCollapse: "collapse",
        fontSize: "12px",
    },

    activityTh: {
        padding: "12px 14px",
        background: "#F9FAFB",
        borderBottom: "1px solid #E5E7EB",
        color: "#4B5563",
        fontSize: "11px",
        fontWeight: 700,
        textAlign: "left",
        whiteSpace: "nowrap",
    },

    activityRow: {
        borderBottom: "1px solid #F3F4F6",
    },

    activityTd: {
        padding: "13px 14px",
        color: "#374151",
        fontSize: "12px",
        verticalAlign: "middle",
    },

    activityAction: {
        fontSize: "12px",
        fontWeight: 600,
        color: "#1F2937",
    },

    activityDescription: {
        marginTop: "3px",
        fontSize: "10px",
        color: "#9CA3AF",
    },

    activityUser: {
        fontSize: "12px",
        fontWeight: 600,
        color: "#374151",
    },

    activityRole: {
        marginTop: "3px",
        fontSize: "10px",
        color: "#9CA3AF",
    },

    moduleBadge: {
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 8px",
        borderRadius: "5px",
        background: "#F3F4F6",
        color: "#4B5563",
        fontSize: "10px",
        fontWeight: 600,
    },

    activityDate: {
        fontSize: "11px",
        color: "#6B7280",
        whiteSpace: "nowrap",
    },
};



export default Dashboard;
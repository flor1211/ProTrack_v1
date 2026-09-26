import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    Eye,
    Building,
    Pencil,
    SlashCircle,
    ArrowCounterclockwise,
    ArrowClockwise,
    Plus,
} from "react-bootstrap-icons";

import SuperAdminLayout from "../../../layouts/SuperAdminLayout";
import EditTenantModal from '../../../components/superadmin/modals/EditTenantModal';
import TenantStatusModal from "../../../components/superadmin/modals/TenantStatusModal";
import CreateTenantModal from "../../../components/superadmin/modals/CreateTenantModal";

import { getTenants } from "../../../services/superadminService";

const TenantList = () => {

    const navigate = useNavigate();
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState(null);

    const [showStatusModal, setShowStatusModal] = useState(false);

    useEffect(() => {
        fetchTenants();
    }, []);

    const fetchTenants = async () => {

        try {
            setLoading(true);
            setError("");
            const data = await getTenants();
            setTenants(data.data || []);
        } catch (err) {
            console.error(
                "SuperAdmin tenants error:",
                err
            );
            setError(
                err.message ||
                "Unable to load tenants."
            );

        } finally {
            setLoading(false);
        }
    };

    const filteredTenants = tenants.filter((tenant) => {
        const searchValue = search.toLowerCase().trim();
        const organization = tenant.organization_name?.toLowerCase() || "";
        const subdomain = tenant.subdomain?.toLowerCase() || "";
        const matchesSearch = organization.includes(searchValue) || subdomain.includes(searchValue);
        const matchesStatus =
            statusFilter === "ALL" ||
            (statusFilter === "ACTIVE" &&
                tenant.is_active) ||
            (statusFilter === "INACTIVE" &&
                !tenant.is_active);

        return (
            matchesSearch &&
            matchesStatus
        );
    });

    // Edit
    const handleEdit = (tenant) => {
        setSelectedTenant(tenant);
        setShowEditModal(true);
    }

    // Status
    const handleStatusChange = (tenant) => {
        setSelectedTenant(tenant);
        setShowStatusModal(true);
    };

    return (
        <SuperAdminLayout>
            <div style={styles.page}>

                <div style={styles.pageHeader}>

                    <div>

                        <h4 style={styles.title}>
                            Tenant Management
                        </h4>

                        <p style={styles.subtitle}>
                            Manage all institutions
                            registered in ProTrack
                        </p>

                    </div>


                    <button
                        style={styles.createButton}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <Plus size={15} />
                        Create Tenant
                    </button>


                </div>

                {error && (
                    <div style={styles.errorBox}>
                        {error}
                    </div>
                )}

                <div style={styles.card}>

                    <div style={styles.toolbar}>

                        {/* Search */}
                        <div style={styles.searchWrapper}>

                            <Search
                                size={15}
                                style={styles.searchIcon}
                            />

                            <input
                                type="text"
                                placeholder="Search tenants..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                                style={styles.searchInput}
                            />

                        </div>

                        {/* Status */}
                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(
                                    e.target.value
                                )
                            }
                            style={styles.select}
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>

                        {/* Refresh */}
                        <button
                            onClick={fetchTenants}
                            style={styles.refreshButton}
                            title="Refresh"
                        >
                            <ArrowClockwise size={14} />
                        </button>

                    </div>

                    <div style={styles.tableWrapper}>

                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Institution</th>
                                    <th style={styles.th}>Subdomain</th>
                                    <th style={styles.th}>Admin</th>
                                    <th style={styles.th}>Users</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={styles.th}>Created</th>
                                    <th style={styles.th}>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading && (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            style={
                                                styles.emptyCell
                                            }
                                        >
                                            Loading tenants...
                                        </td>
                                    </tr>
                                )}

                                {/* Empty */}
                                {!loading &&
                                    filteredTenants.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="7"
                                                style={
                                                    styles.emptyCell
                                                }
                                            >
                                                <Building
                                                    size={28}
                                                    style={{
                                                        marginBottom:
                                                            "8px",
                                                    }}
                                                />
                                                <div>
                                                    No tenants found.
                                                </div>
                                            </td>
                                        </tr>
                                    )}


                                {/* Tenants */}
                                {!loading &&
                                    filteredTenants.length > 0 &&
                                    filteredTenants.map(
                                        (tenant) => (
                                            <tr
                                                key={tenant.id}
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

                                                <td style={styles.td}>
                                                    <span
                                                        style={styles.subdomain}
                                                    >
                                                        {tenant.subdomain}
                                                    </span>

                                                </td>

                                                <td style={styles.td}>

                                                    {tenant.admin ? (

                                                        <div>

                                                            <div style={styles.adminName}>
                                                                {tenant.admin.first_name}{" "}
                                                                {tenant.admin.last_name}
                                                            </div>

                                                            <div style={styles.adminEmail}>
                                                                {tenant.admin.email}
                                                            </div>

                                                        </div>

                                                    ) : (

                                                        <span style={styles.mutedText}>
                                                            No admin
                                                        </span>

                                                    )}

                                                </td>


                                                {/* Users */}

                                                <td style={styles.td}>
                                                    {tenant.user_count ?? "-"}
                                                </td>

                                                {/* Status */}
                                                <td style={styles.td}>
                                                    <StatusBadge
                                                        active={tenant.is_active}
                                                    />
                                                </td>


                                                {/* Created */}
                                                <td style={styles.td}>
                                                    {formatDate(tenant.created_at)}
                                                </td>

                                                <td style={styles.td}>
                                                    <div style={styles.rowActions}>
                                                        <button
                                                            style={viewButton}
                                                            title="View"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/super/tenants/${tenant.id}`
                                                                )
                                                            }
                                                        >
                                                            <Eye size={13} />
                                                        </button>

                                                        <button
                                                            style={editButton}
                                                            title="Edit"
                                                            onClick={() => handleEdit(tenant)}
                                                        >
                                                            <Pencil size={13} />
                                                        </button>


                                                        {tenant.is_active ? (
                                                            <button
                                                                style={deactivateButton}
                                                                title="Deactivate"
                                                                onClick={() => handleStatusChange(tenant)}
                                                            >
                                                                <SlashCircle
                                                                    size={13}
                                                                />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                style={reactivateButton}
                                                                title="Reactivate"
                                                                onClick={() => handleStatusChange(tenant)}
                                                            >
                                                                <ArrowCounterclockwise
                                                                    size={13}
                                                                />
                                                            </button>

                                                        )}
                                                    </div>
                                                </td>

                                            </tr>

                                        )
                                    )}

                            </tbody>

                        </table>

                    </div>

                    {!loading &&
                        filteredTenants.length > 0 && (

                            <div style={styles.footer}>

                                Showing{" "}

                                <strong>
                                    {
                                        filteredTenants.length
                                    }
                                </strong>

                                {" "}of{" "}

                                <strong>
                                    {tenants.length}
                                </strong>

                                {" "}tenants

                            </div>

                        )}

                </div>
            </div>

            {showCreateModal && (
                <CreateTenantModal
                    onClose={() => {
                        setShowCreateModal(false);
                    }}
                    onCreated={() => {
                        setShowCreateModal(false);
                        fetchTenants();
                    }}
                />
            )}

            {showEditModal && selectedTenant && (
                <EditTenantModal
                    tenant={selectedTenant}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedTenant(null);
                    }}
                    onUpdated={(updatedTenant) => {

                        setTenants((currentTenants) =>
                            currentTenants.map((tenant) =>
                                tenant.id === updatedTenant.id
                                    ? updatedTenant
                                    : tenant
                            )
                        );

                        setShowEditModal(false);
                        setSelectedTenant(null);
                    }}
                />
            )}

            {showStatusModal && selectedTenant && (
                <TenantStatusModal
                    tenant={selectedTenant}
                    onClose={() => {
                        setShowStatusModal(false);
                        setSelectedTenant(null);
                    }}
                    onUpdated={(updatedTenant) => {

                        setTenants((currentTenants) =>
                            currentTenants.map((tenant) =>
                                tenant.id === updatedTenant.id
                                    ? updatedTenant
                                    : tenant
                            )
                        );

                        setShowStatusModal(false);
                        setSelectedTenant(null);
                    }}
                />
            )}

        </SuperAdminLayout>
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

            {active
                ? "Active"
                : "Inactive"}

        </span>

    );

};

const formatDate = (date) => {

    if (!date) {
        return "-";
    }
    return new Date(date).toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
        }
    );

};

const actionButton = {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    border: "1px solid #cfcfcf",
    background: "#ffffff",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.2s ease",
};

const viewButton = {
    ...actionButton,
    color: "#8892B8",
};

const editButton = {
    ...actionButton,
    color: "#6366F1",
};

const deactivateButton = {
    ...actionButton,
    color: "#F43F5E",
};

const reactivateButton = {
    ...actionButton,
    color: "#10B981",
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
        fontSize: "12px",
        color: "#6b7280",
        margin: "5px 0 0",
    },


    createButton: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        border: "none",
        backgroundColor: "#4f46e5",
        color: "#ffffff",
        borderRadius: "7px",
        padding: "9px 14px",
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

    card: {
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        boxShadow:
            "0 1px 3px rgba(0,0,0,0.04)",
        overflow: "hidden",
    },

    toolbar: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "16px 18px",
        borderBottom:
            "1px solid #e5e7eb",
    },

    searchWrapper: {
        position: "relative",
        width: "320px",
    },


    searchIcon: {
        position: "absolute",
        left: "11px",
        top: "50%",
        transform:
            "translateY(-50%)",
        color: "#9ca3af",
    },


    searchInput: {
        width: "100%",
        boxSizing: "border-box",
        border:
            "1px solid #e5e7eb",
        borderRadius: "7px",
        padding:
            "9px 12px 9px 34px",
        fontSize: "12px",
        outline: "none",
        color: "#374151",
    },


    select: {
        border:
            "1px solid #e5e7eb",
        borderRadius: "7px",
        padding: "9px 12px",
        fontSize: "12px",
        color: "#374151",
        backgroundColor: "#ffffff",
        outline: "none",
    },


    refreshButton: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "34px",
        height: "34px",
        border:
            "1px solid #e5e7eb",
        borderRadius: "7px",
        backgroundColor: "#ffffff",
        color: "#4b5563",
        cursor: "pointer",
    },


    tableWrapper: {
        overflowX: "auto",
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
        borderBottom:
            "1px solid #e5e7eb",
        whiteSpace: "nowrap",
    },


    td: {
        padding: "14px 18px",
        fontSize: "12px",
        color: "#374151",
        borderBottom:
            "1px solid #f1f5f9",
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

    adminName: {
        fontSize: "11px",
        fontWeight: 600,
        color: "#000000",
    },

    adminEmail: {
        fontSize: "10px",
        color: "#4A5280",
        marginTop: "2px",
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


    emptyCell: {
        textAlign: "center",
        padding: "45px 18px",
        color: "#9ca3af",
        fontSize: "12px",
    },

    rowActions: {
        display: "flex",
        gap: "4px",
    },



    footer: {
        padding: "12px 18px",
        borderTop:
            "1px solid #f1f5f9",
        color: "#6b7280",
        fontSize: "11px",
    },

};


export default TenantList;
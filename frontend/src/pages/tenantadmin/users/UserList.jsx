import { useEffect, useState } from "react";

import {
    BsFunnel,
    BsPersonX,
    BsPersonCheck,
} from "react-icons/bs";

import {
    Search,
    Eye,
    Pencil,
    ArrowClockwise,
} from "react-bootstrap-icons";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import { getUsers } from "../../../services/tenantSerivce";


import CreateUserModal from "../../../components/tenantadmin/modals/CreateUserModal";
import ViewUserModal from "../../../components/tenantadmin/modals/ViewUserModal";
import EditUserModal from "../../../components/tenantadmin/modals/EditUserModal";
import UserStatusModal from "../../../components/tenantadmin/modals/UserStatusModal";


const UserList = () => {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedUser, setSelectedUser] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);


    const loadUsers = async () => {
        try {
            setLoading(true);
            const response = await getUsers();
            if (response.success) {
                setUsers(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = users.filter((user) => {

        const searchValue = search.toLowerCase();
        const fullName = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();
        const matchesSearch =
            fullName.includes(searchValue) ||
            user.username
                ?.toLowerCase()
                .includes(searchValue) ||
            user.email
                ?.toLowerCase()
                .includes(searchValue) ||
            user.tenant_name
                ?.toLowerCase()
                .includes(searchValue);


        const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

        const matchesStatus =
            statusFilter === "ALL" ||
            (statusFilter === "ACTIVE"
                ? user.is_active
                : !user.is_active);

        return (
            matchesSearch &&
            matchesRole &&
            matchesStatus
        );
    });

    const handleViewUser = (user) => {
        setSelectedUser(user);
        setShowViewModal(true);
    };

    const handleEditUser = (user) => {
        setSelectedUser(user);
        setShowEditModal(true);
    };

    const handleUserUpdated = (updatedUser) => {
        setUsers((prevUsers) =>
            prevUsers.map((user) =>
                user.id === updatedUser.id ? updatedUser : user
            )
        );
        setSelectedUser(null);
        setShowEditModal(false);
    };

    const handleUserStatus = (user) => {
        setSelectedUser(user);
        setShowStatusModal(true);
    };


    const formatRole = (role) => {

        if (!role) return "—";
        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char =>
                char.toUpperCase()
            );
    };

    const formatDate = (date) => {
        if (!date) return "—";
        return new Date(date)
            .toLocaleDateString(
                "en-US",
                {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                }
            );
    };

    return (

        <TenantAdminLayout>

            <div style={styles.page}>

                {/* Header */}

                <div style={styles.header}>

                    <div>

                        <h1 style={styles.title}>
                            Users
                        </h1>

                        <p style={styles.subtitle}>
                            Manage users within your institution.
                        </p>

                    </div>


                    <button
                        type="button"
                        onClick={() =>
                            setShowCreateModal(true)
                        }
                        style={styles.addButton}
                    >

                        <span
                            style={{
                                fontSize: "18px",
                                lineHeight: 1,
                            }}
                        >
                            +
                        </span>

                        Add User

                    </button>

                </div>


                {/* Users Table */}

                <div style={styles.tableCard}>


                    {/* Filters */}

                    <div style={styles.toolbar}>


                        {/* Search */}

                        <div style={styles.searchBox}>

                            <Search
                                size={18}
                                color="#9CA3AF"
                            />

                            <input
                                type="text"
                                placeholder="Search users..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                                style={
                                    styles.searchInput
                                }
                            />

                        </div>


                        {/* Role Filter */}

                        <div style={styles.selectWrapper}>

                            <BsFunnel
                                size={16}
                                color="#6B7280"
                            />

                            <select
                                value={roleFilter}
                                onChange={(e) =>
                                    setRoleFilter(
                                        e.target.value
                                    )
                                }
                                style={styles.select}
                            >

                                <option value="ALL">
                                    All Roles
                                </option>

                                <option value="PROCUREMENT_HEAD">
                                    Procurement Head
                                </option>

                                <option value="PROCUREMENT_STAFF">
                                    Procurement Staff
                                </option>

                                <option value="BAC_MEMBER">
                                    BAC Member
                                </option>

                                <option value="DEPARTMENT_HEAD">
                                    Department Head
                                </option>

                                <option value="SUPPLIER">
                                    Supplier
                                </option>

                            </select>

                        </div>


                        {/* Status */}

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(
                                    e.target.value
                                )
                            }
                            style={
                                styles.statusSelect
                            }
                        >

                            <option value="ALL">
                                All Status
                            </option>

                            <option value="ACTIVE">
                                Active
                            </option>

                            <option value="INACTIVE">
                                Inactive
                            </option>

                        </select>


                        {/* Refresh */}

                        <button
                            onClick={loadUsers}
                            style={
                                styles.refreshButton
                            }
                            title="Refresh"
                        >

                            <ArrowClockwise
                                size={14}
                            />

                        </button>

                    </div>


                    {/* Loading */}

                    {loading ? (

                        <div style={styles.emptyState}>
                            Loading users...
                        </div>


                    ) : filteredUsers.length === 0 ? (

                        <div style={styles.emptyState}>
                            No users found.
                        </div>


                    ) : (

                        <div style={styles.tableWrapper}>

                            <table style={styles.table}>

                                <thead>

                                    <tr>

                                        <th style={styles.th}>
                                            User
                                        </th>

                                        <th style={styles.th}>
                                            Email Address
                                        </th>

                                        <th style={styles.th}>
                                            Department
                                        </th>

                                        <th style={styles.th}>
                                            Role
                                        </th>

                                        <th style={styles.th}>
                                            Status
                                        </th>

                                        <th style={styles.th}>
                                            Created
                                        </th>

                                        <th
                                            style={{
                                                ...styles.th,
                                                textAlign: "right",
                                            }}
                                        >
                                            Actions
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredUsers.map(
                                        (user) => (

                                            <tr
                                                key={user.id}
                                                style={
                                                    styles.tr
                                                }
                                            >

                                                {/* User */}

                                                <td
                                                    style={
                                                        styles.td
                                                    }
                                                >

                                                    <div
                                                        style={
                                                            styles.userCell
                                                        }
                                                    >

                                                        <div>

                                                            <div
                                                                style={
                                                                    styles.userName
                                                                }
                                                            >

                                                                {
                                                                    user.first_name
                                                                }{" "}

                                                                {
                                                                    user.last_name
                                                                }

                                                            </div>


                                                            <div
                                                                style={
                                                                    styles.username
                                                                }
                                                            >

                                                                @
                                                                {
                                                                    user.username
                                                                }

                                                            </div>

                                                        </div>

                                                    </div>

                                                </td>


                                                {/* Email */}

                                                <td
                                                    style={
                                                        styles.td
                                                    }
                                                >

                                                    <span style={styles.email}>
                                                        {
                                                            user.email ||
                                                            "-"
                                                        }
                                                    </span>

                                                </td>


                                                {/* Department */}

                                                <td
                                                    style={
                                                        styles.td
                                                    }
                                                >

                                                    <span
                                                        style={
                                                            styles.department
                                                        }
                                                    >
                                                        {
                                                            user.department_name ||
                                                            "-"
                                                        }
                                                    </span>

                                                </td>


                                                {/* Role */}

                                                <td
                                                    style={
                                                        styles.td
                                                    }
                                                >

                                                    <span
                                                        style={
                                                            styles.roleBadge
                                                        }
                                                    >
                                                        {
                                                            formatRole(
                                                                user.role
                                                            )
                                                        }
                                                    </span>

                                                </td>


                                                {/* Status */}

                                                <td
                                                    style={
                                                        styles.td
                                                    }
                                                >

                                                    <span
                                                        style={{
                                                            ...styles.statusBadge,

                                                            ...(user.is_active
                                                                ? styles.active
                                                                : styles.inactive),
                                                        }}
                                                    >

                                                        <span
                                                            style={
                                                                styles.statusDot
                                                            }
                                                        />

                                                        {
                                                            user.is_active
                                                                ? "Active"
                                                                : "Inactive"
                                                        }

                                                    </span>

                                                </td>


                                                {/* Created */}

                                                <td
                                                    style={
                                                        styles.td
                                                    }
                                                >

                                                    <span
                                                        style={styles.date}
                                                    >
                                                        {formatDate(user.created_at)}
                                                    </span>

                                                </td>


                                                {/* Actions */}

                                                <td
                                                    style={{
                                                        ...styles.td,
                                                        textAlign:
                                                            "right",
                                                    }}
                                                >

                                                    <div style={styles.rowActions}>

                                                        {/* View */}

                                                        <button
                                                            type="button"
                                                            style={styles.actionButton}
                                                            title="View User"
                                                            onClick={() => handleViewUser(user)}
                                                        >

                                                            <Eye size={14} />

                                                        </button>


                                                        {/* Edit */}

                                                        <button
                                                            type="button"
                                                            style={styles.actionButton}
                                                            title="Edit User"
                                                            onClick={() => handleEditUser(user)}
                                                        >
                                                            <Pencil size={13} />
                                                        </button>


                                                        {/* Activate / Deactivate */}

                                                        <button
                                                            type="button"
                                                            style={{
                                                                ...styles.actionButton,
                                                                ...(user.is_active
                                                                    ? styles.deactivateButton
                                                                    : styles.activateButton),
                                                            }}
                                                            title={
                                                                user.is_active
                                                                    ? "Deactivate User"
                                                                    : "Activate User"
                                                            }
                                                            onClick={() => handleUserStatus(user)}
                                                        >
                                                            {user.is_active ? (
                                                                <BsPersonX size={13} />
                                                            ) : (
                                                                <BsPersonCheck size={13} />
                                                            )}

                                                        </button>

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

            </div>

            {showCreateModal && (
                <CreateUserModal
                    show={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    onCreated={() => {
                        loadUsers();
                    }}
                />
            )}

            {showViewModal && (
                <ViewUserModal
                    user={selectedUser}
                    onClose={() => {
                        setShowViewModal(false);
                        setSelectedUser(null);
                    }}
                />
            )}

            {showEditModal && (
                <EditUserModal
                    user={selectedUser}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedUser(null);
                    }}
                    onUpdated={handleUserUpdated}
                />
            )}

            {showStatusModal && (
                <UserStatusModal
                    user={selectedUser}
                    onClose={() => {
                        setShowStatusModal(false);
                        setSelectedUser(null);
                    }}
                    onUpdated={(updatedUser) => {
                        setUsers((prevUsers) =>
                            prevUsers.map((user) =>
                                user.id === updatedUser.id
                                    ? {
                                        ...user,
                                        is_active:
                                            updatedUser.is_active,
                                    }
                                    : user
                            )
                        );
                        setShowStatusModal(false);
                        setSelectedUser(null);
                    }}
                />
            )}

        </TenantAdminLayout>

    );

};

const styles = {

    page: {
        width: "100%",
        maxWidth: "1500px",
        margin: "0 auto",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
    },


    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
    },


    title: {
        margin: 0,
        fontSize: "32px",
        fontWeight: 700,
        color: "#111827",
    },


    subtitle: {
        margin: "6px 0 0",
        fontSize: "16px",
        color: "#6B7280",
    },


    addButton: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        height: "42px",
        padding: "0 17px",
        border: "none",
        borderRadius: "7px",
        background: "#8B0000",
        color: "#FFFFFF",
        fontSize: "15px",
        fontWeight: 600,
        cursor: "pointer",
    },


    toolbar: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "16px 18px",
        borderBottom: "1px solid #e5e7eb",
    },


    searchBox: {
        flex: 1,
        maxWidth: "420px",
        height: "44px",
        display: "flex",
        alignItems: "center",
        gap: "9px",
        padding: "0 13px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
    },


    searchInput: {
        width: "100%",
        border: "none",
        outline: "none",
        fontSize: "14px",
        color: "#111827",
    },


    selectWrapper: {
        height: "44px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        padding: "0 11px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
    },


    select: {
        border: "none",
        outline: "none",
        background: "transparent",
        fontSize: "14px",
        color: "#374151",
        cursor: "pointer",
    },


    statusSelect: {
        height: "44px",
        padding: "0 11px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
        outline: "none",
        fontSize: "14px",
        color: "#374151",
        cursor: "pointer",
    },


    refreshButton: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "38px",
        height: "38px",
        border: "1px solid #e5e7eb",
        borderRadius: "7px",
        backgroundColor: "#ffffff",
        color: "#4b5563",
        cursor: "pointer",
        fontSize: "16px",
    },


    tableCard: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        overflow: "hidden",
    },


    tableWrapper: {
        overflowX: "auto",
    },


    table: {
        width: "100%",
        borderCollapse: "collapse",
    },


    th: {
        padding: "12px 18px",
        textAlign: "left",
        fontSize: "12px",
        fontWeight: 700,
        color: "#9CA3AF",
        textTransform: "uppercase",
        letterSpacing: ".04em",
        background: "#F8FAFC",
        borderBottom: "1px solid #E5E7EB",
        whiteSpace: "nowrap",
    },


    tr: {
        borderBottom: "1px solid #F0F1F3",
    },


    td: {
        padding: "16px 18px",
        fontSize: "14px",
        color: "#374151",
        verticalAlign: "middle",
    },


    userCell: {
        display: "flex",
        alignItems: "center",
        gap: "11px",
    },


    avatar: {
        width: "38px",
        height: "38px",
        borderRadius: "8px",
        background: "#EEF2FF",
        color: "#6366F1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "13px",
        fontWeight: 700,
        flexShrink: 0,
    },


    userName: {
        fontSize: "14px",
        fontWeight: 600,
        color: "#111827",
    },


    username: {
        marginTop: "2px",
        fontSize: "12px",
        color: "#9CA3AF",
    },


    email: {
        color: "#4B5563",
        fontSize: "14px",
    },


    department: {
        color: "#4B5563",
        fontSize: "14px",
    },


    roleBadge: {
        display: "inline-flex",
        padding: "6px 9px",
        borderRadius: "5px",
        background: "#F3F4F6",
        color: "#4B5563",
        fontSize: "12px",
        fontWeight: 600,
        whiteSpace: "nowrap",
    },


    statusBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 9px",
        borderRadius: "5px",
        fontSize: "12px",
        fontWeight: 600,
        whiteSpace: "nowrap",
    },


    active: {
        background: "#ECFDF5",
        color: "#059669",
    },


    inactive: {
        background: "#FEF2F2",
        color: "#DC2626",
    },


    statusDot: {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        background: "currentColor",
    },


    date: {
        color: "#6B7280",
        fontSize: "12px",
        whiteSpace: "nowrap",
    },


    rowActions: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: "7px",
    },


    actionButton: {
        width: "32px",
        height: "32px",
        borderRadius: "6px",
        border: "1px solid #CFCFCF",
        background: "#FFFFFF",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        color: "#6B7280",
        transition: "all 0.2s ease",
        fontSize: "15px",
    },


    deactivateButton: {
        color: "#DC2626",
    },


    activateButton: {
        color: "#059669",
    },


    emptyState: {
        padding: "60px 20px",
        textAlign: "center",
        color: "#9CA3AF",
        fontSize: "14px",
    },

};


export default UserList;
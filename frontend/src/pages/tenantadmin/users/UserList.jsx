import { useEffect, useMemo, useRef, useState } from "react";
import { Table, Spinner } from "react-bootstrap";
import { BsPersonX, BsPersonCheck } from "react-icons/bs";
import { Eye, Pencil } from "react-bootstrap-icons";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantAdminPageHeader";
import { getUsers } from "../../../services/tenantSerivce";
import { useAlert } from "../../../contexts/useAlert";
import {
    buildXlsxBlob,
    downloadBlob,
    printTableAsPdf,
    XLSX_CELL_STYLE as XF,
} from "../../../utils/listExport";

import CreateUserModal from "../../../components/tenantadmin/modals/CreateUserModal";
import ViewUserModal from "../../../components/tenantadmin/modals/ViewUserModal";
import EditUserModal from "../../../components/tenantadmin/modals/EditUserModal";
import UserStatusModal from "../../../components/tenantadmin/modals/UserStatusModal";

/* ---------- Design tokens ---------- */

const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Styles ---------- */

const styles = {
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

    actionsWrap: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },

    exportWrap: {
        position: "relative",
    },

    redBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    exportMenu: {
        position: "absolute",
        right: 0,
        top: "calc(100% + 6px)",
        minWidth: "210px",
        backgroundColor: "#FFFFFF",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
        padding: "6px",
        zIndex: 20,
    },

    exportMenuItem: {
        display: "block",
        width: "100%",
        textAlign: "left",
        background: "none",
        border: "none",
        borderRadius: "6px",
        padding: "9px 10px",
        fontSize: "13px",
        color: INK,
        cursor: "pointer",
        fontFamily,
    },

    actionButton: {
        backgroundColor: CRIMSON,
        color: "var(--brand-primary-foreground)",
        border: "none",
        borderRadius: "6px",
        width: "34px",
        height: "34px",
        padding: 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },
};

/* ---------- Icons ---------- */

const IconUsers = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="9" cy="8" r="3.2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M16 5.2a3 3 0 0 1 0 5.6M18 14c1.9.6 3 2.3 3 5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconUserCheck = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="8" r="3.2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M3.5 19.5c0-3.4 2.8-5.6 6.5-5.6 1 0 1.9.2 2.7.5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M15 17l2 2 4-4" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconUserOff = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="8" r="3.2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M3.5 19.5c0-3.4 2.8-5.6 6.5-5.6 1 0 1.9.2 2.7.5" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="18" cy="17" r="3.5" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M15.8 14.8l4.4 4.4" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconSearch = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const IconPlus = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Badge styles ---------- */

const fallbackBadge = { bg: "#EAEAEA", color: "#555555" };

const roleStyles = {
    PROCUREMENT_HEAD: { bg: "#FBE7E7", color: "#8B0000" },
    PROCUREMENT_STAFF: { bg: "#FFF3CD", color: "#8A6D00" },
    BAC_MEMBER: { bg: "#E7F1FF", color: "#0D6EFD" },
    DEPARTMENT_HEAD: { bg: "#E6F4EA", color: "#1E7E34" },
    SUPPLIER: { bg: "#EAEAEA", color: "#555555" },
};

const statusStyles = {
    Active: { bg: "#E6F4EA", color: "#1E7E34" },
    Inactive: { bg: "#F8D7DA", color: "#B02A37" },
};

const pageSize = 10;

/* ---------- Component ---------- */

const UserList = () => {
    const { showAlert } = useAlert();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);

    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);

    const [selectedUser, setSelectedUser] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    /* ---------- Load ---------- */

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

    useEffect(() => {
        setCurrentPage(1);
    }, [search, roleFilter, statusFilter]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /* ---------- Helpers ---------- */

    const formatRole = (role) => {
        if (!role) return "—";
        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const formatDate = (date) => {
        if (!date) return "—";
        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    const getFullName = (user) =>
        `${user.first_name || ""} ${user.last_name || ""}`.trim() || "—";

    /* ---------- Filtering ---------- */

    const filteredUsers = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return users.filter((user) => {
            const fullName = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();

            const matchesSearch =
                keyword.length === 0 ||
                fullName.includes(keyword) ||
                user.username?.toLowerCase().includes(keyword) ||
                user.email?.toLowerCase().includes(keyword) ||
                user.tenant_name?.toLowerCase().includes(keyword) ||
                user.department_name?.toLowerCase().includes(keyword);

            const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" ? user.is_active : !user.is_active);

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, search, roleFilter, statusFilter]);

    /* ---------- KPI ---------- */

    const kpis = useMemo(
        () => ({
            total: filteredUsers.length,
            active: filteredUsers.filter((u) => u.is_active).length,
            deactivated: filteredUsers.filter((u) => !u.is_active).length,
        }),
        [filteredUsers]
    );

    /* ---------- Pagination ---------- */

    const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);

    const visibleUsers = filteredUsers.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /* ---------- Handlers ---------- */

    const handleViewUser = (user) => {
        setSelectedUser(user);
        setShowViewModal(true);
    };

    const handleEditUser = (user) => {
        setSelectedUser(user);
        setShowEditModal(true);
    };

    const handleUserStatus = (user) => {
        setSelectedUser(user);
        setShowStatusModal(true);
    };

    const handleUserUpdated = (updatedUser) => {
        setUsers((prevUsers) =>
            prevUsers.map((user) => (user.id === updatedUser.id ? updatedUser : user))
        );
        setSelectedUser(null);
        setShowEditModal(false);
    };

    /* ---------- Export ---------- */

    const getExcelStatusStyle = (isActive) =>
        isActive ? XF.STATUS_GREEN : XF.STATUS_RED;

    const buildExportRows = () =>
        filteredUsers.map((user) => {
            const createdAt = user.created_at ? new Date(user.created_at) : null;
            const validCreatedAt =
                createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : null;
            const status = user.is_active ? "Active" : "Inactive";
            const role = formatRole(user.role);

            return {
                name: getFullName(user),
                username: user.username ? `@${user.username}` : "-",
                email: user.email || "-",
                department: user.department_name || "-",
                role,
                roleBadge: { label: role, ...(roleStyles[user.role] || fallbackBadge) },
                status,
                statusStyle: getExcelStatusStyle(user.is_active),
                statusBadge: { label: status, ...statusStyles[status] },
                createdAt: validCreatedAt,
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "Users",
            columns: [
                { header: "Name", width: 28 },
                { header: "Username", width: 22 },
                { header: "Email", width: 32 },
                { header: "Department", width: 32 },
                { header: "Role", width: 22 },
                { header: "Status", width: 16 },
                { header: "Date Created", width: 24 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.name },
                { type: "text", style: XF.TEXT, value: row.username },
                { type: "text", style: XF.TEXT, value: row.email },
                { type: "text", style: XF.TEXT, value: row.department },
                { type: "text", style: XF.TEXT, value: row.role },
                { type: "text", style: row.statusStyle, value: row.status },
                { type: "date", style: XF.DATE, value: row.createdAt },
            ]),
        });

        downloadBlob(blob, `users-${Date.now()}.xlsx`);
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "users",
            title: "System Users",
            recordCount: `${rows.length} user${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "Name", value: (row) => row.name, emphasis: true },
                { header: "Email", value: (row) => row.email },
                { header: "Department", value: (row) => row.department },
                { header: "Role", value: (row) => row.roleBadge, align: "center" },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
                {
                    header: "Date Created",
                    value: (row) =>
                        row.createdAt?.toLocaleDateString("en-PH", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                        }) || "-",
                    align: "center",
                },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredUsers.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export user list:", error);
            showAlert({
                type: "failed",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    /* ---------- Render ---------- */

    const thBase = "text-uppercase small fw-semibold py-3";
    const thStyle = { backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" };

    return (
        <TenantAdminLayout>
            <div className="container-fluid p-0" style={{ fontFamily }}>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <PageHeader
                        title="Users"
                        subtitle="Manage users within your institution."
                    />
                    <button
                        type="button"
                        style={styles.redBtn}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <IconPlus />
                        Add User
                    </button>
                </div>

                {/* ---------- KPI Cards ---------- */}

                <div style={styles.cardGrid}>
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconUsers />
                            <p style={styles.statLabel}>TOTAL USERS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>{kpis.total}</p>
                        </div>
                        <p style={styles.statSubtext}>Registered institution accounts</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconUserCheck />
                            <p style={styles.statLabel}>ACTIVE USERS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.active}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Accounts with system access</p>
                    </div>

                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconUserOff />
                            <p style={styles.statLabel}>INACTIVE USERS</p>
                        </div>
                        <div style={styles.statValueRow}>
                            <p style={{ ...styles.statValue, color: "#B02A37" }}>
                                {kpis.deactivated}
                            </p>
                        </div>
                        <p style={styles.statSubtext}>Accounts without access</p>
                    </div>
                </div>

                {/* ---------- Search / Filters ---------- */}

                <div style={styles.searchBar}>
                    <div style={styles.searchInputWrap}>
                        <span style={styles.searchIcon}>
                            <IconSearch />
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, username, email..."
                            style={styles.searchInput}
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        style={styles.select}
                    >
                        <option value="ALL">All Roles</option>
                        <option value="PROCUREMENT_HEAD">Procurement Head</option>
                        <option value="PROCUREMENT_STAFF">Procurement Staff</option>
                        <option value="BAC_MEMBER">BAC Member</option>
                        <option value="DEPARTMENT_HEAD">Department Head</option>
                        <option value="SUPPLIER">Supplier</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={styles.select}
                    >
                        <option value="ALL">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>

                    <div style={styles.actionsWrap}>
                        <div ref={exportMenuRef} style={styles.exportWrap}>
                            <button
                                type="button"
                                style={{
                                    ...styles.redBtn,
                                    opacity: filteredUsers.length === 0 || exporting ? 0.6 : 1,
                                }}
                                onClick={() => setExportOpen((open) => !open)}
                                disabled={filteredUsers.length === 0 || exporting}
                            >
                                <IconDownload />
                                {exporting ? "Exporting..." : "Export List"}
                                <IconChevron />
                            </button>

                            {exportOpen && (
                                <div style={styles.exportMenu}>
                                    <button
                                        type="button"
                                        style={styles.exportMenuItem}
                                        onClick={() => handleExport("excel")}
                                    >
                                        Export as Excel (.xlsx)
                                    </button>
                                    <button
                                        type="button"
                                        style={styles.exportMenuItem}
                                        onClick={() => handleExport("pdf")}
                                    >
                                        Export as PDF (.pdf)
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ---------- Table ---------- */}

                <div className="border rounded">
                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{
                            backgroundColor: "#ffffff",
                            color: CRIMSON,
                            borderRadius: "0.375rem 0.375rem 0 0",
                        }}
                    >
                        <span className="fw-bold" style={{ fontFamily }}>
                            All Users
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" style={{ color: CRIMSON }} />
                        </div>
                    ) : (
                        <Table responsive className="align-middle mb-0" style={{ fontFamily }}>
                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <th className={`${thBase} ps-3`} style={thStyle}>
                                        User
                                    </th>
                                    <th className={thBase} style={thStyle}>
                                        Email
                                    </th>
                                    <th className={thBase} style={thStyle}>
                                        Department
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        Role
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        Status
                                    </th>
                                    <th className={`${thBase} text-center`} style={thStyle}>
                                        Created
                                    </th>
                                    <th
                                        width="150"
                                        className={`${thBase} text-center pe-3`}
                                        style={thStyle}
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleUsers.length > 0 ? (
                                    visibleUsers.map((user) => {
                                        const isInactive = !user.is_active;
                                        const textStyle = isInactive ? { color: "#adb5bd" } : {};
                                        const roleBadge = roleStyles[user.role] || fallbackBadge;
                                        const statusBadge = isInactive
                                            ? statusStyles.Inactive
                                            : statusStyles.Active;

                                        return (
                                            <tr
                                                key={user.id}
                                                style={isInactive ? { backgroundColor: "#f7f7f8" } : {}}
                                            >
                                                <td className="ps-3" style={textStyle}>
                                                    <div className="fw-bold">{getFullName(user)}</div>
                                                    <div
                                                        className="small"
                                                        style={{ color: isInactive ? "#adb5bd" : MUTED }}
                                                    >
                                                        @{user.username}
                                                    </div>
                                                </td>

                                                <td
                                                    style={textStyle}
                                                    className={isInactive ? "" : "text-muted"}
                                                >
                                                    {user.email || "-"}
                                                </td>

                                                <td style={textStyle}>
                                                    {user.department_name || "-"}
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: roleBadge.bg,
                                                            color: roleBadge.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                            opacity: isInactive ? 0.6 : 1,
                                                        }}
                                                    >
                                                        {formatRole(user.role)}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: statusBadge.bg,
                                                            color: statusBadge.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {isInactive ? "Inactive" : "Active"}
                                                    </span>
                                                </td>

                                                <td
                                                    className={`text-center ${isInactive ? "" : "text-muted"}`}
                                                    style={textStyle}
                                                >
                                                    {formatDate(user.created_at)}
                                                </td>

                                                <td className="text-center pe-3">
                                                    <div className="d-flex gap-2 justify-content-center">
                                                        <button
                                                            type="button"
                                                            title="View User"
                                                            onClick={() => handleViewUser(user)}
                                                            style={styles.actionButton}
                                                        >
                                                            <Eye size={15} color="#FFFFFF" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            title="Edit User"
                                                            onClick={() => handleEditUser(user)}
                                                            style={styles.actionButton}
                                                        >
                                                            <Pencil size={14} color="#FFFFFF" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            title={user.is_active ? "Deactivate User" : "Activate User"}
                                                            onClick={() => handleUserStatus(user)}
                                                            style={styles.actionButton}
                                                        >
                                                            {user.is_active ? (
                                                                <BsPersonX size={16} color="#FFFFFF" />
                                                            ) : (
                                                                <BsPersonCheck size={16} color="#FFFFFF" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="text-center py-4 text-muted">
                                            No users found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </div>

                {/* ---------- Pagination ---------- */}

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-muted" style={{ fontFamily }}>
                        Showing{" "}
                        {filteredUsers.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-
                        {Math.min(safePage * pageSize, filteredUsers.length)} of{" "}
                        {filteredUsers.length} users
                    </span>

                    <nav>
                        <ul className="pagination pagination-sm mb-0">
                            <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                >
                                    ‹
                                </button>
                            </li>

                            {Array.from({ length: pageCount }, (_, index) => (
                                <li
                                    className={`page-item ${safePage === index + 1 ? "active" : ""}`}
                                    key={index + 1}
                                >
                                    <button
                                        className="page-link"
                                        style={
                                            safePage === index + 1
                                                ? { backgroundColor: CRIMSON, borderColor: CRIMSON }
                                                : {}
                                        }
                                        onClick={() => setCurrentPage(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage((prev) => Math.min(prev + 1, pageCount))
                                    }
                                >
                                    ›
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>

            {/* ---------- Modals ---------- */}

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
                                    ? { ...user, is_active: updatedUser.is_active }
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

export default UserList;

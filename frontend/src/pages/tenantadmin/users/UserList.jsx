import { useMemo, useState, useEffect } from "react";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantAdminPageHeader";

import ViewUserModal from "../../../components/tenantadmin/ViewUserModal";
import EditUserModal from "../../../components/tenantadmin/EditUserModal";
import DeactivateAccountModal from "../../../components/tenantadmin/DeactivateAccountModal";
import CreateUserModal from "../../../components/tenantadmin/CreateUserModal";

const SearchIcon = ({ size = 16, color = "#111" }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"
            fill={color}
        />
    </svg>
);

const PlusIcon = ({ size = 16, color = "#fff" }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M8 1a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2H9v5a1 1 0 1 1-2 0V9H2a1 1 0 0 1 0-2h5V2a1 1 0 0 1 1-1z"
            fill={color}
        />
    </svg>
);

const EyeIcon = ({ size = 18, color = "#8B0000" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const EditIcon = ({ size = 18, color = "#8B0000" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19 3 20l1-4L16.5 3.5z" />
    </svg>
);

const DeactivateIcon = ({ size = 18, color = "#8B0000" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="7" r="3.2" />
        <path d="M3.5 20c0-3.6 2.9-6.2 6.5-6.2 1 0 1.9.2 2.7.55" />
        <circle cx="18" cy="17" r="4" />
        <path d="M15.5 14.5l5 5" />
    </svg>
);

const ActivateIcon = ({ size = 18, color = "#8B0000" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="7" r="3.2" />
        <path d="M3.5 20c0-3.6 2.9-6.2 6.5-6.2 1 0 1.9.2 2.7.55" />
        <circle cx="18" cy="17" r="4" />
        <path d="M16 17l1.3 1.3L20 15.8" />
    </svg>
);

const initialUsers = [
    {
        id: 1,
        firstName: "Florencio Jr.",
        lastName: "Rosales",
        name: "Florencio Jr. Rosales",
        email: "frosales@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "CICS",
        departmentFull: "College of Informatics and Computing Sciences",
        status: "Active",
        lastLogin: "May 9, 2025",
        lastLoginTime: "8:55 AM",
        memberSince: "January 14, 2024",
    },
    {
        id: 2,
        firstName: "John Pauleen",
        lastName: "Delas Alas",
        name: "John Pauleen Delas Alas",
        email: "jpdelasalas@batstate-u.edu.ph",
        role: "Proc Staff",
        roleFull: "Procurement Staff",
        department: "—",
        departmentFull: "—",
        status: "Active",
        lastLogin: "May 9, 2025",
        lastLoginTime: "9:10 AM",
        memberSince: "February 2, 2024",
    },
    {
        id: 3,
        firstName: "Ryan Paul",
        lastName: "Palas",
        name: "Ryan Paul Palas",
        email: "rppalas@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "COE",
        departmentFull: "College of Engineering",
        status: "Active",
        lastLogin: "May 8, 2025",
        lastLoginTime: "3:40 PM",
        memberSince: "March 18, 2024",
    },
    {
        id: 4,
        firstName: "Colleen Mhearl",
        lastName: "Perez",
        name: "Colleen Mhearl Perez",
        email: "cmperez@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "CBA",
        departmentFull: "College of Business Administration",
        status: "Active",
        lastLogin: "May 7, 2025",
        lastLoginTime: "1:05 PM",
        memberSince: "April 22, 2024",
    },
    {
        id: 5,
        firstName: "Aaron Vladimir",
        lastName: "De Castro",
        name: "Aaron Vladimir De Castro",
        email: "avdecastro@batstate-u.edu.ph",
        role: "Proc Staff",
        roleFull: "Procurement Staff",
        department: "—",
        departmentFull: "—",
        status: "Inactive",
        lastLogin: "Apr 30, 2025",
        lastLoginTime: "10:22 AM",
        memberSince: "May 5, 2023",
    },
    {
        id: 6,
        firstName: "Mikaela Anne",
        lastName: "Villanueva",
        name: "Mikaela Anne Villanueva",
        email: "mavillanueva@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "CAS",
        departmentFull: "College of Arts and Sciences",
        status: "Active",
        lastLogin: "May 6, 2025",
        lastLoginTime: "11:15 AM",
        memberSince: "June 10, 2024",
    },
    {
        id: 7,
        firstName: "Kristoffer",
        lastName: "Manalo",
        name: "Kristoffer Manalo",
        email: "kmanalo@batstate-u.edu.ph",
        role: "Proc Staff",
        roleFull: "Procurement Staff",
        department: "—",
        departmentFull: "—",
        status: "Active",
        lastLogin: "May 5, 2025",
        lastLoginTime: "4:30 PM",
        memberSince: "July 1, 2024",
    },
    {
        id: 8,
        firstName: "Angela Mae",
        lastName: "Reyes",
        name: "Angela Mae Reyes",
        email: "amreyes@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "COED",
        departmentFull: "College of Teacher Education",
        status: "Active",
        lastLogin: "May 4, 2025",
        lastLoginTime: "2:20 PM",
        memberSince: "August 15, 2024",
    },
    {
        id: 9,
        firstName: "Jerico",
        lastName: "Salazar",
        name: "Jerico Salazar",
        email: "jsalazar@batstate-u.edu.ph",
        role: "Proc Staff",
        roleFull: "Procurement Staff",
        department: "—",
        departmentFull: "—",
        status: "Active",
        lastLogin: "May 3, 2025",
        lastLoginTime: "9:45 AM",
        memberSince: "September 9, 2024",
    },
    {
        id: 10,
        firstName: "Bianca",
        lastName: "Fernandez",
        name: "Bianca Fernandez",
        email: "bfernandez@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "CAFENR",
        departmentFull: "College of Agriculture, Forestry, Environment and Natural Resources",
        status: "Active",
        lastLogin: "May 2, 2025",
        lastLoginTime: "1:00 PM",
        memberSince: "October 2, 2024",
    },
    {
        id: 11,
        firstName: "Miguel",
        lastName: "Torres",
        name: "Miguel Torres",
        email: "mtorres@batstate-u.edu.ph",
        role: "Proc Staff",
        roleFull: "Procurement Staff",
        department: "—",
        departmentFull: "—",
        status: "Inactive",
        lastLogin: "Apr 20, 2025",
        lastLoginTime: "3:15 PM",
        memberSince: "November 11, 2023",
    },
    {
        id: 12,
        firstName: "Trisha",
        lastName: "Gonzales",
        name: "Trisha Gonzales",
        email: "tgonzales@batstate-u.edu.ph",
        role: "Dept User",
        roleFull: "Department User",
        department: "CICS",
        departmentFull: "College of Informatics and Computing Sciences",
        status: "Active",
        lastLogin: "May 1, 2025",
        lastLoginTime: "10:05 AM",
        memberSince: "December 5, 2024",
    },
];

const roleStyles = {
    "DEPARTMENT_HEAD": { bg: "#E7F1FF", color: "#0D6EFD" },
    "PROCUREMENT_STAFF": { bg: "#FFF3CD", color: "#8A6D00" },
    "PROCUREMENT_HEAD": { bg: "#FFF3CD", color: "#8A6D00" },
    "BAC_MEMBER": { bg: "#ffcdfe", color: "#8a0088" },
    "SUPPLIER": { bg: "#cdffcf", color: "#008a0e" },
    "TENANT_ADMIN": { bg: "#a2a2a2", color: "#191919" },
};

const statusStyles = {
    Active: { bg: "#E6F4EA", color: "#1E7E34" },
    Inactive: { bg: "#F8D7DA", color: "#B02A37" },
};

const roleOptions = ["All roles", "Dept User", "Proc Staff"];
const statusOptions = ["All statuses", "Active", "Inactive"];

const PAGE_SIZE = 10;

const iconBtnStyle = {
    border: "1.5px solid #8B0000",
    backgroundColor: "#fff",
    width: "36px",
    height: "36px",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "8px",
    transition: "background-color 0.15s ease",
};

import { getUsers } from "../../../services/tenantSerivce";

const Users = () => {

    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("All roles");
    const [statusFilter, setStatusFilter] = useState("All statuses");
    const [currentPage, setCurrentPage] = useState(1);

    const [loading, setLoading] = useState(true);

    const [viewUser, setViewUser] = useState(null);
    const [editUser, setEditUser] = useState(null);
    const [deactivateUser, setDeactivateUser] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const response = await getUsers();
            if (response.success) { setUsers(response.data); }
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return users.filter((u) => {
            const matchesSearch =
                term.length === 0 ||
                u.name.toLowerCase().includes(term) ||
                u.email.toLowerCase().includes(term);
            const matchesRole = roleFilter === "All roles" || u.role === roleFilter;
            const matchesStatus = statusFilter === "All statuses" || u.status === statusFilter;
            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchTerm, roleFilter, statusFilter]);

    const pageCount = Math.max(Math.ceil(filteredUsers.length / PAGE_SIZE), 1);
    const safePage = Math.min(currentPage, pageCount);

    const paginatedUsers = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredUsers.slice(start, start + PAGE_SIZE);
    }, [filteredUsers, safePage]);

    const handleFilterChange = (setter) => (value) => {
        setter(value);
        setCurrentPage(1);
    };

    const activeCount = users.filter((u) => u.is_active === true).length;
    const inactiveCount = users.filter((u) => u.is_active === false).length;

    const handleCreateUser = (newUser) => {
        setUsers((prev) => [
            {
                id: prev.length + 1,
                ...newUser,
                name: `${newUser.firstName} ${newUser.lastName}`,
                status: "Active",
                lastLogin: "—",
                lastLoginTime: "",
                memberSince: new Date().toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                }),
            },
            ...prev,
        ]);
        setShowCreateModal(false);
        setCurrentPage(1);
    };

    const handleSaveEdit = (updatedUser) => {
        setUsers((prev) =>
            prev.map((u) =>
                u.id === updatedUser.id
                    ? { ...u, ...updatedUser, name: `${updatedUser.firstName} ${updatedUser.lastName}` }
                    : u
            )
        );
        setEditUser(null);
    };

    const handleConfirmDeactivate = (userId) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === userId ? { ...u, status: "Inactive" } : u))
        );
        setDeactivateUser(null);
    };

    const handleActivate = (userId) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === userId ? { ...u, is_active: true } : u))
        );
    };

    return (
        <TenantAdminLayout>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <PageHeader
                    title="User Management"
                    subtitle="Manage tenant users and permissions"
                />
                <button
                    className="btn d-flex align-items-center gap-2 justify-content-center"
                    style={{ backgroundColor: "#8B0000", color: "#fff", whiteSpace: "nowrap" }}
                    onClick={() => setShowCreateModal(true)}
                >
                    <PlusIcon /> Add User
                </button>
            </div>

            <div className="mb-4">
                <div className="d-flex flex-column flex-md-row gap-2">  
                    <div className="input-group" style={{ flex: "0 0 70%" }}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search name or email"
                            value={searchTerm}
                            onChange={(e) => handleFilterChange(setSearchTerm)(e.target.value)}
                        />
                        <span className="input-group-text bg-white border-start-0">
                            <SearchIcon />
                        </span>
                    </div>
                    <div className="d-flex gap-2" style={{ flex: "0 0 30%" }}>
                        <select
                            className="form-select"
                            value={roleFilter}
                            onChange={(e) => handleFilterChange(setRoleFilter)(e.target.value)}
                        >
                            {roleOptions.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(e) => handleFilterChange(setStatusFilter)(e.target.value)}
                        >
                            {statusOptions.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm">
                <div className="card-body p-0">
                    <div className="d-flex justify-content-between align-items-center px-3 py-3">
                        <h6 className="mb-0 fw-bold" style={{ color: "#8B0000", fontSize: "1.1rem" }}>
                            All System Users
                        </h6>
                        <div className="d-flex gap-2">
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{ backgroundColor: "#E6F4EA", color: "#1E7E34", fontWeight: 600 }}
                            >
                                {activeCount} Active
                            </span>
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{ backgroundColor: "#F8D7DA", color: "#B02A37", fontWeight: 600 }}
                            >
                                {inactiveCount} Deactivated
                            </span>
                        </div>
                    </div>

                    {loading ? (

                        <div style={styles.emptyState}>
                            Loading users...
                        </div>

                    ) : filteredUsers.length === 0 ? (

                        <div style={styles.emptyState}>
                            No users found.
                        </div>

                    ) : (

                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Name</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Email</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Role</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Last Login</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center px-4 text-white" style={{ backgroundColor: "#8B0000" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedUsers.length > 0 ? (
                                    paginatedUsers.map((u) => {
                                        const isInactive = u.status === "Inactive";
                                        const textStyle = isInactive ? { color: "#adb5bd" } : {};

                                        const fullName = `${u.first_name} ${u.last_name}`;
                                        console.log(fullName);
                                        return (
                                            <tr
                                                key={u.id}
                                                style={isInactive ? { backgroundColor: "#f7f7f8" } : {}}
                                            >
                                                <td className="ps-3 fw-bold" style={textStyle}>{fullName || "-"}</td>
                                                <td style={textStyle} className={isInactive ? "" : "text-muted"}>{u.email}</td>
                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: roleStyles[u.role]?.bg,
                                                            color: roleStyles[u.role]?.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                            opacity: isInactive ? 0.6 : 1,
                                                        }}
                                                    >
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td style={textStyle}>{u.department_name || "-"}</td>
                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: statusStyles[u.is_active ? "Active" : "Inactive"]?.bg,
                                                            color: statusStyles[u.is_active ? "Active" : "Inactive"]?.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {u.is_active ? "Active" : "Inactive"}
                                                    </span>
                                                </td>
                                                <td style={textStyle} className={u.is_active[false] ? "" : "text-muted"}>{u.last_login || "-"}</td>
                                                <td className="px-4">
                                                    <div className="d-flex gap-2 justify-content-center">
                                                        <button
                                                            className="btn btn-sm"
                                                            style={iconBtnStyle}
                                                            title="View"
                                                            onClick={() => setViewUser(u)}
                                                        >
                                                            <EyeIcon />
                                                        </button>
                                                        <button
                                                            className="btn btn-sm"
                                                            style={iconBtnStyle}
                                                            title="Edit"
                                                            onClick={() => setEditUser(u)}
                                                        >
                                                            <EditIcon />
                                                        </button>
                                                        {u.status === "Active" ? (
                                                            <button
                                                                className="btn btn-sm"
                                                                style={iconBtnStyle}
                                                                title="Deactivate"
                                                                onClick={() => setDeactivateUser(u)}
                                                            >
                                                                <DeactivateIcon />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="btn btn-sm"
                                                                style={iconBtnStyle}
                                                                title="Activate"
                                                                onClick={() => handleActivate(u.id)}
                                                            >
                                                                <ActivateIcon />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center py-4 text-muted">
                                            No users match your current filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                    )}

                    <div className="d-flex justify-content-between align-items-center px-3 py-3">
                        <span className="small text-muted">
                            Showing {filteredUsers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}-{Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of {filteredUsers.length} users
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
            </div>

            <ViewUserModal
                show={!!viewUser}
                user={viewUser}
                onClose={() => setViewUser(null)}
                onEdit={(u) => {
                    setViewUser(null);
                    setEditUser(u);
                }}
                onDeactivate={(u) => {
                    setViewUser(null);
                    setDeactivateUser(u);
                }}
            />

            <EditUserModal
                show={!!editUser}
                user={editUser}
                onClose={() => setEditUser(null)}
                onSave={handleSaveEdit}
            />

            <DeactivateAccountModal
                show={!!deactivateUser}
                user={deactivateUser}
                onClose={() => setDeactivateUser(null)}
                onConfirm={handleConfirmDeactivate}
            />

            <CreateUserModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onCreate={handleCreateUser}
            />
        </TenantAdminLayout >
    );
};

const styles = {
    emptyState: {
        padding: "60px 20px",
        textAlign: "center",
        color: "#9CA3AF",
        fontSize: "12px",
    },
}

export default Users;


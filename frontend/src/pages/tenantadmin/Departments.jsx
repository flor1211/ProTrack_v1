    import { useMemo, useState } from "react";
    import TenantAdminLayout from "../../layouts/TenantAdminLayout";
    import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";
    import ViewDepartmentModal from "../../components/tenantadmin/ViewDepartmentModal";
    import EditDepartmentModal from "../../components/tenantadmin/EditDepartmentModal";
    import DeactivateAccDepartmentModal from "../../components/tenantadmin/DeactivateAccDepartmentModal";
    import CreateDepartmentModal from "../../components/tenantadmin/CreateDepartmentModal";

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

    export const formatCurrency = (num) =>
        `₱${Number(num || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const initialDepartments = [
        {
            id: 1,
            code: "CICS",
            name: "College of Informatics and Computing Sciences",
            head: "Mr. Florencio Jr. Rosales",
            budgetAllocation: 500000,
            budgetUsed: 340000,
            activeUsers: 12,
            totalPRs: 18,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 2,
            code: "COE",
            name: "College of Engineering",
            head: "Ms. John Pauleen Delas Alas",
            budgetAllocation: 420000,
            budgetUsed: 252000,
            activeUsers: 9,
            totalPRs: 15,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 3,
            code: "CBA",
            name: "College of Business Administration",
            head: "Mr. Ryan Paul Palas",
            budgetAllocation: 210000,
            budgetUsed: 120000,
            activeUsers: 7,
            totalPRs: 10,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 4,
            code: "CAHS",
            name: "College of Allied Health Sciences",
            head: "Ms. Colleen Mhearl Perez",
            budgetAllocation: 175000,
            budgetUsed: 89250,
            activeUsers: 5,
            totalPRs: 8,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 5,
            code: "CAS",
            name: "College of Arts and Sciences",
            head: "Ms. Mikaela Anne Villanueva",
            budgetAllocation: 300000,
            budgetUsed: 201000,
            activeUsers: 10,
            totalPRs: 14,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 6,
            code: "COED",
            name: "College of Teacher Education",
            head: "Ms. Angela Mae Reyes",
            budgetAllocation: 250000,
            budgetUsed: 100000,
            activeUsers: 6,
            totalPRs: 9,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 7,
            code: "CAFENR",
            name: "College of Agriculture, Forestry, Environment and Natural Resources",
            head: "Ms. Bianca Fernandez",
            budgetAllocation: 190000,
            budgetUsed: 95000,
            activeUsers: 4,
            totalPRs: 6,
            status: "Inactive",
            fiscalYear: "2025",
        },
        {
            id: 8,
            code: "CIT",
            name: "College of Industrial Technology",
            head: "Mr. Kristoffer Manalo",
            budgetAllocation: 220000,
            budgetUsed: 129800,
            activeUsers: 8,
            totalPRs: 11,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 9,
            code: "CON",
            name: "College of Nursing",
            head: "Ms. Trisha Gonzales",
            budgetAllocation: 260000,
            budgetUsed: 150800,
            activeUsers: 7,
            totalPRs: 12,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 10,
            code: "CAL",
            name: "College of Accountancy",
            head: "Mr. Miguel Torres",
            budgetAllocation: 180000,
            budgetUsed: 59400,
            activeUsers: 3,
            totalPRs: 4,
            status: "Inactive",
            fiscalYear: "2025",
        },
        {
            id: 11,
            code: "CAFA",
            name: "College of Architecture and Fine Arts",
            head: "Mr. Jerico Salazar",
            budgetAllocation: 200000,
            budgetUsed: 110000,
            activeUsers: 5,
            totalPRs: 7,
            status: "Active",
            fiscalYear: "2025",
        },
        {
            id: 12,
            code: "CSSP",
            name: "College of Social Sciences and Philosophy",
            head: "Ms. Aaron Vladimir De Castro",
            budgetAllocation: 230000,
            budgetUsed: 140300,
            activeUsers: 6,
            totalPRs: 9,
            status: "Active",
            fiscalYear: "2025",
        },
    ];

    const statusStyles = {
        Active: { bg: "#E6F4EA", color: "#1E7E34" },
        Inactive: { bg: "#F8D7DA", color: "#B02A37" },
    };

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

    const Department = () => {
        const [departments, setDepartments] = useState(initialDepartments);
        const [searchTerm, setSearchTerm] = useState("");
        const [statusFilter, setStatusFilter] = useState("All statuses");
        const [currentPage, setCurrentPage] = useState(1);

        const [viewDepartment, setViewDepartment] = useState(null);
        const [editDepartment, setEditDepartment] = useState(null);
        const [deactivateDepartment, setDeactivateDepartment] = useState(null);
        const [showCreateModal, setShowCreateModal] = useState(false);

        const filteredDepartments = useMemo(() => {
            const term = searchTerm.trim().toLowerCase();
            return departments.filter((d) => {
                const matchesSearch =
                    term.length === 0 ||
                    d.name.toLowerCase().includes(term) ||
                    d.code.toLowerCase().includes(term) ||
                    d.head.toLowerCase().includes(term);
                const matchesStatus = statusFilter === "All statuses" || d.status === statusFilter;
                return matchesSearch && matchesStatus;
            });
        }, [departments, searchTerm, statusFilter]);

        const pageCount = Math.max(Math.ceil(filteredDepartments.length / PAGE_SIZE), 1);
        const safePage = Math.min(currentPage, pageCount);

        const paginatedDepartments = useMemo(() => {
            const start = (safePage - 1) * PAGE_SIZE;
            return filteredDepartments.slice(start, start + PAGE_SIZE);
        }, [filteredDepartments, safePage]);

        const handleFilterChange = (setter) => (value) => {
            setter(value);
            setCurrentPage(1);
        };

        const activeCount = departments.filter((d) => d.status === "Active").length;

        const handleCreateDepartment = (newDepartment) => {
            setDepartments((prev) => [
                {
                    id: prev.length + 1,
                    ...newDepartment,
                    budgetUsed: 0,
                    activeUsers: 0,
                    totalPRs: 0,
                    status: newDepartment.status || "Active",
                },
                ...prev,
            ]);
            setShowCreateModal(false);
            setCurrentPage(1);
        };

        const handleSaveEdit = (updatedDepartment) => {
            setDepartments((prev) =>
                prev.map((d) => (d.id === updatedDepartment.id ? { ...d, ...updatedDepartment } : d))
            );
            setEditDepartment(null);
        };

        const handleConfirmDeactivate = (departmentId) => {
            setDepartments((prev) =>
                prev.map((d) => (d.id === departmentId ? { ...d, status: "Inactive" } : d))
            );
            setDeactivateDepartment(null);
        };

        const handleActivate = (departmentId) => {
            setDepartments((prev) =>
                prev.map((d) => (d.id === departmentId ? { ...d, status: "Active" } : d))
            );
        };

        return (
            <TenantAdminLayout>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                    <PageHeader
                        title="Department Management"
                        subtitle="Manage requesting departments, budgets, and heads"
                    />
                    <button
                        className="btn d-flex align-items-center gap-2 justify-content-center"
                        style={{ backgroundColor: "#8B0000", color: "#fff", whiteSpace: "nowrap" }}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <PlusIcon /> Add Department
                    </button>
                </div>

                <div className="mb-4">
                    <div className="d-flex flex-column flex-md-row gap-2">
                        <div className="input-group" style={{ flex: "0 0 70%" }}>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search department..."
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
                                Department List
                            </h6>
                            <div className="d-flex gap-2">
                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{ backgroundColor: "#E6F4EA", color: "#1E7E34", fontWeight: 600 }}
                                >
                                    {activeCount} Active
                                </span>
                            </div>
                        </div>

                        <table className="table align-middle mb-0">
                            <colgroup>
                                <col style={{ width: "9%" }} />
                                <col style={{ width: "30%" }} />
                                <col style={{ width: "20%" }} />
                                <col style={{ width: "16%" }} />
                                <col style={{ width: "8%" }} />
                                <col style={{ width: "7%" }} />
                                <col style={{ width: "10%" }} />
                            </colgroup>
                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Code</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Department Name</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Head</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Budget Allocation</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Users</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-center px-4 text-white" style={{ backgroundColor: "#8B0000" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedDepartments.length > 0 ? (
                                    paginatedDepartments.map((d) => {
                                        const isInactive = d.status === "Inactive";
                                        const textStyle = isInactive ? { color: "#adb5bd" } : {};
                                        return (
                                            <tr
                                                key={d.id}
                                                style={isInactive ? { backgroundColor: "#f7f7f8" } : {}}
                                            >
                                                <td className="ps-3 fw-bold" style={isInactive ? textStyle : { color: "#8A6D00" }}>{d.code}</td>
                                                <td style={textStyle} className={isInactive ? "" : "fw-semibold"}>{d.name}</td>
                                                <td style={textStyle} className={isInactive ? "" : "text-muted"}>{d.head}</td>
                                                <td style={textStyle} className={isInactive ? "" : "fw-semibold"}>{formatCurrency(d.budgetAllocation)}</td>
                                                <td style={textStyle}>{d.activeUsers} users</td>
                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: statusStyles[d.status]?.bg,
                                                            color: statusStyles[d.status]?.color,
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {d.status}
                                                    </span>
                                                </td>
                                                <td className="px-4">
                                                    <div className="d-flex gap-2 justify-content-center">
                                                        <button
                                                            className="btn btn-sm"
                                                            style={iconBtnStyle}
                                                            title="View"
                                                            onClick={() => setViewDepartment(d)}
                                                        >
                                                            <EyeIcon />
                                                        </button>
                                                        <button
                                                            className="btn btn-sm"
                                                            style={iconBtnStyle}
                                                            title="Edit"
                                                            onClick={() => setEditDepartment(d)}
                                                        >
                                                            <EditIcon />
                                                        </button>
                                                        {d.status === "Active" ? (
                                                            <button
                                                                className="btn btn-sm"
                                                                style={iconBtnStyle}
                                                                title="Deactivate"
                                                                onClick={() => setDeactivateDepartment(d)}
                                                            >
                                                                <DeactivateIcon />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="btn btn-sm"
                                                                style={iconBtnStyle}
                                                                title="Activate"
                                                                onClick={() => handleActivate(d.id)}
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
                                            No departments match your current filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        <div className="d-flex justify-content-between align-items-center px-3 py-3">
                            <span className="small text-muted">
                                Showing {filteredDepartments.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}-{Math.min(safePage * PAGE_SIZE, filteredDepartments.length)} of {filteredDepartments.length} departments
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

                <ViewDepartmentModal
                    show={!!viewDepartment}
                    department={viewDepartment}
                    onClose={() => setViewDepartment(null)}
                    onEdit={(d) => {
                        setViewDepartment(null);
                        setEditDepartment(d);
                    }}
                    onDeactivate={(d) => {
                        setViewDepartment(null);
                        setDeactivateDepartment(d);
                    }}
                />

                <EditDepartmentModal
                    show={!!editDepartment}
                    department={editDepartment}
                    onClose={() => setEditDepartment(null)}
                    onSave={handleSaveEdit}
                />

                <DeactivateAccDepartmentModal
                    show={!!deactivateDepartment}
                    department={deactivateDepartment}
                    onClose={() => setDeactivateDepartment(null)}
                    onConfirm={handleConfirmDeactivate}
                />

                <CreateDepartmentModal
                    show={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    onCreate={handleCreateDepartment}
                />
            </TenantAdminLayout>
        );
    };

    export default Department;
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";
import { getSuppliers, inviteSupplier } from "../../../services/procurementSupplierService";

import InviteSupplierModal from "../../../components/procurement/modals/InviteSupplierModal";
import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens (same as the RFQ pages) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const ITEMS_PER_PAGE = 10;

/* ---------- Status palettes (same pill colors as the RFQ pages) ---------- */
const complianceColors = {
    VERIFIED: { bg: "#E6F4EA", color: "#1E7E34" },
    PENDING: { bg: "#FFF3CD", color: "#8A6D00" },
};

const accountColors = {
    ACTIVE: { bg: "#E6F4EA", color: "#1E7E34" },
    INACTIVE: { bg: "#FCE6E6", color: "#C0392B" },
    UNKNOWN: { bg: "#FFF3CD", color: "#8A6D00" },
};

const getPillColors = (map, key) =>
    map[key] || { bg: "#FFF3CD", color: "#8A6D00" };

const labelize = (value) => String(value || "-").replaceAll("_", " ");

const getAccountStatus = (supplier) =>
    supplier.is_active === true
        ? "ACTIVE"
        : supplier.is_active === false
            ? "INACTIVE"
            : "UNKNOWN";

const styles = {
    /* ---------- Header row (title + invite button) ---------- */
    headerRow: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        flexWrap: "wrap",
    },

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
    /* Every action button: red background, white text / icon */
    primaryBtn: {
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
        flexShrink: 0,
    },
};

/* ---------- Icons (inline SVG, same style as the RFQ pages) ---------- */
const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconShieldCheck = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9 12l2 2 4-4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M12 7v5l3.5 2" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

const IconPlus = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Shared components ---------- */
const StatCard = ({ icon, label, value, subtext }) => (
    <div style={styles.statCard}>
        <div style={styles.statHeader}>
            {icon}
            <p style={styles.statLabel}>{label}</p>
        </div>
        <div style={styles.statValueRow}>
            <p style={styles.statValue}>{value}</p>
            <p style={styles.statSubtext}>{subtext}</p>
        </div>
    </div>
);

const StatusBadge = ({ label, colors }) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{
            backgroundColor: colors.bg,
            color: colors.color,
            fontWeight: 600,
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
        }}
    >
        {labelize(label)}
    </span>
);

const Th = ({ children, className = "", width }) => (
    <th
        width={width}
        className={`text-uppercase small fw-semibold py-3 text-nowrap ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}
    >
        {children}
    </th>
);

const Suppliers = () => {
    const { showAlert } = useAlert();
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const [search, setSearch] = useState("");
    const [complianceFilter, setComplianceFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        loadSuppliers();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, complianceFilter, statusFilter]);

    const loadSuppliers = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await getSuppliers();
            const data = response?.data?.data ?? response?.data ?? [];
            setSuppliers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching suppliers:", error);
            setErrorMessage(
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                "Unable to load suppliers. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleInviteSupplier = async (formData) => {
        try {
            await inviteSupplier(formData);
            showAlert({ type: "success", message: "Invitation sent successfully" });
            await loadSuppliers();
        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: error.response?.data?.message || "Failed to invite supplier" });
        }
    };

    /* ---------- KPI stats ---------- */
    const statistics = useMemo(() => {
        const verified = suppliers.filter(
            (supplier) => supplier.verification_status === "VERIFIED"
        ).length;

        return {
            total: suppliers.length,
            verified,
            pending: suppliers.length - verified,
        };
    }, [suppliers]);

    /* ---------- Filtering ---------- */
    const complianceOptions = useMemo(() => {
        const uniqueLabels = Array.from(
            new Set(suppliers.map((supplier) => supplier.verification_status).filter(Boolean))
        );
        return ["ALL", ...uniqueLabels];
    }, [suppliers]);

    const filteredSuppliers = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return suppliers.filter((supplier) => {
            const matchesSearch =
                keyword.length === 0 ||
                supplier.company_name?.toLowerCase().includes(keyword) ||
                supplier.contact_person?.toLowerCase().includes(keyword) ||
                supplier.email?.toLowerCase().includes(keyword);

            const matchesCompliance =
                complianceFilter === "ALL" ||
                supplier.verification_status === complianceFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && supplier.is_active === true) ||
                (statusFilter === "INACTIVE" && supplier.is_active === false);

            return matchesSearch && matchesCompliance && matchesStatus;
        });
    }, [suppliers, search, complianceFilter, statusFilter]);

    /* ---------- Pagination ---------- */
    const pageCount = Math.max(1, Math.ceil(filteredSuppliers.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, pageCount);
    const visibleSuppliers = filteredSuppliers.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );

    /* ---------- Export (CSV of the currently filtered list) ---------- */
    const handleExport = () => {
        if (filteredSuppliers.length === 0) return;

        const headers = ["Company", "Contact Person", "Email", "Compliance", "Profile %", "Documents %", "Status"];

        const rows = filteredSuppliers.map((supplier) => [
            supplier.company_name,
            supplier.contact_person,
            supplier.email,
            supplier.verification_status,
            supplier.profile_completion_percentage,
            supplier.document_completion_percentage,
            getAccountStatus(supplier),
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell ?? ""}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `suppliers-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <ProcurementLayout>

            <div style={styles.headerRow}>
                <ProcurementPageHeader
                    title="Supplier Management"
                    subtitle="Manage supplier accreditation, review submitted documents, and invite new suppliers."
                />

                <button
                    type="button"
                    style={styles.primaryBtn}
                    data-bs-toggle="modal"
                    data-bs-target="#inviteSupplierModal"
                >
                    <IconPlus />
                    Invite Supplier
                </button>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid} className="staff-supplier-kpi-grid">
                <StatCard
                    icon={<IconClipboard />}
                    label="TOTAL SUPPLIERS"
                    value={statistics.total}
                    subtext="All records"
                />
                <StatCard
                    icon={<IconShieldCheck />}
                    label="VERIFIED"
                    value={statistics.verified}
                    subtext="Fully accredited"
                />
                <StatCard
                    icon={<IconClock />}
                    label="PENDING VERIFICATION"
                    value={statistics.pending}
                    subtext="Awaiting review"
                />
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
                        placeholder="Search company, contact, email..."
                        style={styles.searchInput}
                    />
                </div>

                <select
                    value={complianceFilter}
                    onChange={(e) => setComplianceFilter(e.target.value)}
                    style={styles.select}
                >
                    {complianceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt === "ALL" ? "All Compliance" : labelize(opt)}
                        </option>
                    ))}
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

                <button
                    type="button"
                    style={{
                        ...styles.primaryBtn,
                        marginLeft: "auto",
                        opacity: filteredSuppliers.length === 0 ? 0.6 : 1,
                        cursor: filteredSuppliers.length === 0 ? "not-allowed" : "pointer",
                    }}
                    onClick={handleExport}
                    disabled={filteredSuppliers.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            {errorMessage && (
                <div
                    className="alert"
                    role="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {errorMessage}
                    <button
                        type="button"
                        className="btn btn-sm ms-2"
                        onClick={loadSuppliers}
                        style={{ border: "1px solid currentColor", color: "#A42B2B" }}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: CRIMSON }}>Supplier List</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">Company</Th>
                                <Th>Contact Person</Th>
                                <Th>Email</Th>
                                <Th className="text-center">Compliance</Th>
                                <Th className="text-center">Profile</Th>
                                <Th className="text-center">Documents</Th>
                                <Th className="text-center">Status</Th>
                                <Th className="text-center" width="100">Action</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-5">
                                        <div className="spinner-border" style={{ color: CRIMSON }} />
                                    </td>
                                </tr>
                            ) : visibleSuppliers.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-4 text-muted">
                                        No suppliers found.
                                    </td>
                                </tr>
                            ) : (
                                visibleSuppliers.map((supplier) => {
                                    const accountStatus = getAccountStatus(supplier);

                                    return (
                                        <tr key={supplier.id}>

                                            <td className="ps-3 text-nowrap">
                                                <div className="fw-bold">{supplier.company_name || "-"}</div>
                                            </td>

                                            <td>{supplier.contact_person || "-"}</td>

                                            <td>{supplier.email || "-"}</td>

                                            <td className="text-center">
                                                <StatusBadge
                                                    label={supplier.verification_status}
                                                    colors={getPillColors(complianceColors, supplier.verification_status)}
                                                />
                                            </td>

                                            <td className="text-center fw-semibold">
                                                {supplier.profile_completion_percentage ?? 0}%
                                            </td>

                                            <td className="text-center fw-semibold">
                                                {supplier.document_completion_percentage ?? 0}%
                                            </td>

                                            <td className="text-center">
                                                <StatusBadge
                                                    label={accountStatus}
                                                    colors={getPillColors(accountColors, accountStatus)}
                                                />
                                            </td>

                                            <td className="text-center">
                                                <Link
                                                    to={`/staff/suppliers/${supplier.id}`}
                                                    className="btn btn-sm"
                                                    style={{
                                                        backgroundColor: CRIMSON,
                                                        color: "#fff",
                                                        borderRadius: "6px",
                                                        padding: "0.35rem 1.0rem",
                                                        fontSize: "0.8rem",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    VIEW DETAILS
                                                </Link>
                                            </td>

                                        </tr>
                                    );
                                })
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredSuppliers.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(safePage * ITEMS_PER_PAGE, filteredSuppliers.length)} of {filteredSuppliers.length} suppliers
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
                                    style={safePage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON } : {}}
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

            <InviteSupplierModal onSubmit={handleInviteSupplier} tenantTheme />

            <style>{`
                @media (max-width: 1100px) {
                    .staff-supplier-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .staff-supplier-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementLayout>
    );
};

export default Suppliers;

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import ProcurementLayout from '../../../layouts/ProcurementStaffLayout'
import ProcurementPageHeader from '../../../components/procurement/ProcurementPageHeader'
import { getSuppliers, inviteSupplier } from '../../../services/procurementSupplierService'
import { useAlert } from '../../../contexts/useAlert'
import {
    buildXlsxBlob,
    downloadBlob,
    printTableAsPdf,
    XLSX_CELL_STYLE as XF,
} from '../../../utils/listExport'

import InviteSupplierModal from '../../../components/procurement/modals/InviteSupplierModal'

/* ---------- Design tokens (matches Award Recommendation List styling) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- Header row (title + invite button) ---------- */
    headerRow: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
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

    /* ---------- Search / Filter bar (matches Award Recommendation List exactly) ---------- */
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
    inviteBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
        flexShrink: 0,
    },
    exportWrap: {
        marginLeft: "auto",
        position: "relative",
    },
    exportBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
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

    /* ---------- Panel header ---------- */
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
};

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="4" width="12" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 11h6M9 15h6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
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

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const badgeColors = {
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const renderBadge = (label, variant) => {
    const { bg, color } = badgeColors[variant] || badgeColors.dark;
    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: bg,
                color: color,
                fontWeight: 600,
                fontSize: "0.75rem",
                letterSpacing: "0.3px",
            }}
        >
            {label}
        </span>
    );
};

const getComplianceVariant = (status) => {
    if (status === "VERIFIED") return "success";
    if (status === "PENDING") return "warning";
    return "warning";
};

const ITEMS_PER_PAGE = 10;

const Suppliers = () => {

    const { showAlert } = useAlert();
    const [suppliers, setSuppliers] = useState([])

    const [search, setSearch] = useState("");
    const [complianceFilter, setComplianceFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);

    useEffect(() => {

        loadSuppliers()

    }, [])

    useEffect(() => {
        setCurrentPage(1);
    }, [search, complianceFilter, statusFilter]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const loadSuppliers = async () => {

        try {
            const response = await getSuppliers();
            setSuppliers(response.data)
        } catch (error) {
            console.error(error);
        }

    }

    const handleInviteSupplier = async (formData) => {

        try {

            const response = await inviteSupplier(formData);

            showAlert({
                type: "success",
                message: response?.message || "Invitation sent successfully",
            });

            await loadSuppliers();
            return true;

        } catch (error) {

            console.error(error);
            showAlert({
                type: "error",
                message: error.response?.data?.message || "Failed to invite supplier",
            });
            return false;

        }

    };

    const buildExportRows = () =>
        filteredSuppliers.map((supplier) => {
            const compliance = supplier.verification_status || "-";
            const supplierStatus =
                supplier.is_active === true
                    ? "ACTIVE"
                    : supplier.is_active === false
                        ? "INACTIVE"
                        : "UNKNOWN";
            const complianceVariant = getComplianceVariant(supplier.verification_status);
            const statusVariant =
                supplier.is_active === true
                    ? "success"
                    : supplier.is_active === false
                        ? "danger"
                        : "warning";

            return {
                company: supplier.company_name || "-",
                contactPerson: supplier.contact_person || "-",
                email: supplier.email || "-",
                compliance,
                profileCompletion: Number(supplier.profile_completion_percentage || 0),
                documentCompletion: Number(supplier.document_completion_percentage || 0),
                supplierStatus,
                complianceStyle: complianceVariant === "success" ? XF.STATUS_GREEN : XF.STATUS_YELLOW,
                supplierStatusStyle:
                    statusVariant === "success"
                        ? XF.STATUS_GREEN
                        : statusVariant === "danger"
                            ? XF.STATUS_RED
                            : XF.STATUS_YELLOW,
                complianceBadge: {
                    label: compliance,
                    ...(badgeColors[complianceVariant] || badgeColors.dark),
                },
                statusBadge: {
                    label: supplierStatus,
                    ...(badgeColors[statusVariant] || badgeColors.dark),
                },
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "Suppliers",
            columns: [
                { header: "Company", width: 30 },
                { header: "Contact Person", width: 26 },
                { header: "Email", width: 32 },
                { header: "Compliance", width: 18 },
                { header: "Profile %", width: 14 },
                { header: "Documents %", width: 16 },
                { header: "Status", width: 16 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.company },
                { type: "text", style: XF.TEXT, value: row.contactPerson },
                { type: "text", style: XF.TEXT, value: row.email },
                { type: "text", style: row.complianceStyle, value: row.compliance },
                { type: "number", style: XF.TEXT, value: row.profileCompletion },
                { type: "number", style: XF.TEXT, value: row.documentCompletion },
                { type: "text", style: row.supplierStatusStyle, value: row.supplierStatus },
            ]),
        });

        downloadBlob(blob, "suppliers.xlsx");
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "suppliers",
            title: "Suppliers",
            recordCount: `${rows.length} Supplier${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "Company", value: (row) => row.company, emphasis: true },
                { header: "Contact Person", value: (row) => row.contactPerson },
                { header: "Email", value: (row) => row.email },
                { header: "Compliance", value: (row) => row.complianceBadge, align: "center" },
                {
                    header: "Profile %",
                    value: (row) => `${row.profileCompletion}%`,
                    align: "center",
                },
                {
                    header: "Documents %",
                    value: (row) => `${row.documentCompletion}%`,
                    align: "center",
                },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredSuppliers.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export suppliers:", error);
            showAlert({
                type: "error",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    /* ---------- KPI stats ---------- */
    const totalSuppliers = suppliers.length;

    const verifiedSuppliers = suppliers.filter(
        (supplier) => supplier.verification_status === "VERIFIED"
    ).length;

    const pendingVerification = suppliers.filter(
        (supplier) => supplier.verification_status !== "VERIFIED"
    ).length;

    /* ---------- Filtering ---------- */
    const complianceOptions = useMemo(() => {
        const uniqueLabels = Array.from(
            new Set(suppliers.map((supplier) => supplier.verification_status))
        );
        return ["ALL", ...uniqueLabels];
    }, [suppliers]);

    const filteredSuppliers = useMemo(() => {
        const keyword = search.toLowerCase();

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
    const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedSuppliers = filteredSuppliers.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );

    return (

        <ProcurementLayout>

            <div style={styles.headerRow}>

                <ProcurementPageHeader
                    title="Suppliers"
                    subtitle="Manage supplier accreditation"
                />

                <button
                    style={styles.inviteBtn}
                    data-bs-toggle="modal"
                    data-bs-target="#inviteSupplierModal"
                >
                    <IconPlus />
                    Invite Supplier
                </button>

            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>TOTAL SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalSuppliers}</p>
                        <p style={styles.statSubtext}>All records</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconShieldCheck />
                        <p style={styles.statLabel}>VERIFIED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{verifiedSuppliers}</p>
                        <p style={styles.statSubtext}>Fully accredited</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClock />
                        <p style={styles.statLabel}>PENDING VERIFICATION</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{pendingVerification}</p>
                        <p style={styles.statSubtext}>Awaiting review</p>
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
                        placeholder="Search by company, contact, or email..."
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
                            {opt === "ALL" ? "All Compliance" : opt}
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

                <div ref={exportMenuRef} style={styles.exportWrap}>
                    <button
                        type="button"
                        style={styles.exportBtn}
                        onClick={() => setExportOpen((open) => !open)}
                        disabled={filteredSuppliers.length === 0 || exporting}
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

            <div className="border rounded">

                <div style={styles.panelHeader}>
                    <span style={styles.panelTitle}>Supplier List</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Company</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Contact Person</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Email</th>

                                <th className="text-uppercase small fw-semibold py-3  text-center" style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}>Compliance</th>

                                <th className="text-uppercase small fw-semibold py-3  text-center" style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Profile</th>

                                <th className="text-uppercase small fw-semibold py-3  text-center" style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Documents</th>

                                <th className="text-uppercase small fw-semibold py-3  text-center" style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}>Status</th>

                                <th
                                    width="100"
                                    className="text-uppercase small fw-semibold py-3  text-center"
                                    style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)" }}
                                >
                                    Action
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {

                                paginatedSuppliers.length === 0 ?

                                    (
                                        <tr>
                                            <td colSpan="8" className="text-center py-4 text-muted">
                                                No suppliers found.
                                            </td>
                                        </tr>
                                    )

                                    :

                                    paginatedSuppliers.map(

                                        supplier => (

                                            <tr
                                                key={
                                                    supplier.id
                                                }
                                            >

                                                <td className="ps-3" style={{ whiteSpace: "nowrap" }}>
                                                    <strong style={{ color: "#2B2B2B" }}>
                                                        {
                                                            supplier.company_name
                                                        }
                                                    </strong>
                                                </td>

                                                <td>
                                                    {
                                                        supplier.contact_person
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        supplier.email
                                                    }
                                                </td>

                                                <td className="text-center">

                                                    {
                                                        renderBadge(
                                                            supplier.verification_status,
                                                            getComplianceVariant(supplier.verification_status)
                                                        )
                                                    }

                                                </td>

                                                <td className="text-center fw-semibold">
                                                    {
                                                        supplier.profile_completion_percentage
                                                    }%
                                                </td>

                                                <td className="text-center fw-semibold">
                                                    {
                                                        supplier.document_completion_percentage
                                                    }%
                                                </td>

                                                <td className="text-center">

                                                    {
                                                        renderBadge(
                                                            supplier.is_active === true
                                                                ? "ACTIVE"
                                                                : supplier.is_active === false
                                                                    ? "INACTIVE"
                                                                    : "UNKNOWN",
                                                            supplier.is_active === true
                                                                ? "success"
                                                                : supplier.is_active === false
                                                                    ? "danger"
                                                                    : "warning"
                                                        )
                                                    }

                                                </td>

                                                <td className="text-center">

                                                    <Link
                                                        to={`/head/suppliers/${supplier.id}`}
                                                        style={{
                                                            backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)",
                                                            color: "#fff",
                                                            borderRadius: "6px",
                                                            padding: "0.35rem 0.9rem",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 600,
                                                            whiteSpace: "nowrap",
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            textDecoration: "none",
                                                        }}
                                                    >
                                                        View
                                                    </Link>

                                                </td>

                                            </tr>

                                        )
                                    )

                            }

                        </tbody>

                    </table>

                </div>

            </div>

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
                        {Array.from({ length: totalPages }, (_, index) => (
                            <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                <button
                                    className="page-link"
                                    style={safePage === index + 1 ? { backgroundColor: "var(--brand-primary)", color: "var(--brand-primary-foreground)", borderColor: "var(--brand-primary)" } : {}}
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}
                        <li className={`page-item ${safePage === totalPages ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            <InviteSupplierModal
                tenantTheme
                onSubmit={
                    handleInviteSupplier
                }
            />

        </ProcurementLayout>

    );

};

export default Suppliers;

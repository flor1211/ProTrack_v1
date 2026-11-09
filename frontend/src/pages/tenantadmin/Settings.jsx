import { useEffect, useState } from "react";

import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

import EditInstitutionModal from "../../components/tenantadmin/settings/EditInstitutionModal";
import EditTenantAdminProfileModal from "../../components/tenantadmin/settings/EditProfileModal";
import DocumentRequirementModal from "../../components/tenantadmin/settings/DocumentRequirementModal";

import BudgetObjectModal from "../../components/tenantadmin/settings/BudgetObjectModal";
import ProcurementRuleModal from "../../components/tenantadmin/settings/ProcurementRuleModal";
import ItemCategoryModal from "../../components/tenantadmin/settings/ItemCategoryModal";

import {
    Pencil,
    Camera,
    Globe2,
    Mail,
    ShieldCheck,
    AtSign,
    Plus,
} from "lucide-react";

import {
    getInstitutionProfile,
    updateInstitutionProfile,
    uploadTenantLogo,
    deleteTenantLogo,
    updateMyProfile,
    getDocumentRequirements,
    createDocumentRequirement,
    updateDocumentRequirement,

    getProcurementCategories,

    getItemCategories,
    createItemCategory,
    updateItemCategory,

    getBudgetObjects,
    createBudgetObject,
    updateBudgetObject,

    getProcurementRules,
    createProcurementRule,
    updateProcurementRule,

} from "../../services/tenantSerivce";

import { getCurrentUser } from "../../services/authService";

import { DEFAULT_PRIMARY_COLOR, useTenant } from "../../contexts/TenantContext";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const WHITE = "#FFFFFF";

/* Explicit font stack — matches Bootstrap's default so cards, tables,
   and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Reusable pieces ---------- */
const SectionCard = ({ title, action, fill = false, children }) => (
    <div className={`border rounded bg-white ${fill ? "h-100" : "mb-4"}`}>
        <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap px-3 py-3">
            <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
            {action}
        </div>

        {children}
    </div>
);

/* Red button, white text + icon */
const ActionButton = ({ icon, onClick, children }) => (
    <button
        type="button"
        className="settings-red-btn"
        onClick={onClick}
        style={{
            height: "38px",
            borderRadius: "6px",
            border: "none",
            padding: "0 16px",
            fontSize: "14px",
            fontWeight: 600,
            color: "var(--brand-primary-foreground)",
            backgroundColor: CRIMSON,
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
            whiteSpace: "nowrap",
            fontFamily,
        }}
    >
        {icon}
        {children}
    </button>
);

const InfoField = ({ label, icon, cols = "col-md-6", valueColor = "#000000", children }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className="fw-bold d-flex align-items-center gap-2"
            style={{ color: valueColor, wordBreak: "break-word" }}
        >
            {icon}
            {children}
        </div>
    </div>
);

const Spinner = () => (
    <div className="text-center py-5">
        <div className="spinner-border" style={{ color: CRIMSON }} />
    </div>
);

const ErrorBox = ({ children }) => (
    <div
        className="alert mx-3"
        style={{
            backgroundColor: "#FCE6E6",
            border: "1px solid #F1C8C8",
            color: "#A42B2B",
            fontFamily,
        }}
    >
        {children}
    </div>
);

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

/* Table section — same layout as the Fiscal Year pages:
   [ card: title bar + crimson-header table ]  then the footer BELOW the card.
   The header stays visible when empty; 10 rows per page. */
const PAGE_SIZE = 10;

const DataTableSection = ({
    title,
    action,
    loading,
    error,
    columns,
    rows,
    emptyText,
    renderRow,
    label,
}) => {
    const [currentPage, setCurrentPage] = useState(1);

    const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, pageCount);
    const visibleRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    return (
        <div className="mb-4">

            <div className="border rounded bg-white">

                <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap px-3 py-3">
                    <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
                    {action}
                </div>

                {loading ? (
                    <Spinner />
                ) : error ? (
                    <ErrorBox>{error}</ErrorBox>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">

                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    {columns.map((column, index) => (
                                        <Th
                                            key={column}
                                            className={
                                                index === 0
                                                    ? "ps-3"
                                                    : index === columns.length - 1
                                                        ? "text-center pe-3"
                                                        : ""
                                            }
                                        >
                                            {column}
                                        </Th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {visibleRows.length === 0 ? (
                                    <tr>
                                        <td colSpan={columns.length} className="text-center py-4 text-muted">
                                            {emptyText}
                                        </td>
                                    </tr>
                                ) : (
                                    visibleRows.map(renderRow)
                                )}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

            {/* Footer / pagination - below the card, same as FiscalYearList */}
            {!loading && !error && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-muted">
                        Showing {rows.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}-{Math.min(safePage * PAGE_SIZE, rows.length)} of {rows.length} {label}
                    </span>
                    <nav>
                        <ul className="pagination pagination-sm mb-0">
                            <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                >
                                    ‹
                                </button>
                            </li>
                            {Array.from({ length: pageCount }, (_, index) => (
                                <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        style={safePage === index + 1 ? { backgroundColor: CRIMSON, borderColor: CRIMSON, color: "var(--brand-primary-foreground)" } : {}}
                                        onClick={() => setCurrentPage(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            ))}
                            <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}
                                >
                                    ›
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}

        </div>
    );
};

const Pill = ({ on, onLabel, offLabel }) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{
            backgroundColor: on ? "#E6F4EA" : "#EAEAEA",
            color: on ? "#1E7E34" : "#555555",
            fontWeight: 600,
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
        }}
    >
        {on ? onLabel : offLabel}
    </span>
);

const EditButton = ({ onClick }) => (
    <button
        type="button"
        className="btn btn-sm settings-red-btn d-inline-flex align-items-center gap-2"
        onClick={onClick}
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
        <Pencil size={13} />
        EDIT
    </button>
);

const Settings = () => {

    const { updateTenantBranding } = useTenant();

    const [institution, setInstitution] = useState(null);
    const [institutionLoading, setInstitutionLoading] = useState(true);
    const [institutionError, setInstitutionError] = useState("");

    const [adminProfile, setAdminProfile] = useState(null);
    const [adminLoading, setAdminLoading] = useState(true);
    const [adminError, setAdminError] = useState("");

    const [showEditInstitution, setShowEditInstitution] = useState(false);
    const [showEditAdmin, setShowEditAdmin] = useState(false);

    const [documentRequirements, setDocumentRequirements] = useState([]);
    const [documentsLoading, setDocumentsLoading] = useState(true);
    const [documentsError, setDocumentsError] = useState("");

    const [showDocumentModal, setShowDocumentModal] = useState(false);
    const [editingDocument, setEditingDocument] = useState(null);

    const [procurementCategories, setProcurementCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [categoriesError, setCategoriesError] = useState("");

    const [itemCategories, setItemCategories] = useState([]);
    const [itemCategoriesLoading, setItemCategoriesLoading] = useState(true);
    const [itemCategoriesError, setItemCategoriesError] = useState("");
    const [showItemCategoryModal, setShowItemCategoryModal] = useState(false);
    const [editingItemCategory, setEditingItemCategory] = useState(null);

    const [budgetObjects, setBudgetObjects] = useState([]);
    const [budgetObjectsLoading, setBudgetObjectsLoading] = useState(true);
    const [budgetObjectsError, setBudgetObjectsError] = useState("");
    const [showBudgetModal, setShowBudgetModal] = useState(false);
    const [editingBudgetObject, setEditingBudgetObject] = useState(null);

    const [procurementRules, setProcurementRules] = useState([]);
    const [rulesLoading, setRulesLoading] = useState(true);
    const [rulesError, setRulesError] = useState("");
    const [showRuleModal, setShowRuleModal] = useState(false);
    const [editingRule, setEditingRule] = useState(null);

    const loadInstitutionProfile = async () => {
        try {
            setInstitutionLoading(true);
            setInstitutionError("");

            const response = await getInstitutionProfile();

            if (!response?.success) {
                throw new Error(
                    "Failed to load institutional profile."
                );
            }

            setInstitution(response.data);
        } catch (err) {
            console.error("Failed to load institutional profile:", err);

            setInstitutionError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load institutional profile."
            );
        } finally {
            setInstitutionLoading(false);
        }
    };

    const loadAdminProfile = async () => {
        try {
            setAdminLoading(true);
            setAdminError("");

            const response = await getCurrentUser();

            if (!response?.success) {
                throw new Error(
                    "Failed to load administrator profile."
                );
            }

            setAdminProfile(response.user);
        } catch (err) {
            console.error(
                "Failed to load administrator profile:",
                err
            );

            setAdminError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load administrator profile."
            );
        } finally {
            setAdminLoading(false);
        }
    };

    const loadDocumentRequirements = async () => {
        try {
            setDocumentsLoading(true);
            setDocumentsError("");

            const response = await getDocumentRequirements();

            if (!response?.success) {
                throw new Error(
                    "Failed to load document requirements."
                );
            }

            setDocumentRequirements(
                response.data || []
            );
        } catch (err) {
            console.error(
                "Failed to load document requirements:",
                err
            );

            setDocumentsError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load document requirements."
            );
        } finally {
            setDocumentsLoading(false);
        }
    };

    const loadProcurementCategories = async () => {
        try {
            setCategoriesLoading(true);
            setCategoriesError("");

            const response = await getProcurementCategories();

            if (!response?.success) {
                throw new Error(
                    "Failed to load procurement categories."
                );
            }

            setProcurementCategories(response.data || []);
        } catch (err) {
            console.error("Failed to load procurement categories:", err);
            setCategoriesError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load procurement categories."
            );
        } finally {
            setCategoriesLoading(false);
        }
    };

    const loadItemCategories = async () => {
        try {
            setItemCategoriesLoading(true);
            setItemCategoriesError("");

            const response = await getItemCategories();

            if (!response?.success) {
                throw new Error(
                    "Failed to load item categories."
                );
            }

            setItemCategories(response.data || []);

        } catch (err) {
            console.error(
                "Failed to load item categories:",
                err
            );

            setItemCategoriesError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load item categories."
            );

        } finally {
            setItemCategoriesLoading(false);
        }
    };

    const loadBudgetObjects = async () => {
        try {

            setBudgetObjectsLoading(true);
            setBudgetObjectsError("");
            const response = await getBudgetObjects();
            if (!response?.success) {
                throw new Error(
                    "Failed to load budget objects."
                );
            }
            setBudgetObjects(response.data || []);
        } catch (err) {
            console.error("Failed to load budget objects:", err);
            setBudgetObjectsError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load budget objects."
            );
        } finally {
            setBudgetObjectsLoading(false);
        }
    };

    const loadProcurementRules = async () => {
        try {
            setRulesLoading(true);
            setRulesError("");

            const response = await getProcurementRules();
            if (!response?.success) {
                throw new Error(
                    "Failed to load procurement rules."
                );
            }
            setProcurementRules(response.data || []);
        } catch (err) {
            console.error("Failed to load procurement rules:", err);
            setRulesError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load procurement rules."
            );
        } finally {
            setRulesLoading(false);
        }
    };

    useEffect(() => {
        loadInstitutionProfile();
        loadAdminProfile();
        loadDocumentRequirements();
        loadProcurementCategories();
        loadItemCategories();
        loadBudgetObjects();
        loadProcurementRules();
    }, []);

    const getInstitutionInitials = () => {
        if (!institution?.organization_name) {
            return "PT";
        }

        return institution.organization_name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(
                (word) =>
                    word[0]
            )
            .join("")
            .toUpperCase();
    };

    const getAdminInitials = () => {
        if (!adminProfile) {
            return "TA";
        }
        const first = adminProfile.first_name?.charAt(0) || "";
        const last = adminProfile.last_name?.charAt(0) || "";

        return (first + last).toUpperCase() || "TA";
    };

    const getAdminDisplayName = () => {
        if (!adminProfile) {
            return "Tenant Administrator";
        }

        const name = [
            adminProfile.first_name,
            adminProfile.last_name,
        ]
            .filter(Boolean)
            .join(" ");

        return (
            name ||
            adminProfile.username ||
            "Tenant Administrator"
        );
    };

    const formatRole = (role) => {
        if (!role) {
            return "-";
        }

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(
                /\b\w/g,
                (char) =>
                    char.toUpperCase()
            );
    };

    const handleInstitutionSave = async (form) => {
        try {
            const payload = {
                organization_name: form.name?.trim() || "",
                address: form.address?.trim() || "",
                primary_color: form.primaryColor || DEFAULT_PRIMARY_COLOR,
                secondary_color: form.secondaryColor || WHITE,
            };

            const response = await updateInstitutionProfile(payload);

            if (!response?.success) {
                throw new Error(
                    response?.message || "Failed to update institutional profile."
                );
            }

            setInstitution(response.data);
            updateTenantBranding(response.data);

        } catch (err) {
            console.error("Failed to update institutional profile:", err);
            throw err;
        }
    };

    const handleLogoUpload = async (file) => {
        if (!file) return;

        const response = await uploadTenantLogo(file);

        if (!response?.success) {
            throw new Error(
                response?.message ||
                "Failed to upload institution logo."
            );
        }

        const logoUrl = response?.data?.logo_url ?? null;
        setInstitution((current) => current ? {
            ...current,
            logo_url: logoUrl,
        } : current);
        updateTenantBranding({ logo_url: logoUrl });
        return logoUrl;
    };

    const handleLogoDelete = async () => {
        const response = await deleteTenantLogo();

        if (!response?.success) {
            throw new Error(
                response?.message ||
                "Failed to remove institution logo."
            );
        }

        setInstitution((current) => current ? {
            ...current,
            logo_url: null,
        } : current);
        updateTenantBranding({ logo_url: null });
    };

    const handleAdminProfileSave = async (form) => {
        const payload = {
            first_name: form.firstName.trim(),
            last_name: form.lastName.trim(),
            email: form.email.trim(),
            username: form.username.trim(),
        };

        const response = await updateMyProfile(payload);
        if (!response?.success) {
            throw new Error(
                response?.message ||
                "Failed to update administrator profile."
            );
        }
        loadAdminProfile();
    };

    const handleDocumentSave = async (form) => {
        try {
            let response;

            if (editingDocument) {
                response = await updateDocumentRequirement(
                    editingDocument.id,
                    form
                );
            } else {
                response = await createDocumentRequirement(form);
            }

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to save document requirement."
                );
            }

            await loadDocumentRequirements();

            setShowDocumentModal(false);
            setEditingDocument(null);

        } catch (err) {
            console.error(
                "Failed to save document requirement:",
                err
            );

            throw err;
        }
    };

    const handleBudgetObjectSave = async (form) => {
        try {
            let response;
            if (editingBudgetObject) {
                response = await updateBudgetObject(
                    editingBudgetObject.id,
                    form
                );
            } else {
                response = await createBudgetObject(form);
            }

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to save budget object."
                );
            }

            await loadBudgetObjects();

            setShowBudgetModal(false);
            setEditingBudgetObject(null);

        } catch (err) {
            console.error("Failed to save budget object:", err);
            throw err;
        }
    };

    const handleItemCategorySave = async (form) => {
        try {
            let response;

            if (editingItemCategory) {
                response = await updateItemCategory(
                    editingItemCategory.id,
                    form
                );
            } else {
                response = await createItemCategory(form);
            }

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to save item category."
                );
            }

            await loadItemCategories();

            setShowItemCategoryModal(false);
            setEditingItemCategory(null);

        } catch (err) {
            console.error(
                "Failed to save item category:",
                err
            );

            throw err;
        }
    };

    const handleRuleSave = async (form) => {
        try {
            let response;
            if (editingRule) {
                response = await updateProcurementRule(editingRule.id, form);
            } else {
                response = await createProcurementRule(form);
            }

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to save procurement rule."
                );
            }
            await loadProcurementRules();
            setShowRuleModal(false);
            setEditingRule(null);
        } catch (err) {
            console.error("Failed to save procurement rule:", err);
            throw err;
        }
    };

    const formatAmount = (value) =>
        `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

    return (
        <TenantAdminLayout>
            <style>
                {`
                    .tenant-settings-page {
                        font-family: ${fontFamily};
                    }

                    .settings-red-btn:hover {
                        background-color: ${CRIMSON_DARK} !important;
                    }

                    .settings-red-btn:disabled {
                        opacity: 0.65;
                    }
                `}
            </style>

            <div className="tenant-settings-page">

                <PageHeader
                    title="System Settings"
                    subtitle="Manage your institution profile and procurement configuration"
                />

                <div className="row g-4 mb-4">

                    {/* Institutional Profile */}
                    <div className="col-lg-6">
                        <SectionCard
                            fill
                            title="Institutional Profile"
                            action={
                                <ActionButton
                                    icon={<Pencil size={14} />}
                                    onClick={() => setShowEditInstitution(true)}
                                >
                                    Edit
                                </ActionButton>
                            }
                        >
                            {institutionLoading ? (
                                <Spinner />
                            ) : institutionError ? (
                                <ErrorBox>{institutionError}</ErrorBox>
                            ) : !institution ? (
                                <ErrorBox>No institutional profile found.</ErrorBox>
                            ) : (
                                <>
                                    <div className="d-flex align-items-center gap-3 px-4 pb-4 pt-1">

                                        <div
                                            style={{
                                                position: "relative",
                                                width: 80,
                                                height: 80,
                                                minWidth: 80,
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: 80,
                                                    height: 80,
                                                    borderRadius: "50%",
                                                    backgroundColor: "var(--brand-primary-soft)",
                                                    border: `1px solid ${BORDER}`,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    overflow: "hidden",
                                                    boxSizing: "border-box",
                                                }}
                                            >
                                                {institution.logo_url ? (
                                                    <img
                                                        src={institution.logo_url}
                                                        alt="Institution logo"
                                                        style={{
                                                            width: "100%",
                                                            height: "100%",
                                                            objectFit: "contain",
                                                            display: "block",
                                                        }}
                                                    />
                                                ) : (
                                                    <span
                                                        style={{
                                                            color: CRIMSON,
                                                            fontSize: "21px",
                                                            fontWeight: 800,
                                                            fontFamily,
                                                        }}
                                                    >
                                                        {getInstitutionInitials()}
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                className="settings-red-btn"
                                                title="Change institution logo"
                                                onClick={() => {
                                                    console.log(
                                                        "Change institution logo"
                                                    );
                                                }}
                                                style={{
                                                    position: "absolute",
                                                    right: -2,
                                                    bottom: -1,
                                                    width: 27,
                                                    height: 27,
                                                    borderRadius: "50%",
                                                    border: "2px solid #ffffff",
                                                    backgroundColor: CRIMSON,
                                                    color: "#ffffff",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    padding: 0,
                                                    cursor: "pointer",
                                                }}
                                            >
                                                <Camera size={12} />
                                            </button>
                                        </div>

                                        <div style={{ minWidth: 0 }}>

                                            <div
                                                className="fw-bold"
                                                style={{ color: INK, wordBreak: "break-word" }}
                                            >
                                                {institution.organization_name}
                                            </div>

                                            <div
                                                className="small"
                                                style={{ color: MUTED, wordBreak: "break-word" }}
                                            >
                                                {institution.subdomain ||
                                                    "No subdomain configured"}
                                            </div>

                                            <div className="d-flex align-items-center gap-2 flex-wrap mt-2">

                                                <span className="small" style={{ color: MUTED }}>
                                                    Primary colors:
                                                </span>

                                                <span
                                                    className="badge"
                                                    style={{
                                                        backgroundColor: institution.primary_color || DEFAULT_PRIMARY_COLOR,
                                                        color: "#FFFFFF",
                                                        fontFamily: "monospace",
                                                        fontSize: "0.72rem",
                                                    }}
                                                >
                                                    {(institution.primary_color || DEFAULT_PRIMARY_COLOR).toUpperCase()}
                                                </span>

                                                <span className="small" style={{ color: MUTED }}>
                                                    Secondary colors:
                                                </span>

                                                <span
                                                    className="badge"
                                                    style={{
                                                        backgroundColor: institution.secondary_color || "#FFFFFF",
                                                        color:
                                                            institution.secondary_color === "#FFFFFF"
                                                                ? "#343a40"
                                                                : "#FFFFFF",
                                                        border:
                                                            institution.secondary_color === "#FFFFFF"
                                                                ? "1px solid #dee2e6"
                                                                : "none",
                                                        fontFamily: "monospace",
                                                        fontSize: "0.72rem",
                                                    }}
                                                >
                                                    {(
                                                        institution.secondary_color || "#FFFFFF"
                                                    ).toUpperCase()}
                                                </span>

                                            </div>

                                        </div>

                                    </div>

                                    <div className="px-4 pb-4">
                                        <div className="row g-4">

                                            <InfoField label="Address" cols="col-12">
                                                {institution.address || "Not provided"}
                                            </InfoField>

                                            <InfoField label="System name">
                                                ProTrack
                                            </InfoField>

                                            <InfoField label="Tenant domain" valueColor={CRIMSON}>
                                                {institution.subdomain || "Not configured"}
                                            </InfoField>

                                        </div>
                                    </div>
                                </>
                            )}
                        </SectionCard>
                    </div>

                    {/* Tenant Administrator Profile */}
                    <div className="col-lg-6">
                        <SectionCard
                            fill
                            title="Tenant Administrator Profile"
                            action={
                                <ActionButton
                                    icon={<Pencil size={14} />}
                                    onClick={() => setShowEditAdmin(true)}
                                >
                                    Edit Profile
                                </ActionButton>
                            }
                        >
                            {adminLoading ? (
                                <Spinner />
                            ) : adminError ? (
                                <ErrorBox>{adminError}</ErrorBox>
                            ) : !adminProfile ? (
                                <ErrorBox>Administrator profile not found.</ErrorBox>
                            ) : (
                                <>
                                    <div className="d-flex align-items-center gap-3 px-4 pb-4 pt-1">

                                        <div
                                            style={{
                                                width: 80,
                                                height: 80,
                                                minWidth: 80,
                                                borderRadius: "50%",
                                                backgroundColor: CRIMSON,
                                                color: "#FFFFFF",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: "22px",
                                                fontWeight: 800,
                                                border: "4px solid var(--brand-accent-soft)",
                                                boxSizing: "border-box",
                                                fontFamily,
                                            }}
                                        >
                                            {getAdminInitials()}
                                        </div>

                                        <div>
                                            <div
                                                className="fw-bold"
                                                style={{ color: INK, wordBreak: "break-word" }}
                                            >
                                                {getAdminDisplayName()}
                                            </div>

                                            <span
                                                className="badge rounded-pill px-3 py-2 mt-2 d-inline-flex align-items-center gap-1"
                                                style={{
                                                    backgroundColor: "#FBEAEA",
                                                    color: CRIMSON,
                                                    fontWeight: 600,
                                                    fontSize: "0.75rem",
                                                }}
                                            >
                                                <ShieldCheck size={12} />
                                                {formatRole(adminProfile.role)}
                                            </span>
                                        </div>

                                    </div>

                                    <div className="px-4 pb-4">
                                        <div className="row g-4">

                                            <InfoField
                                                label="Email address"
                                                icon={<Mail size={14} color={CRIMSON} />}
                                            >
                                                {adminProfile.email || "Not provided"}
                                            </InfoField>

                                            <InfoField
                                                label="Username"
                                                icon={<AtSign size={14} color={CRIMSON} />}
                                            >
                                                {adminProfile.username || "Not provided"}
                                            </InfoField>

                                            <InfoField
                                                label="Role"
                                                icon={<ShieldCheck size={14} color={CRIMSON} />}
                                            >
                                                {formatRole(adminProfile.role)}
                                            </InfoField>

                                            <InfoField
                                                label="Tenant"
                                                icon={<Globe2 size={14} color={CRIMSON} />}
                                            >
                                                {adminProfile.tenant_subdomain || "Not assigned"}
                                            </InfoField>

                                        </div>
                                    </div>
                                </>
                            )}
                        </SectionCard>
                    </div>

                </div>

                {/* Required Documents */}
                <DataTableSection
                    title="Required Documents"
                    action={
                        <ActionButton
                            icon={<Plus size={14} />}
                            onClick={() => {
                                setEditingDocument(null);
                                setShowDocumentModal(true);
                            }}
                        >
                            Add Document
                        </ActionButton>
                    }
                    loading={documentsLoading}
                    error={documentsError}
                            columns={["Document", "Description", "Document No.", "Required?", "Status", "Action"]}
                            rows={documentRequirements}
                            emptyText="No document requirements configured."
                            label="documents"
                            renderRow={(document) => (
                                <tr key={document.id}>

                                    <td className="ps-3 fw-semibold text-nowrap">
                                        {document.name}
                                    </td>

                                    <td style={{ maxWidth: "260px", color: MUTED }}>
                                        {document.description || "-"}
                                    </td>

                                    <td>
                                        {document.document_number_label || "-"}
                                    </td>

                                    <td>
                                        <Pill on={document.is_required} onLabel="Yes" offLabel="Optional" />
                                    </td>

                                    <td>
                                        <Pill on={document.is_active} onLabel="Active" offLabel="Not Active" />
                                    </td>

                                    <td className="text-center pe-3">
                                        <EditButton
                                            onClick={() => {
                                                setEditingDocument(document);
                                                setShowDocumentModal(true);
                                            }}
                                        />
                                    </td>

                                </tr>
                            )}
                        />

                {/* Item Categories */}
                <DataTableSection
                    title="Item Categories"
                    action={
                        <ActionButton
                            icon={<Plus size={14} />}
                            onClick={() => {
                                setEditingItemCategory(null);
                                setShowItemCategoryModal(true);
                            }}
                        >
                            Add Item Category
                        </ActionButton>
                    }
                    loading={itemCategoriesLoading}
                    error={itemCategoriesError}
                            columns={["Procurement Category", "Item Category", "Description", "Status", "Action"]}
                            rows={itemCategories}
                            emptyText="No item categories configured."
                            label="item categories"
                            renderRow={(itemCategory) => (
                                <tr key={itemCategory.id}>

                                    <td className="ps-3 fw-semibold">
                                        {itemCategory.procurement_category_name || "-"}
                                    </td>

                                    <td className="fw-semibold">
                                        {itemCategory.name}
                                    </td>

                                    <td style={{ maxWidth: "260px", color: MUTED }}>
                                        {itemCategory.description || "-"}
                                    </td>

                                    <td>
                                        <Pill on={itemCategory.active} onLabel="Active" offLabel="Inactive" />
                                    </td>

                                    <td className="text-center pe-3">
                                        <EditButton
                                            onClick={() => {
                                                setEditingItemCategory(itemCategory);
                                                setShowItemCategoryModal(true);
                                            }}
                                        />
                                    </td>

                                </tr>
                            )}
                        />

                {/* Budget Objects */}
                <DataTableSection
                    title="Budget Objects"
                    action={
                        <ActionButton
                            icon={<Plus size={14} />}
                            onClick={() => {
                                setEditingBudgetObject(null);
                                setShowBudgetModal(true);
                            }}
                        >
                            Add Budget Object
                        </ActionButton>
                    }
                    loading={budgetObjectsLoading}
                    error={budgetObjectsError}
                            columns={["Code", "Name", "Description", "Status", "Action"]}
                            rows={budgetObjects}
                            emptyText="No budget objects configured."
                            label="budget objects"
                            renderRow={(budgetObject) => (
                                <tr key={budgetObject.id}>

                                    <td className="ps-3 fw-semibold">
                                        {budgetObject.code}
                                    </td>

                                    <td className="fw-semibold">
                                        {budgetObject.name}
                                    </td>

                                    <td style={{ maxWidth: "260px", color: MUTED }}>
                                        {budgetObject.description || "-"}
                                    </td>

                                    <td>
                                        <Pill on={budgetObject.active} onLabel="Active" offLabel="Inactive" />
                                    </td>

                                    <td className="text-center pe-3">
                                        <EditButton
                                            onClick={() => {
                                                setEditingBudgetObject(budgetObject);
                                                setShowBudgetModal(true);
                                            }}
                                        />
                                    </td>

                                </tr>
                            )}
                        />

                {/* Procurement Rules */}
                <DataTableSection
                    title="Procurement Rules"
                    action={
                        <ActionButton
                            icon={<Plus size={14} />}
                            onClick={() => {
                                setEditingRule(null);
                                setShowRuleModal(true);
                            }}
                        >
                            Add Rule
                        </ActionButton>
                    }
                    loading={rulesLoading}
                    error={rulesError}
                            columns={[
                                "Category",
                                "Procurement Method",
                                "Amount Range",
                                "BAC",
                                "Posting",
                                "Bid Security",
                                "Priority",
                                "Status",
                                "Action",
                            ]}
                            rows={procurementRules}
                            emptyText="No procurement rules configured."
                            label="procurement rules"
                            renderRow={(rule) => (
                                <tr key={rule.id}>

                                    <td className="ps-3 fw-semibold">
                                        {rule.procurement_category_name || "-"}
                                    </td>

                                    <td>
                                        <div className="fw-semibold">
                                            {rule.procurement_method || "-"}
                                        </div>

                                        <div
                                            className="small fw-bold text-uppercase"
                                            style={{ color: CRIMSON, letterSpacing: "0.25px", fontSize: "0.68rem" }}
                                        >
                                            {rule.rule_type_display ||
                                                (rule.rule_type === "AMOUNT_AND_CONDITION"
                                                    ? "Amount + Conditions"
                                                    : "Amount Based")}
                                        </div>

                                        {rule.legal_reference && (
                                            <div
                                                className="small"
                                                style={{ color: MUTED, fontSize: "0.7rem", lineHeight: 1.35 }}
                                            >
                                                {rule.legal_reference}
                                            </div>
                                        )}
                                    </td>

                                    <td className="text-nowrap">
                                        {formatAmount(rule.minimum_amount)}
                                        {" - "}
                                        {formatAmount(rule.maximum_amount)}
                                    </td>

                                    <td>
                                        <Pill on={rule.requires_bac} onLabel="Required" offLabel="No" />
                                    </td>

                                    <td>
                                        <Pill on={rule.require_public_posting} onLabel="Required" offLabel="No" />
                                    </td>

                                    <td>
                                        <Pill on={rule.requires_bid_security} onLabel="Required" offLabel="No" />
                                    </td>

                                    <td>
                                        <span
                                            className="badge rounded-pill px-3 py-2"
                                            style={{
                                                backgroundColor: "#EAEAEA",
                                                color: "#555555",
                                                fontWeight: 600,
                                                fontSize: "0.75rem",
                                            }}
                                        >
                                            {rule.priority}
                                        </span>
                                    </td>

                                    <td>
                                        <Pill on={rule.active} onLabel="Active" offLabel="Inactive" />
                                    </td>

                                    <td className="text-center pe-3">
                                        <EditButton
                                            onClick={() => {
                                                setEditingRule(rule);
                                                setShowRuleModal(true);
                                            }}
                                        />
                                    </td>

                                </tr>
                            )}
                        />

            </div>

            <EditInstitutionModal
                open={showEditInstitution}
                initialData={{
                    name: institution?.organization_name || "",
                    address: institution?.address || "",
                    domain: institution?.subdomain || "",
                    primaryColor: institution?.primary_color || DEFAULT_PRIMARY_COLOR,
                    secondaryColor: institution?.secondary_color || WHITE,
                    logoUrl: institution?.logo_url || "",
                }}
                onSave={handleInstitutionSave}
                onLogoUpload={handleLogoUpload}
                onLogoDelete={handleLogoDelete}
                onClose={() => setShowEditInstitution(false)}
            />

            <EditTenantAdminProfileModal
                show={showEditAdmin}
                onHide={() => setShowEditAdmin(false)}
                initialData={{
                    firstName: adminProfile?.first_name || "",
                    lastName: adminProfile?.last_name || "",
                    email: adminProfile?.email || "",
                    username: adminProfile?.username || "",
                    tenantName: institution?.organization_name || "",
                }}
                onSave={handleAdminProfileSave}
            />

            <DocumentRequirementModal
                show={showDocumentModal}
                requirement={editingDocument}
                onClose={() => {
                    setShowDocumentModal(false);
                    setEditingDocument(null);
                }}
                onSave={handleDocumentSave}
            />

            <ItemCategoryModal
                show={showItemCategoryModal}
                category={editingItemCategory}
                procurementCategories={procurementCategories}
                onClose={() => {
                    setShowItemCategoryModal(false);
                    setEditingItemCategory(null);
                }}
                onSave={handleItemCategorySave}
            />

            <BudgetObjectModal
                show={showBudgetModal}
                category={editingBudgetObject}
                onClose={() => {
                    setShowBudgetModal(false);
                    setEditingBudgetObject(null);
                }}
                onSave={handleBudgetObjectSave}
            />

            <ProcurementRuleModal
                show={showRuleModal}
                rule={editingRule}
                procurementCategories={
                    procurementCategories
                }
                onClose={() => {
                    setShowRuleModal(false);
                    setEditingRule(null);
                }}
                onSave={handleRuleSave}
            />


        </TenantAdminLayout>
    );
};

export default Settings;

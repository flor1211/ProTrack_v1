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
    Building2,
    Pencil,
    Camera,
    MapPin,
    Globe2,
    UserRound,
    Mail,
    ShieldCheck,
    AtSign,
    FileText,
    Plus,
    Tag,
    WalletCards,
    Gavel,
} from "lucide-react";

import {
    getInstitutionProfile,
    updateInstitutionProfile,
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

import { uploadTenantLogo } from '../../services/uploadService';

const CRIMSON = "#7A1620";
const CRIMSON_DARK = "#5E1018";
const CRIMSON_LIGHT = "#FBE8EC";

const BORDER = "#E8E1DF";
const MUTED = "#77706D";
const INK = "#292322";
const WHITE = "#FFFFFF";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";


const Settings = () => {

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
                primary_color: form.primaryColor || CRIMSON,
                secondary_color: form.secondaryColor || WHITE,
            };

            const response = await updateInstitutionProfile(payload);

            if (!response?.success) {
                throw new Error(
                    response?.message || "Failed to update institutional profile."
                );
            }

            await loadInstitutionProfile();
            setShowEditInstitution(false);

        } catch (err) {
            console.error("Failed to update institutional profile:", err);
            throw err;
        }
    };

    const handleLogoUpload = async (file) => {
        if (!file) return;

        const logoUrl = await uploadTenantLogo(file);

        const response = await updateInstitutionProfile({
            logo_url: logoUrl,
        });

        if (!response?.success) {
            throw new Error(
                response?.message ||
                "Failed to save institution logo."
            );
        }

        await loadInstitutionProfile();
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

    return (
        <TenantAdminLayout>
            <style>
                {`
                    .tenant-settings-page {
                        font-family: ${fontFamily};
                    }

                    .settings-profile-card {
                        background: #ffffff;
                        border: 1px solid ${BORDER};
                        border-radius: 10px;
                        overflow: hidden;
                        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
                        margin-bottom: 16px;
                        height: 100%;
                    }

                    .settings-card-header {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding: 20px 26px 16px;
                    }

                    .settings-card-title {
                        display: flex;
                        align-items: center;
                        gap: 9px;
                    }

                    .settings-card-title h2 {
                        margin: 0;
                        color: ${CRIMSON};
                        font-size: 16px;
                        font-weight: 700;
                    }

                    .settings-card-icon {
                        color: ${CRIMSON};
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .settings-edit-button {
                        height: 38px;
                        padding: 0 16px;
                        border: none;
                        border-radius: 8px;
                        background: ${CRIMSON};
                        color: #ffffff;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        gap: 7px;
                        font-family: ${fontFamily};
                        font-size: 13px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.15s ease;
                    }

                    .settings-edit-button:hover {
                        background: ${CRIMSON_DARK};
                    }

                    .settings-summary {
                        display: flex;
                        align-items: center;
                        gap: 17px;
                        padding: 0 26px 22px;
                    }

                    .settings-logo-wrapper {
                        position: relative;
                        width: 80px;
                        height: 80px;
                        min-width: 80px;
                    }

                    .settings-institution-logo {
                        width: 80px;
                        height: 80px;
                        border-radius: 50%;
                        background: ${CRIMSON_LIGHT};
                        border: 1px solid #EFDADD;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        overflow: hidden;
                        box-sizing: border-box;
                    }

                    .settings-institution-logo img {
                        width: 100%;
                        height: 100%;
                        object-fit: contain;
                        display: block;
                    }

                    .settings-institution-initials {
                        color: ${CRIMSON};
                        font-size: 21px;
                        font-weight: 800;
                    }

                    .settings-camera-button {
                        position: absolute;
                        right: -2px;
                        bottom: -1px;
                        width: 27px;
                        height: 27px;
                        border-radius: 50%;
                        border: 2px solid #ffffff;
                        background: ${CRIMSON};
                        color: #ffffff;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 0;
                        cursor: pointer;
                    }

                    .settings-summary-info {
                        min-width: 0;
                    }

                    .settings-main-name {
                        color: ${INK};
                        font-size: 16px;
                        font-weight: 700;
                        line-height: 1.35;
                        word-break: break-word;
                    }

                    .settings-secondary-text {
                        color: ${MUTED};
                        font-size: 13px;
                        margin-top: 4px;
                        word-break: break-word;
                    }

                    .settings-color-row {
                        display: flex;
                        align-items: center;
                        gap: 7px;
                        margin-top: 7px;
                    }

                    .settings-color-label {
                        color: ${MUTED};
                        font-size: 12.5px;
                    }

                    .settings-color-badge {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        padding: 4px 9px;
                        border-radius: 6px;
                        color: #ffffff;
                        font-size: 11.5px;
                        font-weight: 700;
                        font-family: monospace;
                    }

                    .settings-details {
                        padding: 0 26px 16px;
                    }

                    .settings-detail-row {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 30px;
                        min-height: 45px;
                        border-top: 1px solid ${BORDER};
                    }

                    .settings-detail-label {
                        color: ${MUTED};
                        font-size: 13.5px;
                        flex-shrink: 0;
                    }

                    .settings-detail-value {
                        color: ${INK};
                        font-size: 13.5px;
                        font-weight: 600;
                        text-align: right;
                        word-break: break-word;
                    }

                    .settings-detail-value.domain {
                        color: ${CRIMSON};
                    }

                    /* Administrator Profile */

                    .admin-profile-summary {
                        display: flex;
                        align-items: center;
                        gap: 17px;
                        padding: 0 26px 22px;
                    }

                    .admin-avatar {
                        width: 80px;
                        height: 80px;
                        min-width: 80px;
                        border-radius: 50%;
                        background: ${CRIMSON};
                        color: #ffffff;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 22px;
                        font-weight: 800;
                        border: 4px solid ${CRIMSON_LIGHT};
                        box-sizing: border-box;
                    }

                    .admin-name {
                        color: ${INK};
                        font-size: 16px;
                        font-weight: 700;
                        line-height: 1.35;
                        word-break: break-word;
                    }

                    .admin-role {
                        display: inline-flex;
                        align-items: center;
                        margin-top: 6px;
                        padding: 4px 9px;
                        border-radius: 6px;
                        background: ${CRIMSON_LIGHT};
                        color: ${CRIMSON};
                        font-size: 11.5px;
                        font-weight: 700;
                    }

                    .admin-details {
                        padding: 0 26px 16px;
                    }

                    .admin-detail-content {
                        display: flex;
                        align-items: center;
                        justify-content: flex-end;
                        gap: 7px;
                        color: ${INK};
                        font-size: 13.5px;
                        font-weight: 600;
                        text-align: right;
                        word-break: break-word;
                    }

                    .admin-detail-content svg {
                        color: ${CRIMSON};
                        flex-shrink: 0;
                    }

                    .settings-loading {
                        min-height: 170px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: ${MUTED};
                        font-size: 13.5px;
                    }

                    .settings-loading-content {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }

                    .settings-spinner {
                        width: 18px;
                        height: 18px;
                        border: 2px solid ${CRIMSON_LIGHT};
                        border-top-color: ${CRIMSON};
                        border-radius: 50%;
                        animation: settingsSpin 0.8s linear infinite;
                    }

                    .settings-error {
                        margin: 0 26px 20px;
                        padding: 13px 15px;
                        border-radius: 9px;
                        background: #FFF1F2;
                        border: 1px solid #F2C7CC;
                        color: #8B1E2B;
                        font-size: 13px;
                        line-height: 1.45;
                    }

                    .settings-not-available {
                        color: ${MUTED};
                        font-weight: 500;
                    }

                    .settings-table-wrapper {
                        width: 100%;
                        overflow-x: auto;
                        padding: 0 26px 20px;
                    }

                    .settings-documents-table {
                        width: 100%;
                        border-collapse: collapse;
                        min-width: 850px;
                        font-family: ${fontFamily};
                    }

                    .settings-documents-table th {
                        padding: 11px 12px;
                        background: #FAF8F7;
                        border-top: 1px solid ${BORDER};
                        border-bottom: 1px solid ${BORDER};
                        color: ${MUTED};
                        font-size: 11.5px;
                        font-weight: 700;
                        text-align: left;
                        white-space: nowrap;
                    }

                    .settings-documents-table td {
                        padding: 13px 12px;
                        border-bottom: 1px solid ${BORDER};
                        color: ${INK};
                        font-size: 12.5px;
                        vertical-align: middle;
                    }

                    .settings-documents-table tbody tr:last-child td {
                        border-bottom: none;
                    }

                    .settings-documents-table tbody tr:hover {
                        background: #FEFCFC;
                    }

                    .document-name {
                        color: ${INK};
                        font-weight: 700;
                        white-space: nowrap;
                    }

                    .document-description {
                        max-width: 240px;
                        color: ${MUTED};
                        line-height: 1.4;
                    }

                    .document-status {
                        display: inline-flex;
                        align-items: center;
                        padding: 4px 8px;
                        border-radius: 6px;
                        font-size: 10.5px;
                        font-weight: 700;
                        white-space: nowrap;
                    }

                    .document-status.required {
                        background: ${CRIMSON_LIGHT};
                        color: ${CRIMSON};
                    }

                    .document-status.optional {
                        background: #F3F3F3;
                        color: ${MUTED};
                    }

                    .document-edit-button {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        gap: 5px;
                        height: 32px;
                        padding: 0 10px;
                        border: 1px solid ${BORDER};
                        border-radius: 6px;
                        background: ${WHITE};
                        color: ${INK};
                        font-size: 11.5px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.15s ease;
                    }

                    .document-edit-button:hover {
                        border-color: ${CRIMSON};
                        color: ${CRIMSON};
                        background: ${CRIMSON_LIGHT};
                    }

                    .settings-table-empty {
                        height: 100px;
                        color: ${MUTED} !important;
                        text-align: center !important;
                    }

                    .rule-amount-range {
                        min-width: 150px;
                        color: ${INK};
                        font-size: 11.5px;
                        white-space: nowrap;
                    }

                    .rule-priority {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        min-width: 24px;
                        height: 24px;
                        padding: 0 6px;
                        border-radius: 6px;
                        background: #F3F3F3;
                        color: ${INK};
                        font-size: 11px;
                        font-weight: 700;
                    }

                    @keyframes settingsSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }

                    @media (max-width: 600px) {
                        .settings-card-header {
                            padding: 18px 18px 15px;
                        }

                        .settings-summary,
                        .admin-profile-summary {
                            padding: 0 18px 20px;
                            align-items: flex-start;
                        }

                        .settings-details,
                        .admin-details {
                            padding: 0 18px 14px;
                        }

                        .settings-detail-row {
                            align-items: flex-start;
                            padding: 12px 0;
                            gap: 15px;
                        }

                        .settings-detail-value,
                        .admin-detail-content {
                            text-align: right;
                        }

                        .settings-card-title h2 {
                            font-size: 15px;
                        }

                        .settings-edit-button {
                            height: 35px;
                            padding: 0 12px;
                        }

                        .admin-profile-summary {
                            flex-direction: row;
                        }

                        .settings-table-wrapper {
                            padding-left: 18px;
                            padding-right: 18px;
                        }
                    }
                `}
            </style>

            <div className="tenant-settings-page">

                <PageHeader
                    title="System Settings"
                    subtitle="Manage your institution profile and procurement configuration"
                />

                <div className="row g-3 mb-3">
                    <div className="col-lg-6">
                        <div className="settings-profile-card">
                            {/* Header */}

                            <div className="settings-card-header">
                                <div className="settings-card-title">
                                    <div className="settings-card-icon">
                                        <Building2
                                            size={17}
                                            strokeWidth={2}
                                        />
                                    </div>

                                    <h2>
                                        Institutional Profile
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    className="settings-edit-button"
                                    onClick={() => setShowEditInstitution(true)}
                                >
                                    <Pencil size={14} />
                                    Edit
                                </button>
                            </div>

                            {institutionLoading ? (
                                <div className="settings-loading">
                                    <div className="settings-loading-content">
                                        <div className="settings-spinner" />
                                        Loading institutional profile...
                                    </div>
                                </div>
                            ) : institutionError ? (
                                <div className="settings-error">
                                    {institutionError}
                                </div>
                            ) : !institution ? (
                                <div className="settings-error">
                                    No institutional profile found.
                                </div>
                            ) : (
                                <>
                                    {/* Institution Summary */}

                                    <div className="settings-summary">
                                        <div className="settings-logo-wrapper">
                                            <div className="settings-institution-logo">
                                                {institution.logo_url ? (
                                                    <img
                                                        src={
                                                            institution.logo_url
                                                        }
                                                        alt="Institution logo"
                                                    />
                                                ) : (
                                                    <span className="settings-institution-initials">
                                                        {getInstitutionInitials()}
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                className="settings-camera-button"
                                                title="Change institution logo"
                                                onClick={() => {
                                                    console.log(
                                                        "Change institution logo"
                                                    );
                                                }}
                                            >
                                                <Camera
                                                    size={12}
                                                />
                                            </button>
                                        </div>

                                        <div className="settings-summary-info">
                                            <div className="settings-main-name">
                                                {
                                                    institution.organization_name
                                                }
                                            </div>

                                            <div className="settings-secondary-text">
                                                {institution.subdomain ||
                                                    "No subdomain configured"}
                                            </div>

                                            <div className="settings-color-row">
                                                <span className="settings-color-label">
                                                    Primary colors:
                                                </span>

                                                <span
                                                    className="settings-color-badge"
                                                    style={{
                                                        backgroundColor: institution.primary_color || CRIMSON,
                                                    }}
                                                >
                                                    {(institution.primary_color || CRIMSON).toUpperCase()}
                                                </span>

                                                <span className="settings-color-label">
                                                    Secondary colors:
                                                </span>

                                                <span
                                                    className="settings-color-badge"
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
                                                    }}
                                                >
                                                    {(
                                                        institution.secondary_color || "#FFFFFF"
                                                    ).toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Institution Details */}

                                    <div className="settings-details">
                                        {/* Address */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                Address
                                            </span>

                                            <span className="settings-detail-value">
                                                {institution.address ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        {/* System Name */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                System name
                                            </span>

                                            <span className="settings-detail-value">
                                                ProTrack
                                            </span>
                                        </div>

                                        {/* Tenant Domain */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                Tenant domain
                                            </span>

                                            <span className="settings-detail-value domain">
                                                {institution.subdomain ||
                                                    "Not configured"}
                                            </span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="col-lg-6">

                        <div className="settings-profile-card">
                            {/* Header */}

                            <div className="settings-card-header">
                                <div className="settings-card-title">
                                    <div className="settings-card-icon">
                                        <UserRound
                                            size={17}
                                            strokeWidth={2}
                                        />
                                    </div>

                                    <h2>
                                        Tenant Administrator Profile
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    className="settings-edit-button"
                                    onClick={() => setShowEditAdmin(true)}
                                >
                                    <Pencil
                                        size={14}
                                    />

                                    Edit Profile
                                </button>
                            </div>

                            {adminLoading ? (
                                <div className="settings-loading">
                                    <div className="settings-loading-content">
                                        <div className="settings-spinner" />
                                        Loading administrator profile...
                                    </div>
                                </div>
                            ) : adminError ? (
                                <div className="settings-error">
                                    {adminError}
                                </div>
                            ) : !adminProfile ? (
                                <div className="settings-error">
                                    Administrator profile not found.
                                </div>
                            ) : (
                                <>
                                    {/* Administrator Summary */}

                                    <div className="admin-profile-summary">
                                        <div className="admin-avatar">
                                            {getAdminInitials()}
                                        </div>

                                        <div>
                                            <div className="admin-name">
                                                {getAdminDisplayName()}
                                            </div>

                                            <div className="admin-role">
                                                <ShieldCheck
                                                    size={12}
                                                    style={{
                                                        marginRight: 5,
                                                    }}
                                                />

                                                {formatRole(
                                                    adminProfile.role
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Administrator Details */}

                                    <div className="admin-details">
                                        {/* Email */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                Email address
                                            </span>

                                            <span className="admin-detail-content">
                                                <Mail
                                                    size={14}
                                                />

                                                {adminProfile.email ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        {/* Username */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                Username
                                            </span>

                                            <span className="admin-detail-content">
                                                <AtSign
                                                    size={14}
                                                />

                                                {adminProfile.username ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        {/* Role */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                Role
                                            </span>

                                            <span className="admin-detail-content">
                                                <ShieldCheck
                                                    size={14}
                                                />

                                                {formatRole(
                                                    adminProfile.role
                                                )}
                                            </span>
                                        </div>

                                        {/* Tenant */}

                                        <div className="settings-detail-row">
                                            <span className="settings-detail-label">
                                                Tenant
                                            </span>

                                            <span className="admin-detail-content">
                                                <Globe2
                                                    size={14}
                                                />

                                                {adminProfile.tenant_subdomain ||
                                                    "Not assigned"}
                                            </span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                </div>

                <div className="settings-profile-card">

                    {/* Header */}
                    <div className="settings-card-header">
                        <div className="settings-card-title">
                            <div className="settings-card-icon">
                                <FileText
                                    size={17}
                                    strokeWidth={2}
                                />
                            </div>

                            <h2>
                                Required Documents
                            </h2>
                        </div>

                        <button
                            type="button"
                            className="settings-edit-button"
                            onClick={() => {
                                setEditingDocument(null);
                                setShowDocumentModal(true);
                            }}
                        >
                            <Plus size={14} />
                            Add Document
                        </button>
                    </div>

                    {documentsLoading ? (
                        <div className="settings-loading">
                            <div className="settings-loading-content">
                                <div className="settings-spinner" />
                                Loading document requirements...
                            </div>
                        </div>
                    ) : documentsError ? (
                        <div className="settings-error">
                            {documentsError}
                        </div>
                    ) : (
                        <div className="settings-table-wrapper">

                            <table className="settings-documents-table">

                                <thead>
                                    <tr>
                                        <th>Document</th>
                                        <th>Description</th>
                                        <th>Document No.</th>
                                        <th>Required?</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {documentRequirements.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="settings-table-empty"
                                            >
                                                No document requirements configured.
                                            </td>
                                        </tr>
                                    ) : (
                                        documentRequirements.map(
                                            (document) => (
                                                <tr key={document.id}>

                                                    <td>
                                                        <div className="document-name">
                                                            {document.name}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="document-description">
                                                            {document.description ||
                                                                "-"}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        {document.document_number_label ||
                                                            "-"}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={
                                                                document.is_required
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {document.is_required
                                                                ? "Yes"
                                                                : "Optional"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={
                                                                document.is_active
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {document.is_active
                                                                ? "Active"
                                                                : "Not Active"}
                                                        </span>
                                                    </td>



                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="document-edit-button"
                                                            onClick={() => {
                                                                setEditingDocument(document);
                                                                setShowDocumentModal(true);
                                                            }}
                                                        >
                                                            <Pencil
                                                                size={14}
                                                            />
                                                            Edit
                                                        </button>
                                                    </td>

                                                </tr>
                                            )
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>
                    )}

                </div>

                <div className="settings-profile-card">

                    <div className="settings-card-header">

                        <div className="settings-card-title">

                            <div className="settings-card-icon">
                                <Tag
                                    size={17}
                                    strokeWidth={2}
                                />
                            </div>

                            <h2>
                                Item Categories
                            </h2>

                        </div>

                        <button
                            type="button"
                            className="settings-edit-button"
                            onClick={() => {
                                setEditingItemCategory(null);
                                setShowItemCategoryModal(true);
                            }}
                        >
                            <Plus size={14} />
                            Add Item Category
                        </button>

                    </div>

                    {itemCategoriesLoading ? (

                        <div className="settings-loading">

                            <div className="settings-loading-content">
                                <div className="settings-spinner" />
                                Loading item categories...
                            </div>

                        </div>

                    ) : itemCategoriesError ? (

                        <div className="settings-error">
                            {itemCategoriesError}
                        </div>

                    ) : (

                        <div className="settings-table-wrapper">

                            <table className="settings-documents-table">

                                <thead>

                                    <tr>
                                        <th>Procurement Category</th>
                                        <th>Item Category</th>
                                        <th>Description</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {itemCategories.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="5"
                                                className="settings-table-empty"
                                            >
                                                No item categories configured.
                                            </td>

                                        </tr>

                                    ) : (

                                        itemCategories.map(
                                            (itemCategory) => (

                                                <tr key={itemCategory.id}>

                                                    <td>
                                                        <div className="document-name">
                                                            {
                                                                itemCategory.procurement_category_name ||
                                                                "-"
                                                            }
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="document-name">
                                                            {itemCategory.name}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="document-description">
                                                            {
                                                                itemCategory.description ||
                                                                "-"
                                                            }
                                                        </div>
                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                itemCategory.active
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {itemCategory.active
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <button
                                                            type="button"
                                                            className="document-edit-button"
                                                            onClick={() => {
                                                                setEditingItemCategory(
                                                                    itemCategory
                                                                );

                                                                setShowItemCategoryModal(
                                                                    true
                                                                );
                                                            }}
                                                        >
                                                            <Pencil
                                                                size={14}
                                                            />
                                                            Edit
                                                        </button>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

                <div className="settings-profile-card">

                    <div className="settings-card-header">

                        <div className="settings-card-title">

                            <div className="settings-card-icon">
                                <WalletCards
                                    size={17}
                                    strokeWidth={2}
                                />
                            </div>

                            <h2>
                                Budget Objects
                            </h2>

                        </div>

                        <button
                            type="button"
                            className="settings-edit-button"
                            onClick={() => {
                                setEditingBudgetObject(null);
                                setShowBudgetModal(true);
                            }}
                        >
                            <Plus size={14} />
                            Add Budget Object
                        </button>

                    </div>

                    {budgetObjectsLoading ? (

                        <div className="settings-loading">

                            <div className="settings-loading-content">
                                <div className="settings-spinner" />
                                Loading budget objects...
                            </div>

                        </div>

                    ) : budgetObjectsError ? (

                        <div className="settings-error">
                            {budgetObjectsError}
                        </div>

                    ) : (

                        <div className="settings-table-wrapper">

                            <table className="settings-documents-table">

                                <thead>

                                    <tr>
                                        <th>Code</th>
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {budgetObjects.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="5"
                                                className="settings-table-empty"
                                            >
                                                No budget objects configured.
                                            </td>

                                        </tr>

                                    ) : (

                                        budgetObjects.map(
                                            (budgetObject) => (

                                                <tr key={budgetObject.id}>

                                                    <td>
                                                        <div className="document-name">
                                                            {budgetObject.code}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="document-name">
                                                            {budgetObject.name}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="document-description">
                                                            {budgetObject.description || "-"}
                                                        </div>
                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                budgetObject.active
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {budgetObject.active
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <button
                                                            type="button"
                                                            className="document-edit-button"
                                                            onClick={() => {
                                                                setEditingBudgetObject(
                                                                    budgetObject
                                                                );

                                                                setShowBudgetModal(
                                                                    true
                                                                );
                                                            }}
                                                        >
                                                            <Pencil
                                                                size={14}
                                                            />
                                                            Edit
                                                        </button>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

                <div className="settings-profile-card">

                    <div className="settings-card-header">

                        <div className="settings-card-title">

                            <div className="settings-card-icon">
                                <Gavel
                                    size={17}
                                    strokeWidth={2}
                                />
                            </div>

                            <h2>
                                Procurement Rules
                            </h2>

                        </div>

                        <button
                            type="button"
                            className="settings-edit-button"
                            onClick={() => {
                                setEditingRule(null);
                                setShowRuleModal(true);
                            }}
                        >
                            <Plus size={14} />
                            Add Rule
                        </button>

                    </div>

                    {rulesLoading ? (

                        <div className="settings-loading">

                            <div className="settings-loading-content">
                                <div className="settings-spinner" />
                                Loading procurement rules...
                            </div>

                        </div>

                    ) : rulesError ? (

                        <div className="settings-error">
                            {rulesError}
                        </div>

                    ) : (

                        <div className="settings-table-wrapper">

                            <table className="settings-documents-table">

                                <thead>

                                    <tr>
                                        <th>Category</th>
                                        <th>Procurement Method</th>
                                        <th>Amount Range</th>
                                        <th>BAC</th>
                                        <th>Posting</th>
                                        <th>Bid Security</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {procurementRules.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="9"
                                                className="settings-table-empty"
                                            >
                                                No procurement rules configured.
                                            </td>

                                        </tr>

                                    ) : (

                                        procurementRules.map(
                                            (rule) => (

                                                <tr key={rule.id}>

                                                    <td>
                                                        <div className="document-name">
                                                            {
                                                                rule.procurement_category_name ||
                                                                "-"
                                                            }
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="document-name">
                                                            {
                                                                rule.procurement_method ||
                                                                "-"
                                                            }
                                                        </div>

                                                        <div
                                                            style={{
                                                                marginTop: "3px",
                                                                fontSize: "10px",
                                                                fontWeight: 700,
                                                                color: CRIMSON,
                                                                textTransform: "uppercase",
                                                                letterSpacing: "0.25px",
                                                            }}
                                                        >
                                                            {
                                                                rule.rule_type_display ||
                                                                (rule.rule_type === "AMOUNT_AND_CONDITION"
                                                                    ? "Amount + Conditions"
                                                                    : "Amount Based")
                                                            }
                                                        </div>

                                                        {rule.legal_reference && (
                                                            <div
                                                                style={{
                                                                    marginTop: "3px",
                                                                    fontSize: "10px",
                                                                    color: MUTED,
                                                                    lineHeight: 1.35,
                                                                }}
                                                            >
                                                                {rule.legal_reference}
                                                            </div>
                                                        )}
                                                    </td>

                                                    <td>
                                                        <div className="rule-amount-range">
                                                            ₱
                                                            {Number(
                                                                rule.minimum_amount
                                                            ).toLocaleString(
                                                                "en-PH",
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                }
                                                            )}

                                                            {" - "}

                                                            ₱
                                                            {Number(
                                                                rule.maximum_amount
                                                            ).toLocaleString(
                                                                "en-PH",
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                }
                                                            )}
                                                        </div>
                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                rule.requires_bac
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {rule.requires_bac
                                                                ? "Required"
                                                                : "No"}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                rule.require_public_posting
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {rule.require_public_posting
                                                                ? "Required"
                                                                : "No"}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                rule.requires_bid_security
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {rule.requires_bid_security
                                                                ? "Required"
                                                                : "No"}
                                                        </span>

                                                    </td>

                                                    <td>
                                                        <span className="rule-priority">
                                                            {rule.priority}
                                                        </span>
                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                rule.active
                                                                    ? "document-status required"
                                                                    : "document-status optional"
                                                            }
                                                        >
                                                            {rule.active
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <button
                                                            type="button"
                                                            className="document-edit-button"
                                                            onClick={() => {

                                                                setEditingRule(
                                                                    rule
                                                                );

                                                                setShowRuleModal(
                                                                    true
                                                                );

                                                            }}
                                                        >
                                                            <Pencil
                                                                size={14}
                                                            />
                                                            Edit
                                                        </button>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            <EditInstitutionModal
                open={showEditInstitution}
                initialData={{
                    name: institution?.organization_name || "",
                    address: institution?.address || "",
                    domain: institution?.subdomain || "",
                    primaryColor: institution?.primary_color || CRIMSON,
                    secondaryColor: institution?.secondary_color || WHITE,
                    logoUrl: institution?.logo_url || "",
                }}
                onSave={handleInstitutionSave}
                onLogoUpload={handleLogoUpload}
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
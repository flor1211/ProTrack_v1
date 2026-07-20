
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";
import EditInstitutionModal from "../../components/tenantadmin/EditInstitutionModal";
import AddDocumentModal from "../../components/tenantadmin/AddDocumentModal";
import EditDocumentModal from "../../components/tenantadmin/EditDocumentModal";
import AddCategoryModal from "../../components/tenantadmin/AddCategoryModal";
import EditCategoryModal from "../../components/tenantadmin/EditCategoryModal";
import {
    Building2,
    Tag,
    FileText,
    SlidersHorizontal,
    Pencil,
    Plus,
    Trash2,
    RotateCcw,
    Clock,
    Bell,
    Mail,
    ShieldCheck,
    Save,
    Camera,
} from "lucide-react";

const maroon = "#7A1620";
const borderColor = "#E8E1DF";
const textMuted = "#8A8482";
const textDark = "#2A2523";

const cardStyle = {
    background: "#fff",
    border: `1px solid ${borderColor}`,
    borderRadius: 10,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
};

const sectionTitleStyle = {
    fontWeight: 700,
    margin: 0,
    color: maroon,
    fontSize: 16,
};

const thStyle = {
    color: "#fff",
    fontSize: 12,
    fontWeight: 600,
    textAlign: "left",
    padding: "10px 24px",
    textTransform: "uppercase",
};

const tdStyle = {
    padding: "12px 24px",
    fontSize: 13.5,
    color: textDark,
};

// --- Mock data (replace with API data once settings endpoints are wired up) ---
const DOCUMENT_TYPES = [
    { id: 1, name: "Business Permit", required: "Mandatory", status: "Active" },
    { id: 2, name: "BIR Cert. of Registration", required: "Mandatory", status: "Active" },
    { id: 3, name: "PhilGEPS Certificate", required: "Mandatory", status: "Active" },
    { id: 4, name: "Omnibus Sworn Statement", required: "Optional", status: "Active" },
];

const PROCUREMENT_CATEGORIES = [
    { id: 1, category: "Office Supplies", code: "200", status: "Active" },
    { id: 2, category: "IT Equipment", code: "221", status: "Active" },
    { id: 3, category: "Janitorial Supplies", code: "215", status: "Active" },
    { id: 4, category: "Furniture & Fixtures", code: "222", status: "Inactive" },
];

// --- Shared pieces ---

function CardShell({ icon, title, action, children, noPadding }) {
    return (
        <div style={{ ...cardStyle, overflow: "hidden", marginBottom: 16 }}>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "20px 24px 16px",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {icon}
                    <h6 style={sectionTitleStyle}>{title}</h6>
                </div>
                {action}
            </div>
            <div style={{ padding: noPadding ? 0 : "0 24px 24px" }}>{children}</div>
        </div>
    );
}

function MaroonButton({ icon, label, onClick, small }) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                height: small ? 34 : 42,
                padding: small ? "0 14px" : "0 24px",
                borderRadius: 8,
                border: "none",
                background: maroon,
                color: "#fff",
                fontWeight: 600,
                fontSize: small ? 13 : 14,
                cursor: "pointer",
            }}
        >
            {icon}
            {label}
        </button>
    );
}

function IconButton({ icon, onClick, title }) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            style={{
                width: 30,
                height: 30,
                borderRadius: 7,
                border: `1px solid ${maroon}`,
                background: "#fff",
                color: maroon,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            {icon}
        </button>
    );
}

function StatusBadge({ status }) {
    const styles = {
        Active: { bg: "#E7F6EE", color: "#1E8E5A" },
        Inactive: { bg: "#FBE8EC", color: "#B02A5B" },
    };
    const s = styles[status] || styles.Active;
    return (
        <span
            style={{
                background: s.bg,
                color: s.color,
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 20,
            }}
        >
            {status.toUpperCase()}
        </span>
    );
}

function RequiredPill({ level }) {
    const isMandatory = level === "Mandatory";
    return (
        <span
            style={{
                background: isMandatory ? "#FBE8EC" : "#F1EEEC",
                color: isMandatory ? "#B02A5B" : textMuted,
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 20,
            }}
        >
            {level.toUpperCase()}
        </span>
    );
}

function Toggle({ checked, onChange }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            style={{
                width: 44,
                height: 24,
                borderRadius: 999,
                border: "none",
                background: checked ? maroon : "#d9d5d0",
                position: "relative",
                cursor: "pointer",
                transition: "background 0.15s",
                flexShrink: 0,
            }}
        >
            <span
                style={{
                    position: "absolute",
                    top: 2,
                    left: checked ? 22 : 2,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
                    transition: "left 0.15s",
                }}
            />
        </button>
    );
}

function PreferenceRow({ icon, title, subtitle, children, isLast }) {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                padding: "16px 0",
                borderBottom: isLast ? "none" : `1px solid ${borderColor}`,
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: 8,
                        background: maroon,
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                    }}
                >
                    {icon}
                </div>
                <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: textDark }}>{title}</div>
                    <div style={{ fontSize: 12.5, color: textMuted, marginTop: 1 }}>{subtitle}</div>
                </div>
            </div>
            {children}
        </div>
    );
}

// Editable preference input:
// - Compact gray box by default (or right after Save)
// - Turns into a white input the instant you click into it or start typing
// - On Save Preferences, the typed value becomes the new saved value and it reverts to gray
function EditablePrefInput({ value, onChange, isDirty, isFocused, onFocus, onBlur }) {
    const isEditing = isFocused || isDirty;
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            style={{
                height: 32,
                width: 96,
                border: `1px solid ${isEditing ? maroon : borderColor}`,
                borderRadius: 6,
                padding: "0 10px",
                fontSize: 13,
                fontWeight: isEditing ? 600 : 400,
                color: isEditing ? textDark : textMuted,
                background: isEditing ? "#fff" : "#F1EEEC",
                outline: "none",
                textAlign: "right",
                transition: "background 0.15s, border-color 0.15s",
            }}
        />
    );
}

const Settings = ({ openModal }) => {
    const navigate = useNavigate();
    const [institutionData, setInstitutionData] = useState({
        name: "Batangas State University – Lipa",
        systemName: "BSU ProTrack",
        address: "Lipa City, Batangas",
        domain: "batstateu-lipa.protrack.ph",
        primaryColor: maroon,
        logoUrl: "",
    });
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [focusLogoUpload, setFocusLogoUpload] = useState(false);
    const [isAddDocumentModalOpen, setIsAddDocumentModalOpen] = useState(false);
    const [isEditDocumentModalOpen, setIsEditDocumentModalOpen] = useState(false);
    const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
    const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [documentTypes, setDocumentTypes] = useState(DOCUMENT_TYPES);
    const [procurementCategories, setProcurementCategories] = useState(PROCUREMENT_CATEGORIES);

    // Live (editable) values
    const [sessionTimeout, setSessionTimeout] = useState("10 minutes");
    const [docExpiryWarning, setDocExpiryWarning] = useState("30 days");

    // Last saved values — what shows once fields go back to gray
    const [savedSessionTimeout, setSavedSessionTimeout] = useState("10 minutes");
    const [savedDocExpiryWarning, setSavedDocExpiryWarning] = useState("30 days");

    // Focus tracking so the box goes white the moment it's clicked
    const [sessionTimeoutFocused, setSessionTimeoutFocused] = useState(false);
    const [docExpiryFocused, setDocExpiryFocused] = useState(false);

    const [emailNotifications, setEmailNotifications] = useState(true);
    const [aiComplianceChecks, setAiComplianceChecks] = useState(true);

    useEffect(() => {
        if (openModal === "add-document") {
            setIsAddDocumentModalOpen(true);
        } else if (openModal === "edit-document") {
            setIsEditDocumentModalOpen(true);
        } else if (openModal === "add-category") {
            setIsAddCategoryModalOpen(true);
        } else if (openModal === "edit-category") {
            setIsEditCategoryModalOpen(true);
        }
    }, [openModal]);

    const goToSettings = () => navigate("/tenantadmin/settings");

    const openModalRoute = (route) => navigate(`/tenantadmin/settings/${route}`);

    const handleSavePreferences = () => {
        setSavedSessionTimeout(sessionTimeout);
        setSavedDocExpiryWarning(docExpiryWarning);
    };

    const handleInstitutionSave = async (form) => {
        setInstitutionData(form);
        return Promise.resolve();
    };

    const handleAddDocument = async (form) => {
        setDocumentTypes((prev) => [
            ...prev,
            {
                id: Date.now(),
                name: form.name,
                required: form.required,
                status: "Active",
                description: form.description,
                formats: form.formats,
            },
        ]);
        return Promise.resolve();
    };

    const handleSaveDocument = async (form) => {
        setDocumentTypes((prev) => prev.map((doc) => (doc.id === form.id ? { ...doc, ...form } : doc)));
        return Promise.resolve();
    };

    const handleDeleteDocument = (doc) => {
        if (window.confirm(`Delete "${doc.name}"? This cannot be undone.`)) {
            setDocumentTypes((prev) => prev.filter((d) => d.id !== doc.id));
        }
    };

    const handleAddCategory = async (form) => {
        setProcurementCategories((prev) => [
            ...prev,
            {
                id: Date.now(),
                category: form.category,
                code: form.code,
                status: "Active",
                description: form.description,
            },
        ]);
        return Promise.resolve();
    };

    const handleSaveCategory = async (form) => {
        setProcurementCategories((prev) =>
            prev.map((cat) => (cat.id === form.id ? { ...cat, ...form } : cat))
        );
        return Promise.resolve();
    };

    const handleDeleteCategory = (cat) => {
        if (window.confirm(`Delete "${cat.category}"? This cannot be undone.`)) {
            setProcurementCategories((prev) => prev.filter((c) => c.id !== cat.id));
        }
    };

    const sessionTimeoutIsDirty = sessionTimeout !== savedSessionTimeout;
    const docExpiryIsDirty = docExpiryWarning !== savedDocExpiryWarning;

    return (
        <TenantAdminLayout>
            <PageHeader
                title="System Settings"
                subtitle="Manage tenant configuration and preferences"
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* LEFT COLUMN */}
                <div>
                    {/* Institution Profile */}
                    <CardShell
                        icon={<Building2 size={16} color={maroon} />}
                        title="Institution Profile"
                        action={
                            <MaroonButton
                                icon={<Pencil size={14} />}
                                label="Edit"
                                small
                                onClick={() => setIsEditModalOpen(true)}
                            />
                        }
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
                            <div
                                style={{
                                    position: "relative",
                                    width: 72,
                                    height: 72,
                                    minWidth: 72,
                                    minHeight: 72,
                                    flex: "0 0 auto",
                                }}
                            >
                                <div
                                    style={{
                                        width: 72,
                                        height: 72,
                                        borderRadius: "50%",
                                        background: "#FBE8EC",
                                        border: `1px solid ${borderColor}`,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontWeight: 700,
                                        fontSize: 18,
                                        color: maroon,
                                        overflow: "hidden",
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {institutionData.logoUrl ? (
                                        <img
                                            src={institutionData.logoUrl}
                                            alt="Institution logo"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                display: "block",
                                            }}
                                        />
                                    ) : (
                                        institutionData.name
                                            .split(" ")
                                            .slice(0, 2)
                                            .map((word) => word[0])
                                            .join("")
                                            .toUpperCase() || "BSU"
                                    )}
                                </div>
                                <button
                                    type="button"
                                    title="Upload logo"
                                    onClick={() => {
                                        setFocusLogoUpload(true);
                                        setIsEditModalOpen(true);
                                    }}
                                    style={{
                                        position: "absolute",
                                        bottom: "-2px",
                                        right: "-2px",
                                        width: 26,
                                        height: 26,
                                        minWidth: 26,
                                        minHeight: 26,
                                        borderRadius: "50%",
                                        background: maroon,
                                        border: "2px solid #fff",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        padding: 0,
                                        boxSizing: "border-box",
                                    }}
                                >
                                    <Camera size={12} color="#fff" />
                                </button>
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: 15.5, color: textDark }}>
                                    {institutionData.name}
                                </div>
                                <div style={{ fontSize: 13, color: textMuted }}>
                                    {institutionData.domain}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                                    <span style={{ fontSize: 12.5, color: textMuted }}>Primary color:</span>
                                    <span
                                        style={{
                                            background: institutionData.primaryColor || maroon,
                                            color: "#fff",
                                            borderRadius: 6,
                                            padding: "2px 8px",
                                            fontSize: 11.5,
                                            fontWeight: 600,
                                        }}
                                    >
                                        {(institutionData.primaryColor || maroon).toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: "10px 0",
                                borderBottom: `1px solid ${borderColor}`,
                            }}
                        >
                            <span style={{ fontSize: 13.5, color: textMuted }}>Address</span>
                            <span style={{ fontSize: 13.5, fontWeight: 600, color: textDark }}>
                                {institutionData.address}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
                            <span style={{ fontSize: 13.5, color: textMuted }}>System name</span>
                            <span style={{ fontSize: 13.5, fontWeight: 600, color: textDark }}>
                                {institutionData.systemName}
                            </span>
                        </div>
                    </CardShell>

                    {/* Document Types */}
                    <CardShell
                        icon={<FileText size={16} color={maroon} />}
                        title="Document Types"
                        action={
                            <MaroonButton
                                icon={<Plus size={14} />}
                                label="Add"
                                small
                                onClick={() => openModalRoute("add-document")}
                            />
                        }
                        noPadding
                    >
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: maroon }}>
                                        <th style={thStyle}>Document</th>
                                        <th style={thStyle}>Required</th>
                                        <th style={thStyle}>Status</th>
                                        <th style={thStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {documentTypes.map((d, i) => (
                                        <tr
                                            key={d.id}
                                            style={{
                                                borderBottom:
                                                    i !== documentTypes.length - 1
                                                        ? `1px solid ${borderColor}`
                                                        : "none",
                                            }}
                                        >
                                            <td style={{ ...tdStyle, fontWeight: 600 }}>{d.name}</td>
                                            <td style={tdStyle}>
                                                <RequiredPill level={d.required} />
                                            </td>
                                            <td style={tdStyle}>
                                                <StatusBadge status={d.status} />
                                            </td>
                                            <td style={tdStyle}>
                                                <div style={{ display: "inline-flex", gap: 6 }}>
                                                    <IconButton
                                                        icon={<Pencil size={14} />}
                                                        title="Edit"
                                                        onClick={() => {
                                                            setSelectedDocument(d);
                                                            openModalRoute("edit-document");
                                                        }}
                                                    />
                                                    <IconButton
                                                        icon={<Trash2 size={14} />}
                                                        title="Delete"
                                                        onClick={() => handleDeleteDocument(d)}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardShell>
                </div>

                {/* RIGHT COLUMN */}
                <div>
                    {/* Procurement Categories */}
                    <CardShell
                        icon={<Tag size={16} color={maroon} />}
                        title="Procurement Categories"
                        action={
                            <MaroonButton
                                icon={<Plus size={14} />}
                                label="Add"
                                small
                                onClick={() => openModalRoute("add-category")}
                            />
                        }
                        noPadding
                    >
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: maroon }}>
                                        <th style={thStyle}>Category</th>
                                        <th style={thStyle}>Object Code</th>
                                        <th style={thStyle}>Status</th>
                                        <th style={thStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {procurementCategories.map((c, i) => (
                                        <tr
                                            key={c.id}
                                            style={{
                                                borderBottom:
                                                    i !== procurementCategories.length - 1
                                                        ? `1px solid ${borderColor}`
                                                        : "none",
                                            }}
                                        >
                                            <td
                                                style={{
                                                    ...tdStyle,
                                                    fontWeight: 600,
                                                    color: c.status === "Inactive" ? textMuted : textDark,
                                                }}
                                            >
                                                {c.category}
                                            </td>
                                            <td style={{ ...tdStyle, fontWeight: 600, color: maroon }}>
                                                {c.code}
                                            </td>
                                            <td style={tdStyle}>
                                                <StatusBadge status={c.status} />
                                            </td>
                                            <td style={tdStyle}>
                                                <div style={{ display: "inline-flex", gap: 6 }}>
                                                    <IconButton
                                                        icon={<Pencil size={14} />}
                                                        title="Edit"
                                                        onClick={() => {
                                                            setSelectedCategory(c);
                                                            openModalRoute("edit-category");
                                                        }}
                                                    />
                                                    <IconButton
                                                        icon={<Trash2 size={14} />}
                                                        title="Delete"
                                                        onClick={() => handleDeleteCategory(c)}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardShell>

                    {/* System Preferences */}
                    <CardShell
                        icon={<SlidersHorizontal size={16} color={maroon} />}
                        title="System Preferences"
                    >
                        <PreferenceRow
                            icon={<Clock size={17} />}
                            title="Session timeout"
                            subtitle="Auto-logout after inactivity"
                        >
                            <EditablePrefInput
                                value={sessionTimeout}
                                onChange={setSessionTimeout}
                                isDirty={sessionTimeoutIsDirty}
                                isFocused={sessionTimeoutFocused}
                                onFocus={() => setSessionTimeoutFocused(true)}
                                onBlur={() => setSessionTimeoutFocused(false)}
                            />
                        </PreferenceRow>

                        <PreferenceRow
                            icon={<Bell size={17} />}
                            title="Doc expiry warning"
                            subtitle="Notify suppliers before expiry"
                        >
                            <EditablePrefInput
                                value={docExpiryWarning}
                                onChange={setDocExpiryWarning}
                                isDirty={docExpiryIsDirty}
                                isFocused={docExpiryFocused}
                                onFocus={() => setDocExpiryFocused(true)}
                                onBlur={() => setDocExpiryFocused(false)}
                            />
                        </PreferenceRow>

                        <PreferenceRow
                            icon={<Mail size={17} />}
                            title="Email notifications"
                            subtitle="Send email alerts to users"
                        >
                            <Toggle checked={emailNotifications} onChange={setEmailNotifications} />
                        </PreferenceRow>

                        <PreferenceRow
                            icon={<ShieldCheck size={17} />}
                            title="AI compliance checks"
                            subtitle="Gemini AI validation on PR items"
                            isLast
                        >
                            <Toggle checked={aiComplianceChecks} onChange={setAiComplianceChecks} />
                        </PreferenceRow>

                        <div style={{ marginTop: 20, display: "flex", justifyContent: "center" }}>
                            <MaroonButton
                                icon={<Save size={15} />}
                                label="Save Preferences"
                                onClick={handleSavePreferences}
                            />
                        </div>
                    </CardShell>
                </div>
            </div>

            <EditInstitutionModal
                open={isEditModalOpen}
                initialData={institutionData}
                focusPhoto={focusLogoUpload}
                onSave={handleInstitutionSave}
                onLogoUpload={() => { }}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setFocusLogoUpload(false);
                    goToSettings();
                }}
            />
            <AddDocumentModal
                open={isAddDocumentModalOpen}
                onAdd={handleAddDocument}
                onClose={() => {
                    setIsAddDocumentModalOpen(false);
                    goToSettings();
                }}
            />
            <EditDocumentModal
                open={isEditDocumentModalOpen}
                initialData={selectedDocument || {}}
                onSave={handleSaveDocument}
                onClose={() => {
                    setIsEditDocumentModalOpen(false);
                    setSelectedDocument(null);
                    goToSettings();
                }}
            />
            <AddCategoryModal
                open={isAddCategoryModalOpen}
                onAdd={handleAddCategory}
                onClose={() => {
                    setIsAddCategoryModalOpen(false);
                    goToSettings();
                }}
            />
            <EditCategoryModal
                open={isEditCategoryModalOpen}
                initialData={selectedCategory || {}}
                onSave={handleSaveCategory}
                onClose={() => {
                    setIsEditCategoryModalOpen(false);
                    setSelectedCategory(null);
                    goToSettings();
                }}

            />
        </TenantAdminLayout>
    );
};

export default Settings;


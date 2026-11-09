import { useEffect, useState } from "react";
import {
    X,
    Building,
    Person,
    Palette,
    CloudArrowUp,
    Envelope,
    Check,
    People,
} from "react-bootstrap-icons";

import {
    createTenant,
    uploadTenantLogo,
} from "../../../services/superadminService";

const CreateTenantModal = ({
    onClose,
    onCreated,
}) => {

    const [form, setForm] = useState({
        organization_name: "",
        subdomain: "",
        address: "",
        admin_first_name: "",
        admin_last_name: "",
        admin_email: "",
        admin_username: "",
        primary_color: "#6366F1",
        secondary_color: "#FFFFFF",
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [createdTenant, setCreatedTenant] = useState(null);

    useEffect(() => () => {
        if (logoPreview) URL.revokeObjectURL(logoPreview);
    }, [logoPreview]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleLogoChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setLogoFile(file);

        const previewUrl = URL.createObjectURL(file);
        setLogoPreview(previewUrl);
    };

    const uploadLogoForCreatedTenant = async (tenant) => {
        if (!logoFile) {
            onCreated(tenant);
            return;
        }

        try {
            const response = await uploadTenantLogo(tenant.id, logoFile);
            if (!response?.success) {
                throw new Error(response?.message || "Logo upload failed.");
            }
            onCreated({
                ...tenant,
                logo_url: response?.data?.logo_url || null,
            });
        } catch (err) {
            console.error("Tenant created, but logo upload failed:", err);
            setCreatedTenant(tenant);
            setError(
                `Tenant created successfully, but the logo upload failed. You can retry or continue without a logo. ${err?.response?.data?.message || err?.message || ""}`.trim()
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            if (createdTenant) {
                await uploadLogoForCreatedTenant(createdTenant);
                return;
            }

            const response = await createTenant(form);

            if (!response?.success) {
                throw new Error(response?.message || "Failed to create tenant.");
            }

            const tenant = response?.data?.tenant;
            if (!tenant?.id) {
                throw new Error("Tenant was created, but its ID was not returned.");
            }

            if (!logoFile) {
                onCreated(tenant);
                return;
            }

            await uploadLogoForCreatedTenant(tenant);

        } catch (err) {
            console.error("Failed to create tenant:", err);
            const backendError = err?.response?.data;

            if (
                backendError &&
                typeof backendError === "object"
            ) {
                const firstError = Object.values(backendError)[0];
                if (Array.isArray(firstError)) {
                    setError(firstError[0]);
                } else {
                    setError(firstError || "Failed to create tenant.");
                }

            } else {
                setError(
                    err?.message ||
                    "Failed to create tenant."
                );
            }

        } finally {

            setSaving(false);

        }

    };


    const organizationName =
        form.organization_name ||
        "Institution Name";

    const subdomain =
        form.subdomain ||
        "subdomain";

    const adminName =
        `${form.admin_first_name} ${form.admin_last_name}`.trim() ||
        "Administrator";


    return (
        <div style={styles.overlay}>

            <div style={styles.modal}>

                <div style={styles.modalHeader}>

                    <div>

                        <div style={styles.headerTitle}>
                            Register New Tenant
                        </div>

                        <div style={styles.headerSubtitle}>
                            Create and onboard a new institution
                            to the ProTrack platform.
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                        disabled={saving}
                    >
                        <X size={18} />
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    <div style={styles.body}>

                        <div style={styles.leftColumn}>

                            {/* Institution Details */}

                            <Section
                                icon={<Building size={15} />}
                                title="Institution Details"
                            >
                                <div style={styles.twoColumns}>

                                    <Field label="Institution Name">
                                        <input
                                            name="organization_name"
                                            value={form.organization_name}
                                            onChange={handleChange}
                                            placeholder="Enter institution name"
                                            style={styles.input}
                                            required
                                            disabled={saving || Boolean(createdTenant)}
                                        />
                                    </Field>

                                    <Field label="Subdomain">
                                        <input
                                            name="subdomain"
                                            value={form.subdomain}
                                            onChange={handleChange}
                                            placeholder="nu-lipa"
                                            style={styles.input}
                                            required
                                            disabled={saving || Boolean(createdTenant)}
                                        />
                                    </Field>

                                </div>

                                <Field label="Address">
                                    <input
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder="Enter institution address"
                                        style={styles.input}
                                        disabled={saving || Boolean(createdTenant)}
                                    />
                                </Field>
                            </Section>


                            {/* Initial Admin */}

                            <Section
                                icon={<Person size={15} />}
                                title="Initial Admin Account"
                            >

                                <div style={styles.twoColumns}>

                                    <Field
                                        label="Admin First Name"
                                        required
                                    >
                                        <input
                                            name="admin_first_name"
                                            value={
                                                form.admin_first_name
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            placeholder="e.g. Jose"
                                            style={styles.input}
                                            required
                                            disabled={saving || Boolean(createdTenant)}
                                        />
                                    </Field>


                                    <Field
                                        label="Admin Last Name"
                                        required
                                    >
                                        <input
                                            name="admin_last_name"
                                            value={
                                                form.admin_last_name
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            placeholder="e.g. Rizal"
                                            style={styles.input}
                                            required
                                            disabled={saving || Boolean(createdTenant)}
                                        />
                                    </Field>

                                </div>


                                <div style={styles.twoColumns}>

                                    <Field
                                        label="Admin Email"
                                        required
                                    >

                                        <div
                                            style={
                                                styles.iconInput
                                            }
                                        >

                                            <Envelope
                                                size={14}
                                                style={
                                                    styles.inputIcon
                                                }
                                            />

                                            <input
                                                type="email"
                                                name="admin_email"
                                                value={
                                                    form.admin_email
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                placeholder="admin@institution.edu.ph"
                                                style={
                                                    styles.iconInputField
                                                }
                                                required
                                                disabled={saving || Boolean(createdTenant)}
                                            />

                                        </div>

                                    </Field>


                                    <Field
                                        label="Admin Username"
                                        required
                                    >
                                        <input
                                            name="admin_username"
                                            value={
                                                form.admin_username
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            placeholder="admin"
                                            style={styles.input}
                                            required
                                            disabled={saving || Boolean(createdTenant)}
                                        />
                                    </Field>

                                </div>


                                <div style={styles.infoBox}>

                                    <Envelope size={14} />

                                    <span>
                                        Admin login credentials
                                        will be sent to the
                                        provided email upon
                                        activation.
                                    </span>

                                </div>

                            </Section>


                            {/* Branding */}

                            <Section
                                icon={<Palette size={15} />}
                                title="Initial Branding"
                            >

                                <div style={styles.twoColumns}>


                                    <Field label="Institution Logo">

                                        <label
                                            htmlFor="tenant-logo-upload"
                                            style={styles.uploadBox}
                                        >
                                            <CloudArrowUp size={28} />

                                            <div style={styles.uploadTitle}>
                                                {logoFile
                                                    ? logoFile.name
                                                    : "Upload Logo"
                                                }
                                            </div>

                                            <div style={styles.uploadText}>
                                                PNG or JPG
                                            </div>
                                        </label>

                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg"
                                            onChange={handleLogoChange}
                                            style={{ display: "none" }}
                                            id="tenant-logo-upload"
                                            disabled={saving || Boolean(createdTenant)}
                                        />

                                    </Field>


                                    {/* Branding fields */}

                                    <div>

                                        <Field label="Primary Color">

                                            <div style={styles.colorInput}>

                                                <input
                                                    type="color"
                                                    name="primary_color"
                                                    value={form.primary_color}
                                                    onChange={handleChange}
                                                    style={styles.colorPicker}
                                                    disabled={saving || Boolean(createdTenant)}
                                                />

                                                <input
                                                    type="text"
                                                    name="primary_color"
                                                    value={form.primary_color}
                                                    onChange={handleChange}
                                                    style={styles.colorField}
                                                    disabled={saving || Boolean(createdTenant)}
                                                />

                                            </div>

                                        </Field>

                                        <Field label="Secondary Color">
                                            <div style={styles.colorInput}>
                                                <input
                                                    type="color"
                                                    name="secondary_color"
                                                    value={form.secondary_color}
                                                    onChange={handleChange}
                                                    style={styles.colorPicker}
                                                    disabled={saving || Boolean(createdTenant)}
                                                />
                                                <input
                                                    type="text"
                                                    name="secondary_color"
                                                    value={form.secondary_color}
                                                    onChange={handleChange}
                                                    style={styles.colorField}
                                                    disabled={saving || Boolean(createdTenant)}
                                                />
                                            </div>
                                        </Field>

                                    </div>

                                </div>

                            </Section>

                        </div>


                        {/* ============ RIGHT COLUMN ============ */}

                        <div style={styles.rightColumn}>

                            {/* Onboarding Steps */}

                            <div style={styles.sideCard}>

                                <div style={styles.cardHeader}>
                                    Onboarding Steps
                                </div>

                                <div style={styles.steps}>

                                    <Step
                                        number="1"
                                        text="Fill in institution name, address, and unique subdomain. Subdomain must be unique platform-wide."
                                    />

                                    <Step
                                        number="2"
                                        text="Create the initial System Administrator account with name, email, and username."
                                    />

                                    <Step
                                        number="3"
                                        text="Upload the institution's logo and set a primary color. These can be updated later by the tenant's admin."
                                    />

                                    <Step
                                        number="4"
                                        text="Click Activate & Onboard. The administrator will receive login credentials via email."
                                    />

                                </div>

                            </div>


                            {/* Preview */}

                            <div style={styles.sideCard}>
                                <div style={styles.cardHeader}>Preview</div>

                                <div style={styles.preview}>

                                    {/* Logo */}
                                    <div
                                        style={{
                                            ...styles.previewLogo,
                                            background: logoPreview
                                                ? "#FFFFFF"
                                                : form.primary_color,
                                            overflow: "hidden",
                                        }}
                                    >
                                        {logoPreview ? (
                                            <img
                                                src={logoPreview}
                                                alt="Tenant logo preview"
                                                style={{
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "contain",
                                                }}
                                            />
                                        ) : (
                                            "?"
                                        )}
                                    </div>


                                    {/* Organization Name */}
                                    <div
                                        style={{
                                            ...styles.previewName,
                                            color: form.primary_color,
                                        }}
                                    >
                                        {organizationName}
                                    </div>


                                    {/* Subdomain */}
                                    <div style={styles.previewDomain}>
                                        {subdomain || "subdomain"}.protrack.com
                                    </div>


                                    {/* Badges */}
                                    <div style={styles.previewBadges}>

                                        <span
                                            style={{
                                                ...styles.userBadge,
                                                background: form.primary_color,
                                                color: "#FFFFFF",
                                            }}
                                        >
                                            <People size={11} />
                                            0 Users
                                        </span>


                                        <span
                                            style={{
                                                ...styles.newBadge,
                                                color: form.primary_color,
                                                borderColor: form.primary_color,
                                            }}
                                        >
                                            New
                                        </span>

                                    </div>


                                    {/* Initial Admin */}
                                    {form.admin_first_name && (
                                        <div style={styles.previewAdmin}>
                                            Initial Admin:{" "}
                                            {adminName}
                                        </div>
                                    )}


                                    {/* Button Preview */}
                                    <button
                                        type="button"
                                        style={{
                                            ...styles.previewButton,
                                            background: form.secondary_color,
                                        }}
                                    >
                                        Sample Button
                                    </button>

                                </div>

                            </div>

                        </div>

                    </div>


                    {error && (
                        <div style={styles.error}>
                            {error}
                        </div>
                    )}

                    <div style={styles.footer}>

                        {createdTenant && (
                            <button
                                type="button"
                                onClick={() => onCreated(createdTenant)}
                                style={styles.cancelButton}
                                disabled={saving}
                            >
                                Continue Without Logo
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={onClose}
                            style={styles.cancelButton}
                            disabled={saving}
                        >
                            <X size={13} />
                            Cancel
                        </button>


                        <button
                            type="submit"
                            style={{
                                ...styles.createButton,
                                opacity: saving
                                    ? 0.6
                                    : 1,
                            }}
                            disabled={saving}
                        >

                            <Check size={14} />

                            {saving
                                ? (createdTenant ? "Uploading Logo..." : "Creating...")
                                : (createdTenant ? "Retry Logo Upload" : "Activate & Onboard")}

                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};


const Section = ({
    icon,
    title,
    children,
}) => (

    <div style={styles.section}>

        <div style={styles.sectionHeader}>

            <span style={styles.sectionIcon}>
                {icon}
            </span>

            <span>
                {title}
            </span>

        </div>

        <div style={styles.sectionBody}>
            {children}
        </div>

    </div>
);

const Field = ({
    label,
    required,
    children,
}) => (

    <div style={styles.field}>

        <label style={styles.label}>
            {label}

            {required && (
                <span style={styles.required}>
                    *
                </span>
            )}
        </label>

        {children}

    </div>
);

const Step = ({
    number,
    text,
}) => (

    <div style={styles.step}>

        <div style={styles.stepNumber}>
            {number}
        </div>

        <div style={styles.stepText}>
            {text}
        </div>

    </div>
);

const styles = {

    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.42)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "24px",
        overflowY: "auto",
    },

    modal: {
        width: "100%",
        maxWidth: "1200px",
        maxHeight: "92vh",
        overflowY: "auto",
        background: "#FFFFFF",
        borderRadius: "14px",
        boxShadow:
            "0 25px 70px rgba(15, 23, 42, .22)",
        border: "1px solid #E5E7EB",
    },

    modalHeader: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "22px 26px",
        borderBottom: "1px solid #E5E7EB",
        background: "#FFFFFF",
    },

    headerTitle: {
        fontSize: "22px",
        fontWeight: 800,
        color: "#172033",
    },

    headerSubtitle: {
        marginTop: "6px",
        fontSize: "13px",
        color: "#7B8497",
    },

    closeButton: {
        width: "34px",
        height: "34px",
        border: "1px solid #E1E5EC",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    body: {
        display: "grid",
        gridTemplateColumns: "1.65fr 1fr",
        gap: "18px",
        padding: "18px",
        background: "#F8FAFC",
    },

    leftColumn: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },

    rightColumn: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },

    section: {
        background: "#FFFFFF",
        border: "1px solid #E2E7EF",
        borderRadius: "10px",
        overflow: "hidden",
    },

    sectionHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "13px 17px",
        borderBottom: "1px solid #E5E7EB",
        fontSize: "12px",
        fontWeight: 800,
        color: "#27324A",
    },

    sectionIcon: {
        color: "#4F46E5",
        display: "flex",
        alignItems: "center",
    },

    sectionBody: {
        padding: "17px",
    },

    twoColumns: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
    },

    field: {
        marginBottom: "14px",
    },

    label: {
        display: "block",
        marginBottom: "7px",
        fontSize: "12px",
        fontWeight: 700,
        color: "#68738A",
    },

    required: {
        color: "#EF4444",
        marginLeft: "3px",
    },

    input: {
        width: "100%",
        height: "44px",
        boxSizing: "border-box",
        padding: "0 11px",
        border: "1px solid #DCE2EB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#27324A",
        fontSize: "11px",
        outline: "none",
    },

    inputGroup: {
        display: "flex",
        height: "39px",
        border: "1px solid #DCE2EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        overflow: "hidden",
    },

    inputGroupField: {
        flex: 1,
        minWidth: 0,
        border: "none",
        outline: "none",
        padding: "0 12px",
        color: "#27324A",
        fontSize: "13px",
    },

    inputSuffix: {
        display: "flex",
        alignItems: "center",
        padding: "0 12px",
        background: "#F8FAFC",
        borderLeft: "1px solid #E2E7EF",
        color: "#8992A6",
        fontSize: "12px",
        fontFamily: "monospace",
    },

    iconInput: {
        display: "flex",
        alignItems: "center",
        height: "39px",
        border: "1px solid #DCE2EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        padding: "0 10px",
    },

    inputIcon: {
        color: "#8A94A8",
        marginRight: "7px",
        flexShrink: 0,
    },

    iconInputField: {
        flex: 1,
        minWidth: 0,
        border: "none",
        outline: "none",
        fontSize: "11px",
        color: "#27324A",
    },

    infoBox: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        padding: "12px 14px",
        borderRadius: "7px",
        background: "#EEF2FF",
        border: "1px solid #DDE3FF",
        color: "#5964D8",
        fontSize: "12px",
    },

    uploadBox: {
        height: "125px",
        border: "1px dashed #C9D1E0",
        borderRadius: "7px",
        background: "#FAFBFD",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "#6366F1",
    },

    uploadTitle: {
        marginTop: "7px",
        fontSize: "10px",
        fontWeight: 700,
        color: "#5E6A84",
    },

    uploadText: {
        marginTop: "2px",
        fontSize: "9px",
        color: "#9AA3B5",
    },

    colorInput: {
        display: "flex",
        alignItems: "center",
        height: "39px",
        border: "1px solid #DCE2EB",
        borderRadius: "6px",
        padding: "0 9px",
        marginBottom: "14px",
    },

    colorPreview: {
        width: "22px",
        height: "22px",
        borderRadius: "4px",
        background: "#6366F1",
        marginRight: "8px",
    },

    colorField: {
        flex: 1,
        border: "none",
        outline: "none",
        fontSize: "11px",
        color: "#27324A",
    },

    sideCard: {
        background: "#FFFFFF",
        border: "1px solid #E2E7EF",
        borderRadius: "10px",
        overflow: "hidden",
    },

    cardHeader: {
        padding: "14px 17px",
        borderBottom: "1px solid #E5E7EB",
        fontSize: "12px",
        fontWeight: 800,
        color: "#27324A",
    },

    steps: {
        padding: "17px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },

    step: {
        display: "flex",
        alignItems: "flex-start",
        gap: "11px",
    },

    stepNumber: {
        width: "30px",
        height: "30px",
        flexShrink: 0,
        borderRadius: "50%",
        background: "#6366F1",
        color: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "12px",
        fontWeight: 800,
    },

    stepText: {
        paddingTop: "2px",
        fontSize: "10px",
        lineHeight: 1.55,
        color: "#59657B",
    },

    preview: {
        minHeight: "230px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
    },

    previewLogo: {
        width: "65px",
        height: "65px",
        borderRadius: "12px",
        background: "#F0F2FA",
        border: "1px solid #DDE2EF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#6366F1",
        fontSize: "24px",
        fontWeight: 800,
        marginBottom: "13px",
    },

    previewName: {
        fontSize: "16px",
        fontWeight: 800,
        color: "#27324A",
        textAlign: "center",
    },

    previewDomain: {
        marginTop: "6px",
        color: "#8993AA",
        fontSize: "12px",
        fontFamily: "monospace",
    },

    previewBadges: {
        display: "flex",
        gap: "7px",
        marginTop: "14px",
    },

    previewButton: {
        marginTop: "18px",
        padding: "8px 16px",
        border: "none",
        borderRadius: "8px",
        color: "#FFFFFF",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "default",
    },

    colorPicker: {
        width: "32px",
        height: "32px",
        padding: "0",
        border: "none",
        background: "transparent",
        cursor: "pointer",
    },

    userBadge: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        padding: "6px 10px",
        borderRadius: "15px",
        background: "#EEF2FF",
        color: "#6366F1",
        fontSize: "9px",
        fontWeight: 700,
    },

    newBadge: {
        padding: "6px 10px",
        borderRadius: "15px",
        background: "#F1F3F7",
        color: "#788297",
        fontSize: "11px",
        fontWeight: 700,
    },

    previewAdmin: {
        marginTop: "14px",
        fontSize: "9px",
        color: "#8993AA",
    },

    error: {
        margin: "0 18px 16px",
        padding: "10px 12px",
        borderRadius: "6px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#DC2626",
        fontSize: "10px",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "9px",
        padding: "15px 20px",
        borderTop: "1px solid #E5E7EB",
        background: "#FFFFFF",
    },

    cancelButton: {
        height: "42px",
        padding: "0 19px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        border: "1px solid #DCE2EB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#657087",
        fontSize: "12px",
        fontWeight: 700,
        cursor: "pointer",
    },

    createButton: {
        height: "42px",
        padding: "0 22px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        border: "none",
        borderRadius: "7px",
        background: "#6366F1",
        color: "#FFFFFF",
        fontSize: "12px",
        fontWeight: 700,
        cursor: "pointer",
    },

};


export default CreateTenantModal;

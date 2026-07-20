
import { useState } from "react";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";
import EditProfileModal from "../../components/tenantadmin/EditProfileModal";
import {
    Pencil,
    Lock,
    Shield,
    UserRound,
    KeyRound,
    Mail,
    Calendar,
    Clock,
    CircleDot,
    Eye,
    EyeOff,
    Camera,
} from "lucide-react";

const maroon = "#7A1620";
const borderColor = "#E8E1DF";
const textMuted = "#8A8482";
const textDark = "#2A2523";
const textValue = "#5A5250";
const bgSoft = "#F7F6F4";

const cardStyle = {
    background: "#fff",
    border: `1px solid ${borderColor}`,
    borderRadius: 10,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
};

const sectionHeaderStyle = {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
};

const iconBadgeStyle = {
    width: 34,
    height: 34,
    borderRadius: 8,
    background: "#F3E7E7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
};

const sectionTitleStyle = {
    fontWeight: 700,
    margin: 0,
    color: maroon,
    fontSize: 16,
};

const sectionSubtitleStyle = {
    fontSize: 12.5,
    color: textMuted,
    margin: "2px 0 0",
};

const labelStyle = {
    display: "block",
    fontSize: 11.5,
    fontWeight: 700,
    color: textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 6,
};

const inputStyle = (disabled) => ({
    width: "100%",
    padding: "10px 14px",
    borderRadius: 8,
    border: `1px solid ${borderColor}`,
    fontSize: 14,
    color: disabled ? textMuted : textDark,
    background: disabled ? bgSoft : "#fff",
    outline: "none",
    boxSizing: "border-box",
});

const passwordInputWrapStyle = { position: "relative" };

const eyeButtonStyle = {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: textMuted,
    display: "flex",
    alignItems: "center",
};

// All actionable buttons in the page share this solid maroon style
const primaryButtonStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    background: maroon,
    color: "#fff",
    border: `1px solid ${maroon}`,
    borderRadius: 8,
    padding: "9px 18px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
};

// Read-only "box" field used in the Personal Information card,
// styled the same as a disabled input so it matches the reference UI.
const FieldBox = ({ label, value }) => (
    <div>
        <label style={labelStyle}>{label}</label>
        <div style={inputStyle(true)}>{value || "-"}</div>
    </div>
);

const InfoRow = ({ icon, label, children }) => (
    <div
        style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 0",
        }}
    >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {icon}
            <span style={{ fontSize: 13, fontWeight: 600, color: textDark }}>
                {label}
            </span>
        </div>
        <div style={{ fontSize: 13, color: textValue, fontWeight: 600 }}>
            {children}
        </div>
    </div>
);

const initials = (firstName, lastName) =>
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();

const Profile = () => {
    const [form, setForm] = useState({
        firstName: "Admin",
        lastName: "Flor",
        email: "admin.flor@g.batstate-u.edu.ph",
        role: "System Administrator",
        avatarUrl: null,
    });

    // Controls the Edit Profile modal. focusPhoto tells the modal whether
    // it was opened from the camera button (so it can draw attention to
    // the photo uploader) vs. the "Edit Info" button.
    const [modalOpen, setModalOpen] = useState(false);
    const [focusPhoto, setFocusPhoto] = useState(false);

    const [passwordForm, setPasswordForm] = useState({
        current: "",
        newPassword: "",
        confirm: "",
    });

    const [showPassword, setShowPassword] = useState({
        current: false,
        newPassword: false,
        confirm: false,
    });

    const handlePasswordChange = (field, value) => {
        setPasswordForm((prev) => ({ ...prev, [field]: value }));
    };

    const toggleShowPassword = (field) => {
        setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
    };

    const openModal = (photoFocused = false) => {
        setFocusPhoto(photoFocused);
        setModalOpen(true);
    };

    const closeModal = () => setModalOpen(false);

    const handleSaveProfile = (updatedData) => {
        setForm((prev) => ({ ...prev, ...updatedData }));
        setModalOpen(false);
    };

    const handleLogoUpload = (file) => {
        // Show a local preview immediately; in a real app you'd upload to the server
        const url = URL.createObjectURL(file);
        setForm((prev) => ({ ...prev, avatarUrl: url }));
    };

    return (
        <TenantAdminLayout>
            <PageHeader
                title="My Profile"
                subtitle="Manage and update your account information."
            />

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "0.9fr 1.6fr",
                    gap: 16,
                    alignItems: "start",
                }}
            >
                {/* Left column: Avatar card */}
                <div style={{ ...cardStyle, padding: 28, textAlign: "center" }}>
                    <div style={{ position: "relative", width: 96, margin: "0 auto 14px" }}>
                        <div
                            style={{
                                width: 96,
                                height: 96,
                                borderRadius: "50%",
                                background: form.avatarUrl ? "transparent" : maroon,
                                color: "#fff",
                                fontSize: 30,
                                fontWeight: 700,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: `3px solid ${bgSoft}`,
                                overflow: "hidden",
                            }}
                        >
                            {form.avatarUrl ? (
                                <img
                                    src={form.avatarUrl}
                                    alt="Profile"
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                            ) : (
                                initials(form.firstName, form.lastName)
                            )}
                        </div>

                        {/* Camera button: opens the Edit Profile modal focused on the photo uploader */}
                        <button
                            type="button"
                            onClick={() => openModal(true)}
                            style={{
                                position: "absolute",
                                bottom: 0,
                                right: 0,
                                width: 30,
                                height: 30,
                                borderRadius: "50%",
                                background: maroon,
                                border: `2px solid #fff`,
                                color: "#fff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                            }}
                            aria-label="Change profile photo"
                        >
                            <Camera size={14} />
                        </button>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: 17, color: textDark }}>
                        {form.firstName} {form.lastName}
                    </div>
                    <div
                        style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: maroon,
                            marginBottom: 8,
                        }}
                    >
                        {form.role}
                    </div>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            fontSize: 12.5,
                            color: textMuted,
                            marginBottom: 16,
                        }}
                    >
                        <Mail size={13} />
                        {form.email}
                    </div>

                    <div
                        style={{
                            borderTop: `1px solid ${borderColor}`,
                            paddingTop: 4,
                            textAlign: "left",
                        }}
                    >
                        <InfoRow icon={<Calendar size={14} color={maroon} />} label="Member Since">
                            Jan 2024
                        </InfoRow>
                        <InfoRow icon={<Clock size={14} color={maroon} />} label="Last Login">
                            May 9, 2025 — 8:30 AM
                        </InfoRow>
                        <InfoRow icon={<Shield size={14} color={maroon} />} label="Role">
                            {form.role}
                        </InfoRow>
                        <InfoRow icon={<CircleDot size={14} color={maroon} />} label="Status">
                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    background: "#E7F4EA",
                                    color: "#2E9E4C",
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    padding: "3px 10px",
                                    borderRadius: 20,
                                }}
                            >
                                Active
                            </span>
                        </InfoRow>
                    </div>
                </div>

                {/* Right column: Personal Information + Change Password stacked */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {/* Personal Information */}
                    <div style={{ ...cardStyle, padding: 24 }}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                marginBottom: 20,
                            }}
                        >
                            <div style={sectionHeaderStyle}>
                                <div style={iconBadgeStyle}>
                                    <UserRound size={17} color={maroon} />
                                </div>
                                <div>
                                    <h6 style={sectionTitleStyle}>Personal Information</h6>
                                    <p style={sectionSubtitleStyle}>
                                        Keep your account information updated.
                                    </p>
                                </div>
                            </div>
                            {/* Opens the Edit Profile modal instead of toggling an inline form */}
                            <button onClick={() => openModal(false)} style={primaryButtonStyle}>
                                <Pencil size={13} />
                                Edit Info
                            </button>
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 18,
                                marginBottom: 18,
                            }}
                        >
                            <FieldBox label="First name" value={form.firstName} />
                            <FieldBox label="Last name" value={form.lastName} />
                        </div>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 18,
                            }}
                        >
                            <FieldBox label="Email address" value={form.email} />
                            <FieldBox label="Role" value={form.role} />
                        </div>
                    </div>

                    {/* Change Password */}
                    <div style={{ ...cardStyle, padding: 24 }}>
                        <div style={{ ...sectionHeaderStyle, marginBottom: 20 }}>
                            <div style={iconBadgeStyle}>
                                <KeyRound size={17} color={maroon} />
                            </div>
                            <div>
                                <h6 style={sectionTitleStyle}>Change Password</h6>
                                <p style={sectionSubtitleStyle}>
                                    Change your password regularly to keep your account secure.
                                </p>
                            </div>
                        </div>

                        <div style={{ marginBottom: 18 }}>
                            <label style={labelStyle}>Current password</label>
                            <div style={passwordInputWrapStyle}>
                                <input
                                    type={showPassword.current ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={passwordForm.current}
                                    onChange={(e) =>
                                        handlePasswordChange("current", e.target.value)
                                    }
                                    style={{ ...inputStyle(false), paddingRight: 40 }}
                                />
                                <button
                                    type="button"
                                    onClick={() => toggleShowPassword("current")}
                                    style={eyeButtonStyle}
                                >
                                    {showPassword.current ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 18,
                                marginBottom: 22,
                            }}
                        >
                            <div>
                                <label style={labelStyle}>New password</label>
                                <div style={passwordInputWrapStyle}>
                                    <input
                                        type={showPassword.newPassword ? "text" : "password"}
                                        placeholder="Min. 8 characters"
                                        value={passwordForm.newPassword}
                                        onChange={(e) =>
                                            handlePasswordChange("newPassword", e.target.value)
                                        }
                                        style={{ ...inputStyle(false), paddingRight: 40 }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleShowPassword("newPassword")}
                                        style={eyeButtonStyle}
                                    >
                                        {showPassword.newPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label style={labelStyle}>Confirm new password</label>
                                <div style={passwordInputWrapStyle}>
                                    <input
                                        type={showPassword.confirm ? "text" : "password"}
                                        placeholder="Re-enter password"
                                        value={passwordForm.confirm}
                                        onChange={(e) =>
                                            handlePasswordChange("confirm", e.target.value)
                                        }
                                        style={{ ...inputStyle(false), paddingRight: 40 }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleShowPassword("confirm")}
                                        style={eyeButtonStyle}
                                    >
                                        {showPassword.confirm ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Update Password button centered */}
                        <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
                            <button style={primaryButtonStyle}>
                                <Lock size={14} />
                                Update Password
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <EditProfileModal
                open={modalOpen}
                initialData={form}
                onClose={closeModal}
                onSave={handleSaveProfile}
                onLogoUpload={handleLogoUpload}
                focusPhoto={focusPhoto}
            />

        </TenantAdminLayout>
    );
};

export default Profile;
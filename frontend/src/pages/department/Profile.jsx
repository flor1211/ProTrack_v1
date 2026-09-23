import { useEffect, useState } from "react";

import DepartmentLayout from "../../layouts/DepartmentLayout";
import EditProfileModal from "../../components/superadmin/modals/EditProfileModal";

import {
    PersonCircle,
    PencilSquare,
    ShieldCheck,
    Key,
    Envelope,
    Person,
    CheckCircleFill,
    Eye,
    EyeSlash,
    Clock,
    CircleFill,
} from "react-bootstrap-icons";

import { getCurrentUser, updateProfile, changePassword } from "../../services/authService";

import { useAlert } from "../../contexts/useAlert";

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

const inputStyle = (disabled = false) => ({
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

const passwordInputWrapStyle = {
    position: "relative",
};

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
            gap: 12,
        }}
    >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {icon}
            <span style={{ fontSize: 13, fontWeight: 600, color: textDark }}>
                {label}
            </span>
        </div>

        <div
            style={{
                fontSize: 13,
                color: textValue,
                fontWeight: 600,
                textAlign: "right",
            }}
        >
            {children}
        </div>
    </div>
);

const Profile = () => {

    const { showAlert } = useAlert();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showPassword, setShowPassword] = useState({
        current: false,
        newPassword: false,
        confirm: false,
    });

    const [passwordForm, setPasswordForm] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });

    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    const [showEditProfile, setShowEditProfile] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getCurrentUser();
            setProfile(response.user);
        } catch (err) {
            console.error("Failed to load profile:", err);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load profile. Please try again."
            })
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setPasswordError("");
        setPasswordSuccess("");
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordError("");
        setPasswordSuccess("");

        if (
            !passwordForm.current_password ||
            !passwordForm.new_password ||
            !passwordForm.confirm_password
        ) {
            setPasswordError("Please complete all password fields.");
            return;
        }

        if (passwordForm.new_password.length < 12) {
            setPasswordError("New password must be at least 12 characters.");
            return;
        }

        if (passwordForm.new_password !== passwordForm.confirm_password) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (passwordForm.current_password === passwordForm.new_password) {
            setPasswordError(
                "New password must be different from your current password."
            );
            return;
        }

        try {
            setChangingPassword(true);

            const response = await changePassword({
                current_password: passwordForm.current_password,
                new_password: passwordForm.new_password,
            });

            if (response.success) {
                setPasswordSuccess(
                    response.message || "Password changed successfully."
                );

                setPasswordForm({
                    current_password: "",
                    new_password: "",
                    confirm_password: "",
                });

                showAlert({
                    type: "success",
                    title: "Success",
                    message: "Password changed successfully"
                })
            } else {
                setPasswordError(
                    response.message || "Failed to change password."
                );
            }
        } catch (err) {
            console.error("Failed to change password:", err);

            const data = err?.response?.data;

            if (data?.message) {
                setPasswordError(data.message);
            } else {
                setPasswordError("Failed to change password.");
            }

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to update password. Please try again."
            })
        } finally {
            setChangingPassword(false);
        }
    };

    const getInitials = () => {
        if (!profile) return "?";

        const first = profile.first_name?.charAt(0) || "";
        const last = profile.last_name?.charAt(0) || "";

        return (first + last).toUpperCase() || "DH";
    };

    const getDisplayName = () => {
        if (!profile) return "Department Head";

        const name = [profile.first_name, profile.last_name]
            .filter(Boolean)
            .join(" ");

        return name || profile.username || "Department Head";
    };

    const formatRole = (role) => {
        if (!role) return "-";

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const formatLastLogin = () => {
        if (!profile?.last_login) return "-";

        return new Date(profile.last_login).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const togglePassword = (field) => {
        setShowPassword((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    if (loading) {
        return (
            <DepartmentLayout>
                <div
                    style={{
                        padding: "45px",
                        textAlign: "center",
                        color: textMuted,
                        fontSize: 13,
                    }}
                >
                    Loading profile...
                </div>
            </DepartmentLayout>
        );
    }

    if (error) {
        return (
            <DepartmentLayout>
                <div
                    style={{
                        padding: "14px 16px",
                        background: "#FEF2F2",
                        border: "1px solid #FECACA",
                        borderRadius: 8,
                        color: "#B91C1C",
                        fontSize: 12,
                    }}
                >
                    {error}
                </div>
            </DepartmentLayout>
        );
    }

    return (
        <DepartmentLayout>
            <div
                style={{
                    width: "100%",
                    maxWidth: "1500px",
                    margin: "0 auto",
                    fontFamily: "'Inter', 'Segoe UI', sans-serif",
                }}
            >
                {/* Page Header */}
                <div style={{ marginBottom: 24 }}>
                    <h1
                        style={{
                            margin: 0,
                            fontSize: 22,
                            fontWeight: 800,
                            color: textDark,
                        }}
                    >
                        My Profile
                    </h1>

                    <p
                        style={{
                            margin: "5px 0 0",
                            fontSize: 12.5,
                            color: textMuted,
                        }}
                    >
                        Manage and update your account information.
                    </p>
                </div>

                {/* Main Profile Layout */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "0.9fr 1.6fr",
                        gap: 16,
                        alignItems: "start",
                    }}
                >
                    {/* Left: Profile Summary */}
                    <div
                        style={{
                            ...cardStyle,
                            padding: 28,
                            textAlign: "center",
                        }}
                    >
                        <div
                            style={{
                                width: 96,
                                height: 96,
                                borderRadius: "50%",
                                background: maroon,
                                color: "#fff",
                                fontSize: 30,
                                fontWeight: 700,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: `3px solid ${bgSoft}`,
                                margin: "0 auto 14px",
                            }}
                        >
                            {getInitials()}
                        </div>

                        <div
                            style={{
                                fontWeight: 700,
                                fontSize: 17,
                                color: textDark,
                            }}
                        >
                            {getDisplayName()}
                        </div>

                        <div
                            style={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: maroon,
                                marginTop: 2,
                                marginBottom: 8,
                            }}
                        >
                            {formatRole(profile?.role)}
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
                                wordBreak: "break-word",
                            }}
                        >
                            <Envelope size={13} />
                            {profile?.email || "-"}
                        </div>

                        <div
                            style={{
                                borderTop: `1px solid ${borderColor}`,
                                paddingTop: 4,
                                textAlign: "left",
                            }}
                        >
                            <InfoRow
                                icon={<Person size={14} color={maroon} />}
                                label="Username"
                            >
                                {profile?.username || "-"}
                            </InfoRow>

                            <InfoRow
                                icon={<Clock size={14} color={maroon} />}
                                label="Last Login"
                            >
                                {formatLastLogin()}
                            </InfoRow>

                            <InfoRow
                                icon={<ShieldCheck size={14} color={maroon} />}
                                label="Role"
                            >
                                {formatRole(profile?.role)}
                            </InfoRow>

                            <InfoRow
                                icon={<CircleFill size={8} color="#2E9E4C" />}
                                label="Status"
                            >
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

                    {/* Right: Account Information + Change Password */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 16,
                        }}
                    >
                        {/* Account Information */}
                        <div style={{ ...cardStyle, padding: 24 }}>
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "flex-start",
                                    marginBottom: 20,
                                    gap: 12,
                                }}
                            >
                                <div style={sectionHeaderStyle}>
                                    <div style={iconBadgeStyle}>
                                        <PersonCircle size={17} color={maroon} />
                                    </div>

                                    <div>
                                        <h6 style={sectionTitleStyle}>
                                            Personal Information
                                        </h6>

                                        <p style={sectionSubtitleStyle}>
                                            Keep your account information updated.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowEditProfile(true)}
                                    style={primaryButtonStyle}
                                >
                                    <PencilSquare size={13} />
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
                                <FieldBox
                                    label="First name"
                                    value={profile?.first_name}
                                />
                                <FieldBox
                                    label="Last name"
                                    value={profile?.last_name}
                                />
                            </div>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: 18,
                                }}
                            >
                                <FieldBox
                                    label="Email address"
                                    value={profile?.email}
                                />
                                <FieldBox
                                    label="Role"
                                    value={formatRole(profile?.role)}
                                />
                            </div>
                        </div>

                        {/* Change Password */}
                        <div style={{ ...cardStyle, padding: 24 }}>
                            <div
                                style={{
                                    ...sectionHeaderStyle,
                                    marginBottom: 20,
                                }}
                            >
                                <div style={iconBadgeStyle}>
                                    <Key size={17} color={maroon} />
                                </div>

                                <div>
                                    <h6 style={sectionTitleStyle}>
                                        Change Password
                                    </h6>

                                    <p style={sectionSubtitleStyle}>
                                        Change your password regularly to keep your
                                        account secure.
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={handleChangePassword}>
                                {passwordError && (
                                    <div
                                        style={{
                                            marginBottom: 15,
                                            padding: "11px 12px",
                                            background: "#FEF2F2",
                                            border: "1px solid #FECACA",
                                            borderRadius: 8,
                                            color: "#B91C1C",
                                            fontSize: 12,
                                        }}
                                    >
                                        {passwordError}
                                    </div>
                                )}

                                {passwordSuccess && (
                                    <div
                                        style={{
                                            marginBottom: 15,
                                            padding: "11px 12px",
                                            background: "#F0FDF4",
                                            border: "1px solid #BBF7D0",
                                            borderRadius: 8,
                                            color: "#15803D",
                                            fontSize: 12,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 7,
                                        }}
                                    >
                                        <CheckCircleFill size={13} />
                                        {passwordSuccess}
                                    </div>
                                )}

                                <div style={{ marginBottom: 18 }}>
                                    <label style={labelStyle}>
                                        Current password
                                    </label>

                                    <div style={passwordInputWrapStyle}>
                                        <input
                                            type={
                                                showPassword.current
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="current_password"
                                            value={passwordForm.current_password}
                                            onChange={handlePasswordChange}
                                            placeholder="Enter current password"
                                            disabled={changingPassword}
                                            style={{
                                                ...inputStyle(false),
                                                paddingRight: 40,
                                            }}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                togglePassword("current")
                                            }
                                            style={eyeButtonStyle}
                                            aria-label={
                                                showPassword.current
                                                    ? "Hide current password"
                                                    : "Show current password"
                                            }
                                        >
                                            {showPassword.current ? (
                                                <EyeSlash size={16} />
                                            ) : (
                                                <Eye size={16} />
                                            )}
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
                                        <label style={labelStyle}>
                                            New password
                                        </label>

                                        <div style={passwordInputWrapStyle}>
                                            <input
                                                type={
                                                    showPassword.newPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="new_password"
                                                value={
                                                    passwordForm.new_password
                                                }
                                                onChange={
                                                    handlePasswordChange
                                                }
                                                placeholder="Min. 12 characters"
                                                disabled={changingPassword}
                                                style={{
                                                    ...inputStyle(false),
                                                    paddingRight: 40,
                                                }}
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    togglePassword(
                                                        "newPassword"
                                                    )
                                                }
                                                style={eyeButtonStyle}
                                                aria-label={
                                                    showPassword.newPassword
                                                        ? "Hide new password"
                                                        : "Show new password"
                                                }
                                            >
                                                {showPassword.newPassword ? (
                                                    <EyeSlash size={16} />
                                                ) : (
                                                    <Eye size={16} />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>
                                            Confirm new password
                                        </label>

                                        <div style={passwordInputWrapStyle}>
                                            <input
                                                type={
                                                    showPassword.confirm
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="confirm_password"
                                                value={
                                                    passwordForm.confirm_password
                                                }
                                                onChange={
                                                    handlePasswordChange
                                                }
                                                placeholder="Re-enter password"
                                                disabled={changingPassword}
                                                style={{
                                                    ...inputStyle(false),
                                                    paddingRight: 40,
                                                }}
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    togglePassword("confirm")
                                                }
                                                style={eyeButtonStyle}
                                                aria-label={
                                                    showPassword.confirm
                                                        ? "Hide new password"
                                                        : "Show new password"
                                                }
                                            >
                                                {showPassword.confirm ? (
                                                    <EyeSlash size={16} />
                                                ) : (
                                                    <Eye size={16} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 7,
                                        padding: "10px 12px",
                                        border: `1px solid ${borderColor}`,
                                        borderRadius: 8,
                                        background: bgSoft,
                                        color: textMuted,
                                        fontSize: 11.5,
                                        marginBottom: 18,
                                    }}
                                >
                                    <ShieldCheck size={14} color={maroon} />
                                    <span>
                                        Your password must be at least 12
                                        characters.
                                    </span>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "center",
                                        marginTop: 6,
                                    }}
                                >
                                    <button
                                        type="submit"
                                        disabled={changingPassword}
                                        style={{
                                            ...primaryButtonStyle,
                                            opacity: changingPassword ? 0.7 : 1,
                                        }}
                                    >
                                        <Key size={14} />
                                        {changingPassword
                                            ? "Updating..."
                                            : "Update Password"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <EditProfileModal
                show={showEditProfile}
                profile={profile}
                onClose={() => setShowEditProfile(false)}
                onUpdated={(updatedUser) => {
                    setProfile(updatedUser);
                }}
            />
        </DepartmentLayout>
    );
};

export default Profile;

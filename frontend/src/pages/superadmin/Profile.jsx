import { useEffect, useState } from "react";

import {
    PersonCircle,
    PencilSquare,
    ShieldCheck,
    Key,
    Envelope,
    Person,
    Building,
    CheckCircleFill,
} from "react-bootstrap-icons";

import SuperAdminLayout from "../../layouts/SuperAdminLayout";
import EditProfileModal from "../../components/superadmin/modals/EditProfileModal";

import { getCurrentUser, updateProfile, changePassword } from "../../services/authService";

const MyProfile = () => {

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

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

            console.error(
                "Failed to load profile:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load profile."
            );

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
            setPasswordError(
                "Please complete all password fields."
            );
            return;
        }

        if (
            passwordForm.new_password.length < 12
        ) {
            setPasswordError(
                "New password must be at least 12 characters."
            );
            return;
        }

        if (
            passwordForm.new_password !==
            passwordForm.confirm_password
        ) {
            setPasswordError(
                "New passwords do not match."
            );
            return;
        }

        if (
            passwordForm.current_password ===
            passwordForm.new_password
        ) {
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
                setPasswordSuccess(response.message || "Password changed successfully.");
                setPasswordForm({
                    current_password: "",
                    new_password: "",
                    confirm_password: "",
                });

            } else {
                setPasswordError(response.message || "Failed to change password.");
            }

        } catch (err) {

            console.error("Failed to change password:", err);
            const data = err?.response?.data;

            if (data?.message) {
                setPasswordError(data.message);
            } else {
                setPasswordError("Failed to change password.");
            }

        } finally {
            setChangingPassword(false);
        }
    };


    const getInitials = () => {

        if (!profile) {
            return "?";
        }

        const first =
            profile.first_name
                ?.charAt(0) || "";

        const last =
            profile.last_name
                ?.charAt(0) || "";

        return (
            first + last
        ).toUpperCase() || "SA";
    };

    const getDisplayName = () => {

        if (!profile) {
            return "SuperAdmin";
        }

        const name = [
            profile.first_name,
            profile.last_name,
        ]
            .filter(Boolean)
            .join(" ");

        return (
            name ||
            profile.username ||
            "SuperAdmin"
        );
    };

    const formatRole = (role) => {
        if (!role) {
            return "—";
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

    if (loading) {

        return (
            <SuperAdminLayout>

                <div style={styles.page}>

                    <div
                        style={
                            styles.loading
                        }
                    >
                        Loading profile...
                    </div>

                </div>

            </SuperAdminLayout>
        );
    }


    if (error) {

        return (
            <SuperAdminLayout>

                <div style={styles.page}>

                    <div
                        style={
                            styles.error
                        }
                    >
                        {error}
                    </div>

                </div>

            </SuperAdminLayout>
        );
    }


    return (

        <SuperAdminLayout>

            <div style={styles.page}>


                <div
                    style={
                        styles.pageHeader
                    }
                >

                    <div>

                        <h1
                            style={
                                styles.title
                            }
                        >
                            My Profile
                        </h1>

                        <p
                            style={
                                styles.subtitle
                            }
                        >
                            SuperAdmin account management
                        </p>

                    </div>

                </div>

                <div
                    style={
                        styles.topGrid
                    }
                >
                    <div
                        style={
                            styles.profileCard
                        }
                    >

                        <div
                            style={
                                styles.profileMain
                            }
                        >

                            <div
                                style={
                                    styles.avatar
                                }
                            >
                                {getInitials()}
                            </div>


                            <div
                                style={
                                    styles.profileName
                                }
                            >
                                {getDisplayName()}
                            </div>


                            <div
                                style={
                                    styles.profileEmail
                                }
                            >
                                {profile.email ||
                                    "—"}
                            </div>


                            <div
                                style={
                                    styles.roleBadge
                                }
                            >
                                <ShieldCheck
                                    size={12}
                                />

                                {formatRole(
                                    profile.role
                                )}
                            </div>

                        </div>


                        <div
                            style={
                                styles.profileDivider
                            }
                        />


                        <div
                            style={
                                styles.profileMeta
                            }
                        >

                            <div>
                                Last login:{" "}
                                {profile.last_login
                                    ? new Date(
                                        profile.last_login
                                    ).toLocaleString(
                                        "en-US",
                                        {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                            hour: "numeric",
                                            minute: "2-digit",
                                        }
                                    )
                                    : "-"}
                            </div>

                        </div>


                    </div>

                    <div
                        style={
                            styles.accountCard
                        }
                    >

                        <div
                            style={
                                styles.cardHeader
                            }
                        >

                            <div>

                                <div
                                    style={
                                        styles.cardTitle
                                    }
                                >
                                    Account Information
                                </div>

                                <div
                                    style={
                                        styles.cardSubtitle
                                    }
                                >
                                    Your personal account
                                    information
                                </div>

                            </div>

                            <button
                                type="button"
                                onClick={() => setShowEditProfile(true)}
                                style={styles.headerEditButton}
                            >
                                <PencilSquare size={12} />
                                Edit
                            </button>
                        </div>


                        <div
                            style={
                                styles.accountBody
                            }
                        >

                            <div
                                style={
                                    styles.accountGrid
                                }
                            >

                                <InfoItem
                                    icon={
                                        <Person
                                            size={14}
                                        />
                                    }
                                    label="Display Name"
                                    value={
                                        getDisplayName()
                                    }
                                />


                                <InfoItem
                                    icon={
                                        <Envelope
                                            size={14}
                                        />
                                    }
                                    label="Username"
                                    value={
                                        profile.username ||
                                        "—"
                                    }
                                />


                                <InfoItem
                                    icon={
                                        <Envelope
                                            size={14}
                                        />
                                    }
                                    label="Email Address"
                                    value={
                                        profile.email ||
                                        "—"
                                    }
                                />

                                <InfoItem
                                    icon={
                                        <ShieldCheck
                                            size={14}
                                        />
                                    }
                                    label="Role"
                                    value={
                                        formatRole(
                                            profile.role
                                        )
                                    }
                                    disabled
                                />
                            </div>

                        </div>

                    </div>

                </div>

                <div
                    style={
                        styles.passwordCard
                    }
                >

                    <div
                        style={
                            styles.cardHeader
                        }
                    >

                        <div>

                            <div
                                style={
                                    styles.cardTitle
                                }
                            >
                                Change Password
                            </div>

                            <div
                                style={
                                    styles.cardSubtitle
                                }
                            >
                                Update your account
                                password
                            </div>

                        </div>

                    </div>

                    <form
                        onSubmit={handleChangePassword}
                        style={styles.passwordBody}
                    >

                        {passwordError && (
                            <div style={styles.passwordError}>
                                {passwordError}
                            </div>
                        )}

                        {passwordSuccess && (
                            <div style={styles.passwordSuccess}>
                                <CheckCircleFill size={13} />
                                {passwordSuccess}
                            </div>
                        )}


                        {/* Current Password */}

                        <div style={styles.fullField}>

                            <label style={styles.label}>
                                Current Password
                            </label>

                            <input
                                type="password"
                                name="current_password"
                                value={
                                    passwordForm.current_password
                                }
                                onChange={
                                    handlePasswordChange
                                }
                                placeholder="Enter current password"
                                disabled={changingPassword}
                                style={styles.input}
                            />

                        </div>


                        {/* New + Confirm Password */}

                        <div style={styles.passwordGrid}>

                            <div>

                                <label style={styles.label}>
                                    New Password
                                </label>

                                <input
                                    type="password"
                                    name="new_password"
                                    value={
                                        passwordForm.new_password
                                    }
                                    onChange={
                                        handlePasswordChange
                                    }
                                    placeholder="Min. 12 characters"
                                    disabled={changingPassword}
                                    style={styles.input}
                                />

                            </div>


                            <div>

                                <label style={styles.label}>
                                    Confirm New Password
                                </label>

                                <input
                                    type="password"
                                    name="confirm_password"
                                    value={
                                        passwordForm.confirm_password
                                    }
                                    onChange={
                                        handlePasswordChange
                                    }
                                    placeholder="Re-enter password"
                                    disabled={changingPassword}
                                    style={styles.input}
                                />

                            </div>

                        </div>


                        {/* Requirement */}

                        <div style={styles.passwordNotice}>

                            <ShieldCheck size={14} />

                            <span>
                                SuperAdmin passwords must be at least
                                12 characters.
                            </span>

                        </div>


                        <div style={styles.passwordActions}>

                            <button
                                type="submit"
                                disabled={changingPassword}
                                style={styles.updateButton}
                            >
                                <Key size={13} />

                                {changingPassword
                                    ? "Updating..."
                                    : "Update Password"}
                            </button>

                        </div>

                    </form>

                </div>

            </div>

            <EditProfileModal
                show={showEditProfile}
                profile={profile}
                onClose={() =>
                    setShowEditProfile(false)
                }
                onUpdated={(updatedUser) => {
                    setProfile(updatedUser);
                }}
            />

        </SuperAdminLayout>
    );
};

const InfoItem = ({
    icon,
    label,
    value,
    disabled = false,
}) => {

    return (

        <div
            style={{
                ...styles.infoItem,
                ...(disabled
                    ? styles.disabledItem
                    : {}),
            }}
        >

            <div
                style={
                    styles.infoLabel
                }
            >

                <span
                    style={
                        styles.infoIcon
                    }
                >
                    {icon}
                </span>

                {label}

            </div>


            <div
                style={
                    styles.infoValue
                }
            >
                {value}
            </div>

        </div>
    );
};

const styles = {
    page: {
        width: "100%",
        maxWidth: "1500px",
        margin: "0 auto",
        fontFamily:
            "'Inter', 'Segoe UI', sans-serif",
    },

    pageHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
    },


    title: {
        margin: 0,
        fontSize: "22px",
        fontWeight: 800,
        color: "#111827",
    },

    subtitle: {
        margin: "5px 0 0",
        fontSize: "12px",
        color: "#6B7280",
    },

    topGrid: {
        display: "grid",
        gridTemplateColumns:
            "minmax(240px, 0.34fr) minmax(0, 1fr)",
        gap: "16px",
        alignItems: "stretch",
    },


    profileCard: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        padding: "28px 20px 19px",
        minHeight: "320px",
        display: "flex",
        flexDirection: "column",
    },

    profileMain: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
    },

    avatar: {
        width: "82px",
        height: "82px",
        borderRadius: "50%",
        background: "#E5E7EB",
        color: "#374151",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "23px",
        fontWeight: 800,
        marginBottom: "14px",
    },

    profileName: {
        fontSize: "17px",
        fontWeight: 800,
        color: "#1F2937",
    },

    profileEmail: {
        marginTop: "5px",
        fontSize: "12px",
        color: "#6B7280",
    },

    roleBadge: {
        marginTop: "11px",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 11px",
        borderRadius: "6px",
        background: "#F3F4F6",
        color: "#374151",
        fontSize: "11px",
        fontWeight: 700,
    },

    profileDivider: {
        width: "100%",
        borderTop: "1px solid #E5E7EB",
        margin: "21px 0 14px",
    },

    profileMeta: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        textAlign: "center",
        fontSize: "11px",
        lineHeight: 1.5,
        color: "#9CA3AF",
    },

    profileEditButton: {
        marginTop: "auto",
        width: "100%",
        height: "36px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "11px",
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        cursor: "pointer",
    },

    accountCard: {
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        overflow: "hidden",
        minHeight: "320px",
    },

    cardHeader: {
        minHeight: "66px",
        padding: "15px 20px",
        borderBottom:
            "1px solid #E5E7EB",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
    },

    cardTitle: {
        fontSize: "14px",
        fontWeight: 800,
        color: "#1F2937",
    },

    cardSubtitle: {
        marginTop: "5px",
        fontSize: "11px",
        color: "#9CA3AF",
    },

    headerEditButton: {
        height: "32px",
        padding: "0 12px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#4B5563",
        fontSize: "11px",
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        gap: "5px",
        cursor: "pointer",
    },

    accountBody: {
        padding: "0 20px",
    },

    accountGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(2, minmax(0, 1fr))",
        columnGap: "20px",
        rowGap: 0,
    },

    infoItem: {
        padding: "13px 0",
        borderBottom: "1px solid #F1F5F9",
    },

    disabledItem: {
        background: "#FAFAFA",
    },

    infoLabel: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginBottom: "6px",
        fontSize: "11px",
        fontWeight: 600,
        color: "#6B7280",
    },

    infoIcon: {
        display: "flex",
        color: "#9CA3AF",
    },

    infoValue: {
        minHeight: "34px",
        padding: "7px 10px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        fontSize: "12px",
        fontWeight: 600,
        color: "#374151",
        boxSizing: "border-box",
    },

    passwordCard: {
        marginTop: "16px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        overflow: "hidden",
    },

    passwordBody: {
        padding: "19px 20px 20px",
    },

    fullField: {
        marginBottom: "16px",
    },

    passwordGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(2, minmax(0, 1fr))",
        gap: "16px",
    },

    label: {
        display: "block",
        marginBottom: "7px",
        fontSize: "11px",
        fontWeight: 600,
        color: "#6B7280",
    },

    input: {
        width: "100%",
        height: "38px",
        padding: "0 11px",
        border:
            "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#1F2937",
        fontSize: "12px",
        outline: "none",
        boxSizing: "border-box",
    },

    passwordNotice: {
        marginTop: "16px",
        minHeight: "38px",
        padding: "0 12px",
        border:
            "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#F9FAFB",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "11px",
        fontWeight: 500,
    },

    passwordActions: {
        marginTop: "14px",
        display: "flex",
        justifyContent: "flex-start",
    },

    updateButton: {
        height: "36px",
        padding: "0 15px",
        border: "none",
        borderRadius: "6px",
        background: "#374151",
        color: "#FFFFFF",
        fontSize: "11px",
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        gap: "6px",
        cursor: "pointer",
    },

    loading: {
        padding: "45px",
        textAlign: "center",
        color: "#6B7280",
        fontSize: "13px",
    },

    error: {
        padding: "14px 16px",
        background: "#FEF2F2",
        border:
            "1px solid #FECACA",
        borderRadius: "7px",
        color: "#B91C1C",
        fontSize: "11px",
    },

    passwordError: {
        marginBottom: "15px",
        padding: "11px 12px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        borderRadius: "6px",
        color: "#B91C1C",
        fontSize: "11px",
    },

    passwordSuccess: {
        marginBottom: "15px",
        padding: "11px 12px",
        background: "#F0FDF4",
        border: "1px solid #BBF7D0",
        borderRadius: "6px",
        color: "#15803D",
        fontSize: "11px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
    },

};


export default MyProfile;
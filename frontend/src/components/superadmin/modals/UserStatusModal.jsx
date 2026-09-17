import { useState } from "react";
import {
    X,
    CheckCircle,
    XCircle,
    Person,
} from "react-bootstrap-icons";

import { updateUserStatus } from "../../../services/superadminService";


const UserStatusModal = ({
    user,
    onClose,
    onUpdated,
}) => {

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");


    if (!user) return null;


    const isActive = user.is_active;


    const handleSubmit = async (e) => {

        e.preventDefault();

        setSaving(true);
        setError("");

        try {

            const response =
                await updateUserStatus(user.id);

            if (!response?.success) {

                throw new Error(
                    response?.message ||
                    "Failed to update user status."
                );

            }

            onUpdated(response.data);

        } catch (err) {

            console.error(
                "Failed to update user status:",
                err
            );

            const backendError =
                err?.response?.data;

            if (
                backendError &&
                typeof backendError === "object"
            ) {

                const firstError =
                    Object.values(
                        backendError
                    )[0];

                if (Array.isArray(firstError)) {
                    setError(firstError[0]);
                } else {
                    setError(
                        firstError ||
                        "Failed to update user status."
                    );
                }

            } else {

                setError(
                    err?.message ||
                    "Failed to update user status."
                );

            }

        } finally {

            setSaving(false);

        }

    };


    const fullName =
        `${user.first_name || ""} ${user.last_name || ""}`.trim();


    const initials =
        `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`
            .toUpperCase();


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                <div style={styles.header}>

                    <div>

                        <div style={styles.title}>
                            {isActive
                                ? "Deactivate User"
                                : "Activate User"}
                        </div>

                        <div style={styles.subtitle}>
                            Change the user's account status
                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                        disabled={saving}
                    >
                        <X size={17} />
                    </button>

                </div>

                <div style={styles.content}>

                    {/* Status Icon */}

                    <div
                        style={{
                            ...styles.iconWrapper,
                            ...(isActive
                                ? styles.deactivateIcon
                                : styles.activateIcon),
                        }}
                    >

                        {isActive ? (
                            <XCircle size={28} />
                        ) : (
                            <CheckCircle size={28} />
                        )}

                    </div>


                    {/* Heading */}

                    <div style={styles.heading}>

                        {isActive
                            ? "Deactivate this user?"
                            : "Activate this user?"}

                    </div>


                    {/* User */}

                    <div style={styles.userCard}>

                        <div
                            style={{
                                ...styles.avatar,
                                ...(isActive
                                    ? styles.deactivateAvatar
                                    : styles.activateAvatar),
                            }}
                        >
                            {initials || (
                                <Person size={17} />
                            )}
                        </div>

                        <div style={styles.userInfo}>

                            <div style={styles.userName}>
                                {fullName ||
                                    user.username ||
                                    "User"}
                            </div>

                            <div style={styles.username}>
                                @{user.username || "—"}
                            </div>

                        </div>

                    </div>


                    {/* Description */}

                    <div style={styles.description}>

                        {isActive ? (
                            <>
                                Are you sure you want to deactivate <strong> {fullName || user.username}</strong>? They will no longer be able to access ProTrack.
                            </>
                        ) : (
                            <>
                                Are you sure you want to activate <strong> {fullName || user.username}</strong>? They will regain access to ProTrack.
                            </>
                        )}

                    </div>


                    {/* Error */}

                    {error && (

                        <div style={styles.error}>
                            {error}
                        </div>

                    )}

                </div>


                <div style={styles.footer}>

                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.cancelButton}
                        disabled={saving}
                    >
                        Cancel
                    </button>


                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={saving}
                        style={{
                            ...styles.actionButton,
                            ...(isActive
                                ? styles.deactivateButton
                                : styles.activateButton),
                            opacity: saving ? 0.6 : 1,
                        }}
                    >

                        {saving
                            ? "Saving..."
                            : isActive
                                ? "Deactivate"
                                : "Activate"}

                    </button>

                </div>

            </div>

        </div>
    );
};


const styles = {

    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.40)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },

    modal: {
        width: "100%",
        maxWidth: "450px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "13px",
        boxShadow: "0 24px 60px rgba(15, 23, 42, 0.18)",
        overflow: "hidden",
    },

    header: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "20px 22px 18px",
        borderBottom: "1px solid #E5E7EB",
    },

    title: {
        fontSize: "18px",
        fontWeight: 700,
        color: "#111827",
    },


    subtitle: {
        marginTop: "4px",
        fontSize: "13px",
        color: "#6B7280",
    },


    closeButton: {
        width: "32px",
        height: "32px",
        border: "1px solid #E5E7EB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    content: {
        padding: "28px 26px 25px",
        textAlign: "center",
    },


    iconWrapper: {
        width: "60px",
        height: "60px",
        margin: "0 auto 17px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },


    deactivateIcon: {
        background: "#FEF2F2",
        color: "#DC2626",
    },


    activateIcon: {
        background: "#ECFDF5",
        color: "#059669",
    },


    heading: {
        fontSize: "18px",
        fontWeight: 700,
        color: "#111827",
    },

    userCard: {
        display: "flex",
        alignItems: "center",
        textAlign: "left",
        gap: "11px",
        marginTop: "18px",
        padding: "12px 14px",
        background: "#F8FAFC",
        border: "1px solid #E5E7EB",
        borderRadius: "9px",
    },


    avatar: {
        width: "40px",
        height: "40px",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "13px",
        fontWeight: 700,
        flexShrink: 0,
    },


    deactivateAvatar: {
        background: "#FEE2E2",
        color: "#DC2626",
    },


    activateAvatar: {
        background: "#D1FAE5",
        color: "#059669",
    },


    userInfo: {
        minWidth: 0,
    },


    userName: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
    },


    username: {
        marginTop: "2px",
        fontSize: "12px",
        color: "#6B7280",
    },


    description: {
        marginTop: "15px",
        fontSize: "14px",
        lineHeight: 1.6,
        color: "#6B7280",
    },


    error: {
        marginTop: "16px",
        padding: "11px 13px",
        borderRadius: "7px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#DC2626",
        fontSize: "13px",
        textAlign: "left",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: "9px",
        padding: "16px 22px",
        borderTop: "1px solid #E5E7EB",
        background: "#FAFAFA",
    },


    cancelButton: {
        height: "40px",
        padding: "0 17px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
    },


    actionButton: {
        height: "40px",
        padding: "0 19px",
        border: "none",
        borderRadius: "7px",
        color: "#FFFFFF",
        fontSize: "13px",
        fontWeight: 700,
        cursor: "pointer",
    },


    activateButton: {
        background: "#059669",
    },


    deactivateButton: {
        background: "#DC2626",
    },

};


export default UserStatusModal;
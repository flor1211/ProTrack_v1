import { useState } from "react";
import {
    X,
    CheckCircle,
    XCircle,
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


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* Header */}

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
                        <X size={15} />
                    </button>

                </div>


                {/* Content */}

                <div style={styles.content}>

                    <div
                        style={{
                            ...styles.iconWrapper,
                            ...(isActive
                                ? styles.deactivateIcon
                                : styles.activateIcon),
                        }}
                    >

                        {isActive ? (
                            <XCircle size={25} />
                        ) : (
                            <CheckCircle size={25} />
                        )}

                    </div>


                    <div style={styles.heading}>

                        {isActive
                            ? "Deactivate this user?"
                            : "Activate this user?"}

                    </div>


                    <div style={styles.description}>

                        {isActive ? (
                            <>
                                Are you sure you want to
                                deactivate{" "}
                                <strong>
                                    {fullName || user.username}
                                </strong>
                                ? They will no longer be
                                able to access ProTrack.
                            </>
                        ) : (
                            <>
                                Are you sure you want to
                                activate{" "}
                                <strong>
                                    {fullName || user.username}
                                </strong>
                                ? They will regain access
                                to ProTrack.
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


                {/* Footer */}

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
        background: "rgba(15, 23, 42, 0.35)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },

    modal: {
        width: "100%",
        maxWidth: "430px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "12px",
        boxShadow:
            "0 20px 50px rgba(15, 23, 42, 0.15)",
        overflow: "hidden",
    },

    header: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "18px 20px",
        borderBottom: "1px solid #E5E7EB",
    },

    title: {
        fontSize: "15px",
        fontWeight: 800,
        color: "#111827",
    },

    subtitle: {
        marginTop: "4px",
        fontSize: "11px",
        color: "#9CA3AF",
    },

    closeButton: {
        width: "28px",
        height: "28px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    content: {
        padding: "28px 25px",
        textAlign: "center",
    },

    iconWrapper: {
        width: "52px",
        height: "52px",
        margin: "0 auto 15px",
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
        fontSize: "14px",
        fontWeight: 800,
        color: "#111827",
    },

    description: {
        marginTop: "8px",
        fontSize: "11px",
        lineHeight: 1.6,
        color: "#6B7280",
    },

    error: {
        marginTop: "15px",
        padding: "9px 11px",
        borderRadius: "6px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#DC2626",
        fontSize: "10px",
        textAlign: "left",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "8px",
        padding: "15px 20px",
        borderTop: "1px solid #E5E7EB",
        background: "#FAFAFA",
    },

    cancelButton: {
        height: "34px",
        padding: "0 15px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "10px",
        fontWeight: 600,
        cursor: "pointer",
    },

    actionButton: {
        height: "34px",
        padding: "0 17px",
        border: "none",
        borderRadius: "6px",
        color: "#FFFFFF",
        fontSize: "10px",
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
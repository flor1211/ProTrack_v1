import { useState } from "react";
import {
    X,
    ExclamationTriangle,
    CheckCircle,
} from "react-bootstrap-icons";

import { updateTenantStatus } from "../../../services/superadminService";

const TenantStatusModal = ({
    tenant,
    onClose,
    onUpdated,
}) => {

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const isDeactivating = tenant?.is_active;


    const handleConfirm = async () => {

        try {

            setSaving(true);
            setError("");

            const response = await updateTenantStatus(
                tenant.id,
                !isDeactivating
            );

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to update tenant status."
                );
            }

            onUpdated(response.data);

        } catch (err) {

            console.error(
                "Failed to update tenant status:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to update tenant status."
            );

        } finally {

            setSaving(false);

        }
    };


    if (!tenant) {
        return null;
    }


    return (
        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* Close */}
                <button
                    type="button"
                    onClick={onClose}
                    style={styles.closeButton}
                    disabled={saving}
                >
                    <X size={14} />
                </button>


                {/* Icon */}
                <div
                    style={{
                        ...styles.iconWrapper,
                        background: isDeactivating
                            ? "rgba(244,63,94,.10)"
                            : "rgba(16,185,129,.10)",
                        color: isDeactivating
                            ? "#F43F5E"
                            : "#10B981",
                    }}
                >
                    {isDeactivating ? (
                        <ExclamationTriangle
                            size={20}
                        />
                    ) : (
                        <CheckCircle
                            size={20}
                        />
                    )}
                </div>


                {/* Title */}
                <div style={styles.title}>

                    {isDeactivating
                        ? "Deactivate Tenant?"
                        : "Reactivate Tenant?"}

                </div>


                {/* Description */}
                <div style={styles.description}>

                    {isDeactivating ? (
                        <>
                            Are you sure you want to deactivate{" "}
                            <strong>
                                {tenant.organization_name}
                            </strong>
                            ? Users under this tenant may no
                            longer be able to access the system.
                        </>
                    ) : (
                        <>
                            Are you sure you want to reactivate{" "}
                            <strong>
                                {tenant.organization_name}
                            </strong>
                            ? Users under this tenant will be
                            able to access the system again.
                        </>
                    )}

                </div>


                {/* Error */}
                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}


                {/* Actions */}
                <div style={styles.actions}>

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
                        onClick={handleConfirm}
                        style={{
                            ...styles.confirmButton,
                            background: isDeactivating
                                ? "#F43F5E"
                                : "#10B981",
                            opacity: saving ? 0.6 : 1,
                        }}
                        disabled={saving}
                    >
                        {saving
                            ? "Please wait..."
                            : isDeactivating
                                ? "Deactivate"
                                : "Reactivate"}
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
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },

    modal: {
        position: "relative",
        width: "100%",
        maxWidth: "440px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        boxShadow:
            "0 18px 45px rgba(15, 23, 42, 0.16)",
        padding: "30px 24px 24px",
        textAlign: "center",
    },

    closeButton: {
        position: "absolute",
        top: "13px",
        right: "13px",
        width: "34px",
        height: "34px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    iconWrapper: {
        width: "52px",
        height: "52px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 16px",
    },

    title: {
        fontSize: "17px",
        fontWeight: 800,
        color: "#1F2937",
        marginBottom: "9px",
    },

    description: {
        fontSize: "12px",
        lineHeight: 1.65,
        color: "#6B7280",
        maxWidth: "350px",
        margin: "0 auto",
    },

    error: {
        marginTop: "16px",
        padding: "11px 12px",
        borderRadius: "6px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#B91C1C",
        fontSize: "11px",
        textAlign: "left",
    },

    actions: {
        display: "flex",
        justifyContent: "center",
        gap: "9px",
        marginTop: "24px",
    },

    cancelButton: {
        height: "38px",
        padding: "0 17px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#4B5563",
        fontSize: "11px",
        fontWeight: 600,
        cursor: "pointer",
    },

    confirmButton: {
        height: "38px",
        padding: "0 18px",
        border: "none",
        borderRadius: "6px",
        color: "#FFFFFF",
        fontSize: "11px",
        fontWeight: 700,
        cursor: "pointer",
    },

};


export default TenantStatusModal;
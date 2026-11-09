import { useState } from "react";
import { X } from "react-bootstrap-icons";
import { useAlert } from "../../../contexts/useAlert";

import { updateTenant } from "../../../services/superadminService";

const EditTenantModal = ({
    tenant,
    onClose,
    onUpdated,
}) => {
    const { showAlert } = useAlert();

    const [organizationName, setOrganizationName] = useState(tenant?.organization_name || "");
    const [subdomain, setSubdomain] = useState(tenant?.subdomain || "");
    const [address, setAddress] = useState(tenant?.address || "");
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!organizationName.trim()) {
            setError("Organization name is required.");
            return;
        }

        if (!subdomain.trim()) {
            setError("Subdomain is required.");
            return;
        }

        if (!address.trim()) {
            setError("Address is required.");
            return;
        }

        try {

            setSaving(true);
            setError("");

            const response = await updateTenant(
                tenant.id,
                {
                    organization_name: organizationName.trim(),
                    subdomain: subdomain.trim(),
                    address: address.trim(),
                }
            );

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to update tenant."
                );
            }

            onUpdated(response.data);

            showAlert({ type: "success", message: "Tenant updated successfully" });

        } catch (err) {

            console.error(
                "Failed to update tenant:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to update tenant."
            );

        } finally {

            setSaving(false);

        }
    };


    return (
        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* Header */}
                <div style={styles.header}>

                    <div>
                        <div style={styles.title}>
                            Edit Tenant
                        </div>

                        <div style={styles.subtitle}>
                            Update tenant information
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                    >
                        <X size={14} />
                    </button>

                </div>


                {/* Error */}
                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}


                {/* Form */}
                <form onSubmit={handleSubmit}>

                    <div style={styles.formGroup}>

                        <label style={styles.label}>
                            Organization Name
                        </label>

                        <input
                            type="text"
                            value={organizationName}
                            onChange={(e) =>
                                setOrganizationName(
                                    e.target.value
                                )
                            }
                            style={styles.input}
                            disabled={saving}
                            required
                        />

                    </div>


                    <div style={styles.formGroup}>

                        <label style={styles.label}>
                            Subdomain
                        </label>

                        <input
                            type="text"
                            value={subdomain}
                            onChange={(e) =>
                                setSubdomain(
                                    e.target.value
                                )
                            }
                            style={styles.input}
                            disabled={saving}
                            required
                        />

                    </div>

                    <div style={styles.formGroup}>

                        <label style={styles.label}>
                            Address
                        </label>

                        <input
                            type="text"
                            value={address}
                            onChange={(e) =>
                                setAddress(
                                    e.target.value
                                )
                            }
                            style={styles.input}
                            disabled={saving}
                            required
                        />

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
                            type="submit"
                            style={{
                                ...styles.saveButton,
                                opacity: saving ? 0.6 : 1,
                            }}
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                    </div>

                </form>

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
        width: "100%",
        maxWidth: "580px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        boxShadow:
            "0 18px 45px rgba(15, 23, 42, 0.16)",
        overflow: "hidden",
    },

    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px 20px",
        borderBottom: "1px solid #E5E7EB",
    },

    title: {
        fontSize: "16px",
        fontWeight: 800,
        color: "#1F2937",
    },

    subtitle: {
        marginTop: "5px",
        fontSize: "11px",
        color: "#6B7280",
    },

    closeButton: {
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

    formGroup: {
        padding: "0 20px",
        marginTop: "18px",
    },

    label: {
        display: "block",
        marginBottom: "7px",
        fontSize: "11px",
        fontWeight: 600,
        color: "#4B5563",
    },

    input: {
        width: "100%",
        height: "40px",
        boxSizing: "border-box",
        padding: "0 12px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#1F2937",
        fontFamily: "'Outfit', sans-serif",
        fontSize: "12px",
        outline: "none",
    },

    error: {
        margin: "15px 20px 0",
        padding: "11px 12px",
        borderRadius: "6px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#B91C1C",
        fontSize: "11px",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "9px",
        padding: "20px",
        marginTop: "4px",
        borderTop: "1px solid #E5E7EB",
    },

    cancelButton: {
        height: "38px",
        padding: "0 16px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#4B5563",
        fontSize: "11px",
        fontWeight: 600,
        cursor: "pointer",
    },

    saveButton: {
        height: "38px",
        padding: "0 18px",
        border: "none",
        borderRadius: "6px",
        background: "#374151",
        color: "#FFFFFF",
        fontSize: "11px",
        fontWeight: 700,
        cursor: "pointer",
    },

};

export default EditTenantModal;

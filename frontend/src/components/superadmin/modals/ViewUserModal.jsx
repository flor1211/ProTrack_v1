import { X, Person, Building, Envelope, Calendar3 } from "react-bootstrap-icons";


const ViewUserModal = ({
    user,
    onClose,
}) => {

    if (!user) return null;


    const fullName =
        `${user.first_name || ""} ${user.last_name || ""}`.trim();


    const formatRole = (role) => {

        if (!role) return "—";

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char =>
                char.toUpperCase()
            );
    };


    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(date).toLocaleDateString(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric",
            }
        );
    };


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* Header */}

                <div style={styles.header}>

                    <div>

                        <div style={styles.title}>
                            User Details
                        </div>

                        <div style={styles.subtitle}>
                            View user account information
                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                    >
                        <X size={15} />
                    </button>

                </div>


                {/* User Header */}

                <div style={styles.userHeader}>

                    <div style={styles.avatar}>

                        {user.first_name
                            ?.charAt(0)
                            ?.toUpperCase() ||
                            user.username
                                ?.charAt(0)
                                ?.toUpperCase() ||
                            "U"}

                    </div>


                    <div>

                        <div style={styles.name}>
                            {fullName || user.username}
                        </div>

                        <div style={styles.username}>
                            @{user.username}
                        </div>

                    </div>

                </div>


                {/* Information */}

                <div style={styles.infoGrid}>

                    <div style={styles.infoItem}>

                        <div style={styles.infoIcon}>
                            <Envelope size={14} />
                        </div>

                        <div>
                            <div style={styles.label}>
                                Email
                            </div>

                            <div style={styles.value}>
                                {user.email || "—"}
                            </div>
                        </div>

                    </div>


                    <div style={styles.infoItem}>

                        <div style={styles.infoIcon}>
                            <Building size={14} />
                        </div>

                        <div>
                            <div style={styles.label}>
                                Institution
                            </div>

                            <div style={styles.value}>
                                {user.tenant_name || "—"}
                            </div>
                        </div>

                    </div>


                    <div style={styles.infoItem}>

                        <div style={styles.infoIcon}>
                            <Person size={14} />
                        </div>

                        <div>
                            <div style={styles.label}>
                                Role
                            </div>

                            <div style={styles.value}>
                                {formatRole(user.role)}
                            </div>
                        </div>

                    </div>


                    <div style={styles.infoItem}>

                        <div style={styles.infoIcon}>
                            <Calendar3 size={14} />
                        </div>

                        <div>
                            <div style={styles.label}>
                                Created
                            </div>

                            <div style={styles.value}>
                                {formatDate(user.created_at)}
                            </div>
                        </div>

                    </div>

                </div>


                {/* Status */}

                <div style={styles.statusRow}>

                    <span style={styles.statusLabel}>
                        Account Status
                    </span>

                    <span
                        style={{
                            ...styles.statusBadge,
                            ...(user.is_active
                                ? styles.active
                                : styles.inactive),
                        }}
                    >

                        <span style={styles.statusDot} />

                        {user.is_active
                            ? "Active"
                            : "Inactive"}

                    </span>

                </div>


                {/* Footer */}

                <div style={styles.footer}>

                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeFooter}
                    >
                        Close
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
        maxWidth: "480px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "12px",
        boxShadow: "0 20px 50px rgba(15, 23, 42, 0.15)",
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

    userHeader: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "20px",
        background: "#F8FAFC",
        borderBottom: "1px solid #F0F1F3",
    },

    avatar: {
        width: "46px",
        height: "46px",
        borderRadius: "10px",
        background: "#EEF2FF",
        color: "#6366F1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "16px",
        fontWeight: 800,
    },

    name: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
    },

    username: {
        marginTop: "3px",
        fontSize: "11px",
        color: "#9CA3AF",
    },

    infoGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "18px 20px",
        padding: "20px",
    },

    infoItem: {
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
    },

    infoIcon: {
        width: "28px",
        height: "28px",
        borderRadius: "6px",
        background: "#F3F4F6",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },

    label: {
        fontSize: "9px",
        fontWeight: 700,
        color: "#9CA3AF",
        textTransform: "uppercase",
        letterSpacing: ".05em",
    },

    value: {
        marginTop: "4px",
        fontSize: "12px",
        fontWeight: 600,
        color: "#374151",
        wordBreak: "break-word",
    },

    statusRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        margin: "0 20px",
        padding: "12px 0",
        borderTop: "1px solid #E5E7EB",
    },

    statusLabel: {
        fontSize: "11px",
        fontWeight: 600,
        color: "#6B7280",
    },

    statusBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "5px 9px",
        borderRadius: "6px",
        fontSize: "10px",
        fontWeight: 700,
    },

    active: {
        background: "#ECFDF5",
        color: "#059669",
    },

    inactive: {
        background: "#FEF2F2",
        color: "#DC2626",
    },

    statusDot: {
        width: "5px",
        height: "5px",
        borderRadius: "50%",
        background: "currentColor",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        padding: "16px 20px",
        borderTop: "1px solid #E5E7EB",
    },

    closeFooter: {
        height: "34px",
        padding: "0 16px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "11px",
        fontWeight: 600,
        cursor: "pointer",
    },

};


export default ViewUserModal;
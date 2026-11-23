import {
    X,
    Person,
    Envelope,
    Briefcase,
    Building,
    Calendar3,
    CheckCircle,
    XCircle,
} from "react-bootstrap-icons";


const ViewUserModal = ({
    user,
    onClose,
}) => {

    if (!user) return null;

    const formatRole = (role) => {

        if (!role) return "-";

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(
                /\b\w/g,
                (char) => char.toUpperCase()
            );

    };


    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric",
                year: "numeric",
            }
        );

    };


    const fullName =
        `${user.first_name || ""} ${user.last_name || ""}`.trim()
        || "Unnamed User";

    const initials =
        `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`
            .toUpperCase();

    const isActive = user.is_active;


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>


                <div style={styles.header}>

                    <div style={styles.headerLeft}>

                        <div style={styles.headerIcon}>
                            <Person size={20} />
                        </div>

                        <div>

                            <div style={styles.title}>
                                User Details
                            </div>

                            <div style={styles.subtitle}>
                                View account information
                            </div>

                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                    >
                        <X size={18} />
                    </button>

                </div>


                <div style={styles.userSummary}>


                    <div style={styles.userInfo}>

                        <div style={styles.userName}>
                            {fullName}
                        </div>

                        <div style={styles.username}>
                            @{user.username || "-"}
                        </div>

                    </div>


                    {/* STATUS */}

                    <div
                        style={{
                            ...styles.statusBadge,
                            ...(isActive
                                ? styles.active
                                : styles.inactive),
                        }}
                    >

                        {isActive ? (
                            <CheckCircle size={14} />
                        ) : (
                            <XCircle size={14} />
                        )}

                        {isActive
                            ? "Active"
                            : "Inactive"}

                    </div>

                </div>



                <div style={styles.content}>

                    <div style={styles.sectionTitle}>
                        Account Information
                    </div>


                    <div style={styles.infoCard}>

                        {/* Email */}

                        <div style={styles.infoRow}>

                            <div style={styles.infoLabel}>

                                <div style={styles.infoIcon}>
                                    <Envelope size={15} />
                                </div>

                                <span>
                                    Email Address
                                </span>

                            </div>

                            <div style={styles.infoValue}>
                                {user.email || "-"}
                            </div>

                        </div>


                        {/* Role */}

                        <div style={styles.infoRow}>

                            <div style={styles.infoLabel}>

                                <div style={styles.infoIcon}>
                                    <Briefcase size={15} />
                                </div>

                                <span>
                                    Role
                                </span>

                            </div>

                            <div style={styles.roleBadge}>
                                {formatRole(user.role)}
                            </div>

                        </div>


                        {/* Department */}

                        <div style={styles.infoRow}>

                            <div style={styles.infoLabel}>

                                <div style={styles.infoIcon}>
                                    <Building size={15} />
                                </div>

                                <span>
                                    Department
                                </span>

                            </div>

                            <div style={styles.infoValue}>
                                {user.department_name || "-"}
                            </div>

                        </div>


                        {/* Status */}

                        <div style={styles.infoRow}>

                            <div style={styles.infoLabel}>

                                {isActive ? (
                                    <div
                                        style={{
                                            ...styles.infoIcon,
                                            color: "#059669",
                                        }}
                                    >
                                        <CheckCircle size={15} />
                                    </div>
                                ) : (
                                    <div
                                        style={{
                                            ...styles.infoIcon,
                                            color: "#DC2626",
                                        }}
                                    >
                                        <XCircle size={15} />
                                    </div>
                                )}

                                <span>
                                    Account Status
                                </span>

                            </div>

                            <div
                                style={{
                                    ...styles.statusText,
                                    color: isActive
                                        ? "#059669"
                                        : "#DC2626",
                                }}
                            >
                                {isActive
                                    ? "Active"
                                    : "Inactive"}
                            </div>

                        </div>


                        {/* Created */}

                        <div style={styles.infoRow}>

                            <div style={styles.infoLabel}>

                                <div style={styles.infoIcon}>
                                    <Calendar3 size={15} />
                                </div>

                                <span>
                                    Member Since
                                </span>

                            </div>

                            <div style={styles.infoValue}>
                                {formatDate(
                                    user.created_at
                                )}
                            </div>

                        </div>

                    </div>

                    <div style={styles.usernameCard}>

                        <div>

                            <div style={styles.usernameLabel}>
                                Username
                            </div>

                            <div style={styles.usernameValue}>
                                @{user.username || "-"}
                            </div>

                        </div>

                        <div style={styles.accountBadge}>
                            Account
                        </div>

                    </div>

                </div>

                <div style={styles.footer}>

                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeFooterButton}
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
        background: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },


    modal: {
        width: "100%",
        maxWidth: "600px",
        maxHeight: "90vh",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "14px",
        boxShadow:
            "0 24px 70px rgba(15, 23, 42, 0.20)",
        overflow: "hidden",
    },


    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 24px",
        background: "#FFFFFF",
        borderBottom: "1px solid #E5E7EB",
    },


    headerLeft: {
        display: "flex",
        alignItems: "center",
        gap: "13px",
    },


    headerIcon: {
        width: "42px",
        height: "42px",
        borderRadius: "9px",
        background: "#FEF2F2",
        color: "#8B0000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },


    title: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#111827",
    },


    subtitle: {
        marginTop: "3px",
        fontSize: "13px",
        color: "#6B7280",
    },


    closeButton: {
        width: "34px",
        height: "34px",
        border: "1px solid #E5E7EB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },



    userSummary: {
        display: "flex",
        alignItems: "center",
        gap: "13px",
        padding: "18px 24px",
        background: "#FAFAFA",
        borderBottom: "1px solid #F0F1F3",
    },


    avatar: {
        width: "48px",
        height: "48px",
        borderRadius: "10px",
        background: "#FEE2E2",
        color: "#8B0000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "15px",
        fontWeight: 700,
        flexShrink: 0,
    },


    userInfo: {
        flex: 1,
        minWidth: 0,
    },


    userName: {
        fontSize: "16px",
        fontWeight: 700,
        color: "#111827",
    },


    username: {
        marginTop: "3px",
        fontSize: "12px",
        color: "#6B7280",
    },

    statusBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: 600,
        whiteSpace: "nowrap",
    },


    active: {
        background: "#ECFDF5",
        color: "#059669",
    },


    inactive: {
        background: "#FEF2F2",
        color: "#DC2626",
    },


    content: {
        padding: "22px 24px",
        overflowY: "auto",
    },


    sectionTitle: {
        marginBottom: "12px",
        fontSize: "13px",
        fontWeight: 700,
        color: "#374151",
    },


    infoCard: {
        border: "1px solid #E5E7EB",
        borderRadius: "9px",
        overflow: "hidden",
    },


    infoRow: {
        minHeight: "54px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "20px",
        padding: "10px 14px",
        borderBottom: "1px solid #F0F1F3",
    },


    infoLabel: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        fontSize: "13px",
        color: "#6B7280",
        fontWeight: 500,
    },


    infoIcon: {
        width: "28px",
        height: "28px",
        borderRadius: "7px",
        background: "#F8FAFC",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },


    infoValue: {
        fontSize: "13px",
        fontWeight: 600,
        color: "#111827",
        textAlign: "right",
        wordBreak: "break-word",
    },


    roleBadge: {
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 10px",
        borderRadius: "6px",
        background: "#F3F4F6",
        color: "#374151",
        fontSize: "12px",
        fontWeight: 600,
    },


    statusText: {
        fontSize: "13px",
        fontWeight: 700,
    },


    usernameCard: {
        marginTop: "14px",
        padding: "13px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        border: "1px solid #E5E7EB",
        borderRadius: "9px",
        background: "#FAFAFA",
    },


    usernameLabel: {
        fontSize: "11px",
        color: "#9CA3AF",
        textTransform: "uppercase",
        letterSpacing: ".04em",
        fontWeight: 700,
    },


    usernameValue: {
        marginTop: "3px",
        fontSize: "13px",
        color: "#374151",
        fontWeight: 600,
    },


    accountBadge: {
        padding: "5px 9px",
        borderRadius: "5px",
        background: "#FEE2E2",
        color: "#8B0000",
        fontSize: "11px",
        fontWeight: 600,
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "15px 24px",
        borderTop: "1px solid #E5E7EB",
        background: "#FAFAFA",
    },


    closeFooterButton: {
        height: "40px",
        padding: "0 19px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
    },

};


export default ViewUserModal;
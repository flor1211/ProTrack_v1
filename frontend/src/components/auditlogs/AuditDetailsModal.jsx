import {
    X,
    Clock,
    Person,
    Building,
    Activity,
    FileText,
} from "react-bootstrap-icons";


const AuditLogDetailsModal = ({
    log,
    onClose,
}) => {

    if (!log) return null;


    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleString(
            "en-PH",
            {
                month: "long",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }
        );
    };


    const formatRole = (role) => {

        if (!role) return "-";

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) =>
                char.toUpperCase()
            );
    };


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* Header */}

                <div style={styles.header}>

                    <div>

                        <div style={styles.title}>
                            Audit Log Details
                        </div>

                        <div style={styles.subtitle}>
                            View complete activity information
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


                {/* Content */}

                <div style={styles.content}>

                    {/* Action */}

                    <div style={styles.actionSection}>

                        <span
                            style={
                                styles.actionBadge
                            }
                        >
                            {log.action || "-"}
                        </span>

                        <span
                            style={
                                styles.moduleBadge
                            }
                        >
                            {log.module || "-"}
                        </span>

                    </div>


                    {/* Description */}

                    <div style={styles.descriptionBox}>

                        <FileText
                            size={17}
                            color="#6B7280"
                        />

                        <div>

                            <div
                                style={
                                    styles.sectionLabel
                                }
                            >
                                Description
                            </div>

                            <div
                                style={
                                    styles.description
                                }
                            >
                                {log.description ||
                                    "No description available."}
                            </div>

                        </div>

                    </div>


                    {/* Details */}

                    <div style={styles.detailsGrid}>

                        <DetailItem
                            icon={<Building size={14} />}
                            label="Tenant"
                            value={
                                log.tenant ||
                                "System"
                            }
                        />


                        <DetailItem
                            icon={<Person size={14} />}
                            label="User"
                            value={
                                log.user ||
                                "System"
                            }
                        />


                        <DetailItem
                            icon={<Activity size={14} />}
                            label="Role"
                            value={
                                formatRole(
                                    log.role
                                )
                            }
                        />


                        <DetailItem
                            icon={<Activity size={14} />}
                            label="Module"
                            value={
                                log.module ||
                                "-"
                            }
                        />


                        <DetailItem
                            icon={<FileText size={14} />}
                            label="Record ID"
                            value={
                                log.record_id ||
                                "-"
                            }
                            mono
                        />


                        <DetailItem
                            icon={<Clock size={14} />}
                            label="Date & Time"
                            value={
                                formatDate(
                                    log.created_at
                                )
                            }
                        />

                    </div>

                </div>


                {/* Footer */}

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


/* =========================
   DETAIL ITEM
========================= */

const DetailItem = ({
    icon,
    label,
    value,
    mono = false,
}) => {

    return (

        <div style={styles.detailItem}>

            <div style={styles.detailLabel}>

                <span style={styles.detailIcon}>
                    {icon}
                </span>

                {label}

            </div>

            <div
                style={{
                    ...styles.detailValue,
                    ...(mono
                        ? styles.mono
                        : {}),
                }}
            >
                {value}
            </div>

        </div>
    );
};


/* =========================
   STYLES
========================= */

const styles = {

    overlay: {
        position: "fixed",
        inset: 0,
        background:
            "rgba(15, 23, 42, 0.35)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },

    modal: {
        width: "100%",
        maxWidth: "620px",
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
        padding: "19px 22px",
        borderBottom:
            "1px solid #E5E7EB",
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
        width: "29px",
        height: "29px",
        border:
            "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    content: {
        padding: "22px",
    },

    actionSection: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginBottom: "16px",
    },

    actionBadge: {
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 9px",
        borderRadius: "5px",
        background: "#EFF6FF",
        color: "#2563EB",
        fontSize: "10px",
        fontWeight: 700,
    },

    moduleBadge: {
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 9px",
        borderRadius: "5px",
        background: "#F3F4F6",
        color: "#4B5563",
        fontSize: "10px",
        fontWeight: 600,
    },

    descriptionBox: {
        display: "flex",
        alignItems: "flex-start",
        gap: "11px",
        padding: "14px",
        background: "#F9FAFB",
        border:
            "1px solid #E5E7EB",
        borderRadius: "8px",
        marginBottom: "18px",
    },

    sectionLabel: {
        fontSize: "9px",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        color: "#9CA3AF",
        marginBottom: "5px",
    },

    description: {
        fontSize: "11px",
        lineHeight: 1.5,
        color: "#374151",
    },

    detailsGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(2, 1fr)",
        gap: "1px",
        background: "#E5E7EB",
        border:
            "1px solid #E5E7EB",
        borderRadius: "8px",
        overflow: "hidden",
    },

    detailItem: {
        padding: "13px",
        background: "#FFFFFF",
        minWidth: 0,
    },

    detailLabel: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "9px",
        fontWeight: 600,
        color: "#9CA3AF",
        marginBottom: "5px",
    },

    detailIcon: {
        display: "flex",
        alignItems: "center",
        color: "#9CA3AF",
    },

    detailValue: {
        fontSize: "11px",
        fontWeight: 600,
        color: "#111827",
        wordBreak: "break-word",
    },

    mono: {
        fontFamily: "monospace",
        fontSize: "9px",
        fontWeight: 500,
        color: "#4B5563",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        padding: "14px 22px",
        borderTop:
            "1px solid #E5E7EB",
        background: "#FAFAFA",
    },

    closeFooterButton: {
        height: "34px",
        padding: "0 17px",
        border:
            "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "10px",
        fontWeight: 600,
        cursor: "pointer",
    },

};


export default AuditLogDetailsModal;
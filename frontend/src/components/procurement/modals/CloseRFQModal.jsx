import { X, AlertTriangle } from "lucide-react";

const CRIMSON = "var(--proc-head-primary, #7a1620)";
const PRIMARY_FOREGROUND = "var(--proc-head-foreground, #ffffff)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(17,17,17,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1050,
        fontFamily,
    },
    modal: {
        width: "480px",
        maxWidth: "90vw",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        boxShadow: "0 12px 32px rgba(17,17,17,0.18)",
        overflow: "hidden",
    },
    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 24px",
        borderBottom: `1px solid ${BORDER}`,
    },
    title: {
        fontSize: "20px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },
    closeBtn: {
        border: "none",
        background: "none",
        cursor: "pointer",
        color: MUTED,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "4px",
    },
    body: {
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
    },
    warningBox: {
        backgroundColor: "#fef3cd",
        border: "1px solid #f5dd96",
        borderRadius: "12px",
        padding: "16px",
    },
    warningTitleRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    warningTitle: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: "#7a5c0a",
        margin: 0,
    },
    warningDesc: {
        fontSize: "13.5px",
        color: "#7a5c0a",
        margin: "10px 0 0",
    },
    warningList: {
        margin: "8px 0 0",
        paddingLeft: "18px",
        fontSize: "13.5px",
        color: "#7a5c0a",
        lineHeight: 1.8,
    },
    confirmText: {
        fontSize: "14px",
        color: INK,
        margin: 0,
    },
    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "12px",
        padding: "20px 24px",
        borderTop: `1px solid ${BORDER}`,
    },
    cancelBtn: {
        border: `1px solid ${BORDER}`,
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
    },
    closeRfqBtn: {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: PRIMARY_FOREGROUND,
        cursor: "pointer",
        fontFamily,
    },
};

const CloseRFQModal = ({
    show,
    onClose,
    onConfirm,
    loading,
    rfqNumber,
    tenantTheme = false,
}) => {

    if (!show) return null;

    return (

        <div style={{ ...styles.overlay, ...(tenantTheme ? { "--proc-head-primary": "var(--brand-primary)", "--proc-head-foreground": "var(--brand-primary-foreground)" } : {}) }}>

            <div style={styles.modal}>

                <div style={styles.header}>

                    <h5 style={styles.title}>
                        Close Request for Quotation
                    </h5>

                    <button
                        type="button"
                        style={styles.closeBtn}
                        onClick={onClose}
                        disabled={loading}
                    >
                        <X size={20} />
                    </button>

                </div>

                <div style={styles.body}>

                    <div style={styles.warningBox}>

                        <div style={styles.warningTitleRow}>

                            <AlertTriangle
                                size={17}
                                color="#7a5c0a"
                            />

                            <p style={styles.warningTitle}>
                                RFQ {rfqNumber}
                            </p>

                        </div>

                        <p style={styles.warningDesc}>
                            Once closed:
                        </p>

                        <ul style={styles.warningList}>

                            <li>No additional quotations can be submitted.</li>

                            <li>The RFQ becomes read-only for suppliers.</li>

                            <li>The BAC may begin evaluating submitted quotations.</li>

                        </ul>

                    </div>

                    <p style={styles.confirmText}>
                        Are you sure you want to continue?
                    </p>

                </div>

                <div style={styles.footer}>

                    <button
                        style={styles.cancelBtn}
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        style={{
                            ...styles.closeRfqBtn,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? "default" : "pointer",
                        }}
                        disabled={loading}
                        onClick={onConfirm}
                    >
                        {
                            loading
                                ? "Closing..."
                                : "Close RFQ"
                        }
                    </button>

                </div>

            </div>

        </div>

    );

};

export default CloseRFQModal;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, AlertTriangle } from "lucide-react";

import { rejectPurchaseRequest } from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";

const CRIMSON = "#7a1620";
const BRAND_PRIMARY = "var(--brand-primary)";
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
        color: BRAND_PRIMARY,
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
    label: {
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        marginBottom: "8px",
        display: "block",
    },
    textarea: {
        width: "100%",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        padding: "10px 12px",
        fontSize: "13.5px",
        fontFamily,
        color: INK,
        resize: "vertical",
        outline: "none",
        boxSizing: "border-box",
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
    rejectBtn: {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
    },
};

const RejectPRModal = ({
    show,
    onHide,
    purchaseRequestId,
}) => {
    const { showAlert } = useAlert();
    const navigate = useNavigate();

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleReject = async () => {
        if (!remarks.trim()) {
            alert("Remarks are required.");
            return;
        }

        try {
            setLoading(true);

            await rejectPurchaseRequest(purchaseRequestId, {
                remarks,
            });

            onHide();

            navigate("/head/pr");
        } catch (error) {
            console.error("Error rejecting Purchase Request:", error);
            showAlert({ type: "error", message: "Failed to reject Purchase Request." });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setRemarks("");
        onHide();
    };

    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                <div style={styles.header}>

                    <h5 style={styles.title}>
                        Reject Purchase Request
                    </h5>

                    <button
                        type="button"
                        style={styles.closeBtn}
                        onClick={handleClose}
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
                                Remarks Required
                            </p>

                        </div>

                        <p style={styles.warningDesc}>
                            Please provide a reason for rejecting this Purchase Request.
                        </p>

                    </div>

                    <div>

                        <label style={styles.label}>
                            Remarks
                        </label>

                        <textarea
                            style={styles.textarea}
                            rows={4}
                            placeholder="Enter rejection remarks..."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                        />

                    </div>

                </div>

                <div style={styles.footer}>

                    <button
                        style={styles.cancelBtn}
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        style={{
                            ...styles.rejectBtn,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? "default" : "pointer",
                        }}
                        disabled={loading}
                        onClick={handleReject}
                    >
                        {
                            loading
                                ? "Rejecting..."
                                : "Reject Purchase Request"
                        }
                    </button>

                </div>

            </div>

        </div>

    );
};

export default RejectPRModal;

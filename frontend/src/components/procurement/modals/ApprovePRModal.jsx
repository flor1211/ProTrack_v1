import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, CheckCircle2, Loader2 } from "lucide-react";

import { approvePurchaseRequest } from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";

const CRIMSON = "var(--brand-primary)";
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
    infoBox: {
        backgroundColor: "#eef7f0",
        border: "1px solid #bfe3c6",
        borderRadius: "12px",
        padding: "16px",
    },
    infoTitleRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    infoTitle: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: "#1e7a34",
        margin: 0,
    },
    infoDesc: {
        fontSize: "13.5px",
        color: "#1e7a34",
        margin: "10px 0 0",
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
    approveBtn: {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
    },
};

const ApprovePRModal = ({
    show,
    onHide,
    purchaseRequestId,
}) => {
    const { showAlert } = useAlert();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const spinnerAnimation = (
        <style>{`
            @keyframes approve-pr-spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `}</style>
    );

    const handleApprove = async () => {
        try {
            setLoading(true);

            await approvePurchaseRequest(purchaseRequestId);

            onHide();

            navigate("/head/pr");
        } catch (error) {
            console.error("Error approving Purchase Request:", error);

            showAlert({
                type: "error",
                message:
                    error.response?.data?.message ??
                    error.response?.data?.error ??
                    "Failed to approve Purchase Request.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (

        <div style={styles.overlay}>
            {spinnerAnimation}

            <div style={styles.modal}>

                <div style={styles.header}>

                    <h5 style={styles.title}>
                        Approve Purchase Request
                    </h5>

                    <button
                        type="button"
                        style={styles.closeBtn}
                        onClick={onHide}
                        disabled={loading}
                    >
                        <X size={20} />
                    </button>

                </div>

                <div style={styles.body}>

                    <div style={styles.infoBox}>

                        <div style={styles.infoTitleRow}>

                            <CheckCircle2
                                size={17}
                                color="#1e7a34"
                            />

                            <p style={styles.infoTitle}>
                                Ready for Procurement Processing
                            </p>

                        </div>

                        <p style={styles.infoDesc}>
                            Once approved, this Purchase Request will be marked as approved
                            and a Procurement Activity will be created. Procurement Staff
                            will then recommend the appropriate procurement method.
                        </p>

                    </div>

                    <div>
                        <p style={styles.confirmText}>
                            Are you sure you want to approve this Purchase Request?
                        </p>

                        <p
                            style={{
                                margin: "8px 0 0",
                                fontSize: "12.5px",
                                color: MUTED,
                                lineHeight: 1.5,
                            }}
                        >
                            This approval completes the PR approval stage and
                            starts the procurement activity stage.
                        </p>
                    </div>

                </div>

                <div style={styles.footer}>

                    <button
                        style={styles.cancelBtn}
                        onClick={onHide}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        style={{
                            ...styles.approveBtn,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? "default" : "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                        disabled={loading}
                        onClick={handleApprove}
                    >
                        {loading ? (
                            <>
                                <Loader2
                                    size={14}
                                    style={{
                                        marginRight: "7px",
                                        verticalAlign: "middle",
                                        animation: "approve-pr-spin 0.9s linear infinite",
                                    }}
                                />
                                Approving...
                            </>
                        ) : (
                            "Approve Purchase Request"
                        )}
                    </button>

                </div>

            </div>

        </div>

    );
};

export default ApprovePRModal;

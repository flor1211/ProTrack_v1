import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import {
    closeFiscalYear
} from "../../../services/planningService";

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
    closeYearBtn: {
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

export default function CloseFiscalYearModal({
    show,
    fiscalYear,
    onClose,
    onSuccess
}) {
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleCloseFiscalYear = async () => {

        setLoading(true);

        try {

            await closeFiscalYear(
                fiscalYear.id
            );

            onSuccess();

        } catch (err) {

            console.error(err);

            showAlert({
                type: "error",
                message: err.response?.data?.message ?? "Unable to close Fiscal Year.",
            });

        } finally {

            setLoading(false);

        }

    };

    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                <div style={styles.header}>

                    <h5 style={styles.title}>
                        Close Fiscal Year
                    </h5>

                    <button
                        type="button"
                        style={styles.closeBtn}
                        onClick={onClose}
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
                                Fiscal Year {fiscalYear.year}
                            </p>

                        </div>

                        <p style={styles.warningDesc}>
                            Closing this Fiscal Year will:
                        </p>

                        <ul style={styles.warningList}>

                            <li>No new PPMP can be created.</li>

                            <li>No new APP can be created.</li>

                            <li>No new Purchase Requests can be created.</li>

                            <li>Existing records will remain available.</li>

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
                    >
                        Cancel
                    </button>

                    <button
                        style={{
                            ...styles.closeYearBtn,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? "default" : "pointer",
                        }}
                        disabled={loading}
                        onClick={handleCloseFiscalYear}
                    >
                        {
                            loading
                                ? "Closing..."
                                : "Close Fiscal Year"
                        }
                    </button>

                </div>

            </div>

        </div>

    );

}

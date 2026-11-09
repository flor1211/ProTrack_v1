import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import { closeDepartmentBudget } from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
    },
    modal: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "440px",
        margin: "0 16px",
        padding: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
    },
    title: {
        margin: 0,
        fontSize: "17px",
        fontWeight: 700,
        color: CRIMSON,
    },
    closeBtn: {
        background: "none",
        border: "none",
        cursor: "pointer",
        color: MUTED,
        padding: "4px",
        borderRadius: "6px",
        display: "flex",
    },
    divider: {
        height: "0.5px",
        backgroundColor: BORDER,
        margin: "0 0 14px",
    },
    bodyText: {
        fontSize: "14px",
        color: "#374151",
        lineHeight: 1.5,
        margin: "0 0 16px",
    },
    warningBox: {
        display: "flex",
        gap: "10px",
        alignItems: "flex-start",
        backgroundColor: "#fef3cd",
        border: "1px solid #f4dc8c",
        borderRadius: "8px",
        padding: "10px 12px",
        fontSize: "12.5px",
        color: "#7a5c0a",
        lineHeight: 1.5,
    },
    actions: {
        display: "flex",
        gap: "10px",
        justifyContent: "flex-end",
        alignItems: "center",
        marginTop: "18px",
    },
    cancelBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
    createBtn: {
        minWidth: "130px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
};

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
        ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: style.border };

    return (
        <button
            type={type}
            style={{ ...style, ...hoverStyle }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

const CloseDepartmentBudgetModal = ({
    show,
    handleClose,
    budget,
    refreshData,
}) => {
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(false);

    const handleCloseBudget = async () => {
        try {
            setLoading(true);
            await closeDepartmentBudget(
                budget.id
            );
            refreshData();
            handleClose();
        } catch (error) {
            console.error(error);
            showAlert({
                type: "error",
                message: error?.response?.data?.message || "Unable to close department budget.",
            });
        } finally {
            setLoading(false);
        }

    };

    if (!show) return null;

    return (

        <div
            style={styles.overlay}
            onClick={(e) => e.target === e.currentTarget && handleClose()}
        >

            <div style={styles.modal}>

                <div style={styles.header}>

                    <h2 style={styles.title}>
                        Close Department Budget
                    </h2>

                    <button
                        type="button"
                        style={styles.closeBtn}
                        onClick={handleClose}
                    >
                        <X size={18} />
                    </button>

                </div>

                <div style={styles.divider} />

                <p style={styles.bodyText}>
                    Are you sure you want to close this department budget?
                </p>

                <div style={styles.warningBox}>
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "1px" }} />
                    <span>
                        Once closed, this allocation can no longer be modified
                        or used for new PPMP planning.
                    </span>
                </div>

                <div style={styles.actions}>

                    <HoverButton
                        type="button"
                        style={styles.cancelBtn}
                        variant="outline"
                        onClick={handleClose}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        type="button"
                        style={{
                            ...styles.createBtn,
                            backgroundColor: loading ? "var(--brand-primary-soft)" : CRIMSON,
                            color: loading ? "var(--text-muted)" : "var(--brand-primary-foreground)",
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                        variant="solid"
                        disabled={loading}
                        onClick={handleCloseBudget}
                    >
                        {
                            loading
                                ? "Closing..."
                                : "Close Budget"
                        }
                    </HoverButton>

                </div>

            </div>

        </div>

    );

};

export default CloseDepartmentBudgetModal;

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import { updateDepartmentBudget } from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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
    field: {
        marginBottom: "16px",
    },
    label: {
        display: "block",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        marginBottom: "6px",
        textTransform: "uppercase",
    },
    input: {
        width: "100%",
        height: "38px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "0 10px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
    },
    amountWrap: {
        position: "relative",
    },
    amountPrefix: {
        position: "absolute",
        left: "10px",
        top: "50%",
        transform: "translateY(-50%)",
        fontSize: "14px",
        color: MUTED,
        pointerEvents: "none",
    },
    amountInput: {
        paddingLeft: "26px",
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

const EditBudgetModal = ({
    show,
    handleClose,
    budget,
    refreshData,
}) => {
    const { showAlert } = useAlert();

    const [allocatedBudget, setAllocatedBudget] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (budget) {
            setAllocatedBudget(budget.allocated_budget);
        }

    }, [budget]);

    const handleSubmit = async (e) => {

        e.preventDefault();
        try {
            setLoading(true);
            await updateDepartmentBudget(
                budget.id,
                {
                    allocated_budget: allocatedBudget,
                }
            );
            refreshData();
            handleClose();
        } catch (error) {
            console.error(error);
            showAlert({
                type: "error",
                message: error?.response?.data?.message || "Unable to update department budget.",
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

                <form onSubmit={handleSubmit}>

                    <div style={styles.header}>

                        <h2 style={styles.title}>
                            Edit Department Budget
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

                    {/* Department */}
                    <div style={styles.field}>
                        <label style={styles.label}>
                            Department
                        </label>

                        <input
                            type="text"
                            style={{
                                ...styles.input,
                                backgroundColor: "#f7f7f7",
                                color: MUTED,
                            }}
                            value={budget?.department_name || ""}
                            readOnly
                        />
                    </div>

                    {/* Fiscal Year */}
                    <div style={styles.field}>
                        <label style={styles.label}>
                            Fiscal Year
                        </label>

                        <input
                            type="text"
                            style={{
                                ...styles.input,
                                backgroundColor: "#f7f7f7",
                                color: MUTED,
                            }}
                            value={budget?.fiscal_year?.year || ""}
                            readOnly
                        />
                    </div>

                    {/* Source of Funds */}
                    <div style={styles.field}>
                        <label style={styles.label}>
                            Source of Funds
                        </label>

                        <input
                            type="text"
                            style={{
                                ...styles.input,
                                backgroundColor: "#f7f7f7",
                                color: MUTED,
                            }}
                            value={budget?.source_of_funds || ""}
                            readOnly
                        />
                    </div>

                    {/* Allocated Budget */}
                    <div style={styles.field}>
                        <label style={styles.label}>
                            Allocated Budget
                        </label>

                        <div style={styles.amountWrap}>

                            <span style={styles.amountPrefix}>
                                ₱
                            </span>

                            <input
                                type="number"
                                style={{ ...styles.input, ...styles.amountInput }}
                                value={allocatedBudget}
                                onChange={(e) =>
                                    setAllocatedBudget(e.target.value)
                                }
                                required
                            />

                        </div>

                    </div>

                    <p
                        style={{
                            fontSize: "12px",
                            color: MUTED,
                            margin: "4px 0 0",
                            lineHeight: 1.5,
                        }}
                    >
                        PPMP Planned and Remaining Budget are calculated automatically
                        based on the department's PPMP allocations.
                    </p>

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
                            type="submit"
                            style={{
                                ...styles.createBtn,
                                backgroundColor: loading ? "var(--brand-primary-soft)" : CRIMSON,
                                color: loading ? "var(--text-muted)" : "var(--brand-primary-foreground)",
                                cursor: loading ? "not-allowed" : "pointer",
                            }}
                            variant="solid"
                            disabled={loading}
                        >
                            {
                                loading
                                    ? "Updating..."
                                    : "Save Changes"
                            }
                        </HoverButton>

                    </div>

                </form>

            </div>

        </div>

    );

};

export default EditBudgetModal;

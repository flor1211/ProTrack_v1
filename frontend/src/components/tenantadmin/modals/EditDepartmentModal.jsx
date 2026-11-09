import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import {
    updateDepartment
} from "../../../services/planningService";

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
        marginBottom: "14px",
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
    textarea: {
        width: "100%",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "10px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
        resize: "vertical",
    },
    infoBox: {
        backgroundColor: "#e6f1fb",
        border: "1px solid #b5d4f4",
        borderRadius: "8px",
        padding: "10px 12px",
        fontSize: "12.5px",
        color: "#0c447c",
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

export default function EditDepartmentModal({
    show,
    department,
    onClose,
    onSuccess
}) {
    const { showAlert } = useAlert();

    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (show && department) {
            setName(department.name);
            setCode(department.code);
            setDescription(department.description || "");
        }

    }, [show, department]);

    if (!show) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {

            const response = await updateDepartment(
                department.id,
                {
                    name,
                    code,
                    description
                }
            );
            onSuccess(response.data.data);
        } catch (err) {
            console.error(err);
            showAlert({
                type: "error",
                message: err.response?.data?.message ?? "Unable to update department.",
            });
        } finally {
            setLoading(false);
        }

    };

    return (

        <div
            style={styles.overlay}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >

            <div style={styles.modal}>

                <form onSubmit={handleSubmit}>

                    <div style={styles.header}>

                        <h2 style={styles.title}>
                            Edit Department
                        </h2>

                        <button
                            type="button"
                            style={styles.closeBtn}
                            onClick={onClose}
                        >
                            <X size={18} />
                        </button>

                    </div>

                    <div style={styles.divider} />

                    <div style={styles.field}>

                        <label style={styles.label}>
                            Department Name
                        </label>

                        <input
                            type="text"
                            style={styles.input}
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            required
                        />

                    </div>

                    <div style={styles.field}>

                        <label style={styles.label}>
                            Department Code
                        </label>

                        <input
                            type="text"
                            style={styles.input}
                            value={code}
                            maxLength={20}
                            onChange={(e) =>
                                setCode(e.target.value.toUpperCase())
                            }
                            required
                        />

                    </div>

                    <div style={{ ...styles.field, marginBottom: "16px" }}>

                        <label style={styles.label}>
                            Description
                        </label>

                        <textarea
                            style={styles.textarea}
                            rows={4}
                            value={description}
                            onChange={(e) =>
                                setDescription(e.target.value)
                            }
                        />

                    </div>

                    <div style={styles.infoBox}>
                        Updating this department will not affect
                        existing procurement records.
                    </div>

                    <div style={styles.actions}>

                        <HoverButton
                            type="button"
                            style={styles.cancelBtn}
                            variant="outline"
                            onClick={onClose}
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
                                    ? "Saving..."
                                    : "Save Changes"
                            }
                        </HoverButton>

                    </div>

                </form>

            </div>

        </div>

    );

}

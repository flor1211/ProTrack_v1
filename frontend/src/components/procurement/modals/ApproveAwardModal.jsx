import { useState, useEffect } from "react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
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
        maxWidth: "560px",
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
    grid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
        marginBottom: "18px",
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
    value: {
        fontSize: "14px",
        color: INK,
        fontWeight: 600,
    },
    valueSuccess: {
        fontSize: "16px",
        color: "#1E8E4C",
        fontWeight: 700,
    },
    textarea: {
        width: "100%",
        minHeight: "100px",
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
        marginTop: "14px",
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
    approveBtn: {
        minWidth: "160px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: "#1E8E4C",
        fontSize: "14px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
};

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);

    const hoverStyle =
        variant === "solid"
            ? { backgroundColor: hover ? "#166b39" : style.backgroundColor }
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

const ApproveAwardModal = ({ show, quotation, onClose, onSubmit, loading }) => {
    const [remarks, setRemarks] = useState("");

    useEffect(() => {
        if (show) {
            setRemarks("");
        }
    }, [show]);

    const handleSubmit = () => {
        onSubmit({
            approval_remarks: remarks,
        });
    };

    if (!show) {
        return null;
    }

    if (!quotation) {
        return null;
    }

    return (
        <div
            style={styles.overlay}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h2 style={styles.title}>Approve Award Recommendation</h2>

                    <button type="button" style={styles.closeBtn} onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div style={styles.divider} />

                <div style={styles.grid}>
                    <div>
                        <label style={styles.label}>Supplier</label>
                        <div style={styles.value}>{quotation.company_name}</div>
                    </div>

                    <div>
                        <label style={styles.label}>Award Amount</label>
                        <div style={styles.valueSuccess}>
                            {new Intl.NumberFormat("en-PH", {
                                style: "currency",
                                currency: "PHP",
                            }).format(quotation.total_amount)}
                        </div>
                    </div>

                    <div>
                        <label style={styles.label}>Contact Person</label>
                        <div style={styles.value}>{quotation.contact_person}</div>
                    </div>

                    <div>
                        <label style={styles.label}>Email Address</label>
                        <div style={styles.value}>{quotation.email}</div>
                    </div>
                </div>

                <div style={styles.divider} />

                <div style={styles.field}>
                    <label style={styles.label}>Approval Remarks</label>

                    <textarea
                        style={styles.textarea}
                        rows={4}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Enter approval remarks..."
                    />
                </div>

                <div style={styles.infoBox}>
                    Please review the BAC recommendation before awarding this procurement.
                </div>

                <div style={styles.actions}>
                    <HoverButton
                        style={styles.cancelBtn}
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        style={{
                            ...styles.approveBtn,
                            backgroundColor: loading ? "#8fc4a5" : "#1E8E4C",
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Approving..." : "Approve & Award"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );
};

export default ApproveAwardModal;
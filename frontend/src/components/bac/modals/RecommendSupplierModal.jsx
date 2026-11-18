import { useState } from "react";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack - matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    modalHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${BORDER}`,
        padding: "14px 18px",
    },
    modalTitle: {
        margin: 0,
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
        fontSize: "17px",
    },
    label: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: MUTED,
        textTransform: "uppercase",
        marginBottom: "6px",
        fontFamily,
        display: "block",
    },
    input: {
        width: "100%",
        boxSizing: "border-box",
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 14px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#F7F7F5",
        fontFamily,
    },
    textarea: {
        width: "100%",
        boxSizing: "border-box",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "10px 14px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        resize: "vertical",
    },
    primaryBtn: {
        backgroundColor: CRIMSON,
        color: "var(--brand-primary-foreground)",
        border: "none",
        borderRadius: "8px",
        padding: "9px 18px",
        fontWeight: 600,
        fontSize: "13.5px",
        cursor: "pointer",
        fontFamily,
    },
    secondaryBtn: {
        backgroundColor: "#FFFFFF",
        color: "#3A3A3A",
        border: "1px solid #D1D5DB",
        borderRadius: "8px",
        padding: "9px 18px",
        fontWeight: 600,
        fontSize: "13.5px",
        cursor: "pointer",
        fontFamily,
    },
};

/* ---------- Icons ---------- */
const IconClose = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 6L18 18M18 6L6 18" stroke="var(--brand-primary)" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
);

const RecommendSupplierModal = ({
    show,
    onClose,
    quotation,
    onSubmit,
}) => {

    const [remarks, setRemarks] = useState("");

    if (!show || !quotation) return null;

    const handleSubmit = () => {

        onSubmit({

            quotation_id: quotation.quotation_id,

            recommendation_remarks: remarks,

        });

    };

    return (

        <div
            className="modal fade show d-block"
            style={{
                backgroundColor:
                    "rgba(0,0,0,.5)"
            }}
        >

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content" style={{ fontFamily }}>

                    <div className="modal-header" style={styles.modalHeader}>

                        <h5 style={styles.modalTitle}>

                            Recommend Supplier

                        </h5>

                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                background: "none",
                                border: "none",
                                padding: "6px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                            }}
                        >
                            <IconClose />
                        </button>

                    </div>

                    <div className="modal-body" style={{ padding: "20px" }}>

                        <div className="mb-3">

                            <label style={styles.label}>

                                Supplier

                            </label>

                            <input
                                style={styles.input}
                                value={
                                    quotation.company_name
                                }
                                readOnly
                            />

                        </div>

                        <div className="mb-3">

                            <label style={styles.label}>

                                Total Amount

                            </label>

                            <input
                                style={styles.input}
                                value={quotation.total_amount}
                                readOnly
                            />

                        </div>

                        <div className="mb-1">

                            <label style={styles.label}>

                                Recommendation Remarks

                            </label>

                            <textarea
                                rows={4}
                                style={styles.textarea}
                                value={remarks}
                                onChange={(e) =>
                                    setRemarks(
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>

                    <div className="modal-footer" style={{ borderTop: `1px solid ${BORDER}` }}>

                        <button
                            style={styles.secondaryBtn}
                            onClick={onClose}
                        >

                            Cancel

                        </button>

                        <button
                            style={styles.primaryBtn}
                            onClick={handleSubmit}
                        >

                            Recommend Supplier

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default RecommendSupplierModal;

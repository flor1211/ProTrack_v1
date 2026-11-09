import { useLayoutEffect, useRef, useState } from "react";

/* ---------- Design tokens (shared with PPMPDetails / PurchaseRequestDetails) ---------- */
const CRIMSON = "var(--pr-brand-primary, #8B0000)";
const SEMANTIC_RED = "#8B0000";
const TEXT = "#000000";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const GREEN = "#1E7E34";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Typography scale ----------
   Card title      1rem / 700 / crimson
   Hint text       0.88rem / muted
   Field label     0.875rem / 700 / uppercase / muted
   Small label     11px / 700 / uppercase / muted   (budget boxes)
   Input value     1rem
   Budget value    20px / 700
------------------------------------------------ */

const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    border: `1px solid ${BORDER}`,
    overflow: "hidden",
};

const cardHeaderStyle = {
    padding: "16px 20px",
    borderBottom: `1px solid ${BORDER}`,
    backgroundColor: "#FFFFFF",
};

const cardTitleStyle = {
    margin: 0,
    fontWeight: 700,
    color: CRIMSON,
    fontSize: "1rem",
    fontFamily,
};

const fieldLabelStyle = {
    display: "block",
    marginBottom: "10px",
    fontSize: "0.875rem",
    fontWeight: 700,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    color: MUTED,
    fontFamily,
};

const inputStyle = {
    width: "100%",
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    padding: "12px 16px",
    fontSize: "1rem",
    color: TEXT,
    fontWeight: 600,
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
    fontFamily,
};

const textareaStyle = {
    width: "100%",
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    padding: "14px 16px",
    fontSize: "1rem",
    color: TEXT,
    fontWeight: 400,
    lineHeight: 1.6,
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
    resize: "vertical",
    minHeight: "230px",
    fontFamily,
};

const hintStyle = {
    fontSize: "0.88rem",
    color: MUTED,
    marginTop: "6px",
    fontFamily,
};

const budgetLabelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.03em",
    textTransform: "uppercase",
    color: MUTED,
    marginBottom: "4px",
    fontFamily,
};

const budgetValueStyle = {
    fontWeight: 700,
    margin: 0,
    fontSize: "20px",
    lineHeight: 1.2,
    color: TEXT,
    fontFamily,
};

// Equal-height, centered boxes that split the card evenly.
const budgetBoxStyle = {
    border: `1px solid ${BORDER}`,
    borderRadius: "10px",
    padding: "10px 14px",
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
};

const InformationStep = ({
    formData,
    setFormData,
    approvedApp = [],
    budgetSummary = {
        allocated: 0,
        committed: 0,
        remaining: 0,
    },
}) => {

    // Measures the real rendered height of the Request Information card so
    // the Budget Summary card can be locked to match it exactly, without
    // ever resizing Request Information itself. (Same technique used in
    // PurchaseRequestDetails.)
    const requestInfoCardRef = useRef(null);

    const [requestInfoHeight, setRequestInfoHeight] = useState(null);

    useLayoutEffect(() => {

        const measure = () => {

            if (requestInfoCardRef.current) {

                setRequestInfoHeight(
                    requestInfoCardRef.current.offsetHeight
                );

            }

        };

        measure();

        window.addEventListener("resize", measure);

        return () => window.removeEventListener("resize", measure);

    }, [formData, approvedApp]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        });
    };

    const remainingColor =
        Number(budgetSummary.remaining) >= 0 ? GREEN : SEMANTIC_RED;

    return (

        <div
            style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                alignItems: "flex-start",
                color: TEXT,
                fontFamily,
            }}
        >

            {/* ===================================== */}
            {/* Request Information */}
            {/* ===================================== */}

            <div style={{ flex: "1 1 620px", minWidth: "320px" }}>

                <div ref={requestInfoCardRef} style={cardStyle}>

                    <div
                        style={{
                            ...cardHeaderStyle,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >

                        <h5 style={cardTitleStyle}>
                            Request Information
                        </h5>

                        <span
                            style={{
                                fontSize: "0.88rem",
                                color: SEMANTIC_RED,
                                fontWeight: 600,
                                fontFamily,
                            }}
                        >
                            * Required Fields
                        </span>

                    </div>

                    <div style={{ padding: "24px" }}>

                        <div style={{ marginBottom: "22px" }}>

                            <label style={fieldLabelStyle}>
                                Approved APP
                                <span style={{ color: SEMANTIC_RED, marginLeft: "4px" }}>*</span>

                            </label>

                            <input
                                style={inputStyle}
                                value={
                                    approvedApp?.fiscal_year
                                        ? `FY ${approvedApp.fiscal_year}`
                                        : "Loading..."
                                }
                                readOnly
                            />

                            <div style={hintStyle}>
                                Only approved APPs are available for selection.

                            </div>

                        </div>

                        <div>

                            <label style={fieldLabelStyle}>
                                Purpose
                                <span style={{ color: SEMANTIC_RED, marginLeft: "4px" }}>*</span>
                            </label>

                            <textarea
                                style={textareaStyle}
                                rows="6"
                                name="purpose"
                                placeholder="Enter the purpose of this Purchase Request..."
                                value={formData.purpose}
                                onChange={handleChange}
                            />

                        </div>

                    </div>

                </div>

            </div>

            {/* ===================================== */}
            {/* Budget Summary */}
            {/* ===================================== */}

            <div style={{ flex: "1 1 280px", minWidth: "260px" }}>

                <div style={cardStyle}>

                    <div style={cardHeaderStyle}>

                        <h5 style={cardTitleStyle}>
                            Budget Summary
                        </h5>

                    </div>

                    <div
                        style={{
                            padding: "14px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                        }}
                    >

                        <div style={budgetBoxStyle}>

                            <span style={budgetLabelStyle}>
                                Allocated Budget
                            </span>

                            <h4 style={budgetValueStyle}>
                                {formatCurrency(budgetSummary.allocated)}
                            </h4>

                        </div>

                        <div style={budgetBoxStyle}>

                            <span style={budgetLabelStyle}>
                                Committed Budget
                            </span>

                            <h4 style={budgetValueStyle}>
                                {formatCurrency(budgetSummary.committed)}
                            </h4>

                        </div>

                        <div style={budgetBoxStyle}>

                            <span style={budgetLabelStyle}>
                                Remaining Budget
                            </span>

                            <h4
                                style={{
                                    ...budgetValueStyle,
                                    color: remainingColor,
                                }}
                            >
                                {formatCurrency(budgetSummary.remaining)}
                            </h4>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default InformationStep;

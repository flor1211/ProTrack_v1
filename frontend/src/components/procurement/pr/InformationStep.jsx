import { useLayoutEffect, useRef, useState } from "react";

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

    // shared style tokens (matches Purchase Request Details page)
    const maroon = "#7A1620";

    const cardStyle = {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        overflow: "hidden",
    };

    const cardHeaderStyle = {
        padding: "16px 20px",
        borderBottom: "1px solid #F0F0F0",
    };

    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: maroon,
        fontSize: "16px",
    };

    const fieldLabelStyle = {
        fontSize: "14px",
        color: "#2B2B2B",
        fontWeight: 600,
        display: "block",
        marginBottom: "10px",
    };

    const inputStyle = {
        width: "100%",
        border: "1px solid #E3E3E3",
        borderRadius: "8px",
        padding: "12px 16px",
        fontSize: "15px",
        color: "#2B2B2B",
        fontWeight: 600,
        backgroundColor: "#FAFAFA",
        outline: "none",
        boxSizing: "border-box",
    };

    const textareaStyle = {
        width: "100%",
        border: "1px solid #E3E3E3",
        borderRadius: "8px",
        padding: "14px 16px",
        fontSize: "15px",
        color: "#3A3A3A",
        fontWeight: 400,
        backgroundColor: "#FFFFFF",
        outline: "none",
        boxSizing: "border-box",
        resize: "vertical",
        minHeight: "230px",
        fontFamily: "inherit",
    };

    const budgetLabelStyle = {
        fontSize: "13px",
        color: "#7A7A7A",
        fontWeight: 500,
        display: "block",
        marginBottom: "5px",
    };

    // Matches PurchaseRequestDetails' APP Budget Summary box style exactly:
    // equal-height, centered content, flex:1 so they split the card evenly.
    const budgetBoxStyle = {
        border: "1px solid #F0F0F0",
        borderRadius: "10px",
        padding: "8px 12px",
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
    };

    const remainingColor =
        Number(budgetSummary.remaining) >= 0 ? "#1E8E4C" : "#7A1620";

    return (

        <div
            style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                alignItems: "flex-start",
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
                                fontSize: "12px",
                                color: "#C0392B",
                                fontWeight: 600,
                            }}
                        >
                            * Required Fields
                        </span>

                    </div>

                    <div style={{ padding: "24px" }}>

                        <div style={{ marginBottom: "22px" }}>

                            <label style={fieldLabelStyle}>
                                Fiscal Year
                                <span style={{ color: "#C0392B", marginLeft: "4px" }}>*</span>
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

                            <div
                                style={{
                                    fontSize: "12px",
                                    color: "#9A9A9A",
                                    marginTop: "6px",
                                }}
                            >
                                Only active Fiscal Year are available for selection.
                            </div>

                        </div>

                        <div>

                            <label style={fieldLabelStyle}>
                                Purpose
                                <span style={{ color: "#C0392B", marginLeft: "4px" }}>*</span>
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

                            <span style={{ ...budgetLabelStyle, fontSize: "12px", marginBottom: "3px" }}>
                                Allocated Budget
                            </span>

                            <h4
                                style={{
                                    fontWeight: 700,
                                    margin: 0,
                                    fontSize: "16px",   /* was 14px */
                                    color: "#2B2B2B",
                                }}
                            >
                                {formatCurrency(budgetSummary.allocated)}
                            </h4>

                        </div>

                        <div style={budgetBoxStyle}>

                            <span style={{ ...budgetLabelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                Committed Budget
                            </span>

                            <h4
                                style={{
                                    fontWeight: 700,
                                    margin: 0,
                                    fontSize: "14px",
                                    color: "#2B2B2B",
                                }}
                            >
                                {formatCurrency(budgetSummary.committed)}
                            </h4>

                        </div>

                        <div style={budgetBoxStyle}>

                            <span style={{ ...budgetLabelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                Remaining Budget
                            </span>

                            <h4
                                style={{
                                    fontWeight: 700,
                                    margin: 0,
                                    fontSize: "14px",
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
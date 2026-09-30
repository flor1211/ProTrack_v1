import { useLayoutEffect, useRef, useState } from "react";

const ReviewStep = ({
    formData,
    approvedApp,
    selectedItems = [],
    selectedPpmp = null,
    confirmed,
    setConfirmed,
}) => {

    // Measures the real rendered height of the PR Summary card so the
    // Budget Summary card can be locked to match it exactly, without
    // ever resizing PR Summary itself. (Same technique used in
    // PurchaseRequestDetails.)
    const prSummaryCardRef = useRef(null);

    const [prSummaryHeight, setPrSummaryHeight] = useState(null);

    useLayoutEffect(() => {

        const measure = () => {

            if (prSummaryCardRef.current) {

                setPrSummaryHeight(
                    prSummaryCardRef.current.offsetHeight
                );

            }

        };

        measure();

        window.addEventListener("resize", measure);

        return () => window.removeEventListener("resize", measure);

    }, [formData, approvedApp, selectedItems]);

    const formatCurrency = (amount) =>
        Number(amount || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });

    const grandTotal = selectedItems.reduce(
        (sum, item) => sum + item.quantity * item.unit_cost,
        0
    );

    const allocatedBudget = Number(approvedApp?.total_budget || 0);

    const purchaseRequestTotal = grandTotal;

    const remainingBudget = allocatedBudget - purchaseRequestTotal;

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

    const labelStyle = {
        fontSize: "13px",
        color: "#7A7A7A",
        fontWeight: 500,
        display: "block",
        marginBottom: "5px",
    };

    const valueStyle = {
        fontSize: "15px",
        fontWeight: 600,
        color: "#2B2B2B",
    };

    const thStyle = {
        padding: "14px 18px",
        textAlign: "left",
        color: "#FFFFFF",
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
    };

    const tdStyle = {
        padding: "14px 18px",
        fontSize: "14px",
        color: "#3A3A3A",
        verticalAlign: "middle",
        borderBottom: "1px solid #F5F5F5",
    };

    const budgetBoxStyle = {
        border: "1px solid #F0F0F0",
        borderRadius: "10px",
        padding: "10px 12px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
    };

    return (
        <div>

            <div
                style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                }}
            >

                {/* ===================================== */}
                {/* Purchase Request Summary */}
                {/* ===================================== */}

                <div style={{ flex: "1 1 calc(50% - 10px)", minWidth: "320px" }}>

                    <div ref={prSummaryCardRef} style={cardStyle}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>Purchase Request Summary</h5>
                        </div>

                        <div style={{ padding: "16px 18px" }}>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >

                                <div>
                                    <span style={labelStyle}>Approved APP</span>
                                    <div style={valueStyle}>
                                        FY {approvedApp?.fiscal_year}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Total Items</span>
                                    <div style={valueStyle}>
                                        {selectedItems.length}
                                    </div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>
                                        PPMP / Procurement Project
                                    </span>
                                    <div style={valueStyle}>
                                        {selectedPpmp?.ppmp_number ||
                                            selectedItems[0]?.ppmp_number ||
                                            "-"}
                                    </div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>Purpose</span>
                                    <div
                                        style={{
                                            fontSize: "14px",
                                            color: "#3A3A3A",
                                            lineHeight: 1.6,
                                            minHeight: "48px",
                                        }}
                                    >
                                        {formData.purpose || "-"}
                                    </div>
                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* ===================================== */}
                {/* Budget Summary */}
                {/* ===================================== */}

                <div style={{ flex: "1 1 calc(50% - 10px)", minWidth: "260px" }}>

                    <div
                        style={{
                            ...cardStyle,
                            display: "flex",
                            flexDirection: "column",
                            height: prSummaryHeight ? `${prSummaryHeight}px` : "auto",
                        }}
                    >

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>Budget Summary</h5>
                        </div>

                        <div
                            style={{
                                padding: "16px 18px",
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "12px",
                                flex: 1,
                                minHeight: 0,
                            }}
                        >

                            <div style={budgetBoxStyle}>
                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Allocated Budget
                                </span>
                                <h4 style={{ fontWeight: 700, margin: 0, fontSize: "14px", color: "#2B2B2B" }}>
                                    {formatCurrency(allocatedBudget)}
                                </h4>
                            </div>

                            <div style={budgetBoxStyle}>
                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Purchase Request Total
                                </span>
                                <h4 style={{ fontWeight: 700, margin: 0, fontSize: "14px", color: "#2B2B2B" }}>
                                    {formatCurrency(purchaseRequestTotal)}
                                </h4>
                            </div>

                            <div style={budgetBoxStyle}>
                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Remaining Budget
                                </span>
                                <h4
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        fontSize: "14px",
                                        color: remainingBudget >= 0 ? "#1E8E4C" : "#C0392B",
                                    }}
                                >
                                    {formatCurrency(remainingBudget)}
                                </h4>
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* ===================================== */}
            {/* Procurement Items */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginTop: "20px" }}>

                <div
                    style={{
                        ...cardHeaderStyle,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >

                    <h5 style={cardTitleStyle}>Procurement Items</h5>

                    <span
                        style={{
                            display: "inline-block",
                            padding: "5px 14px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.3px",
                            backgroundColor: maroon,
                            color: "#FFFFFF",
                        }}
                    >
                        {selectedItems.length} Item{selectedItems.length !== 1 ? "s" : ""}
                    </span>

                </div>

                <div>

                    {selectedItems.length === 0 ? (

                        <div
                            style={{
                                textAlign: "center",
                                padding: "40px 0",
                                color: "#9A9A9A",
                                fontSize: "14px",
                            }}
                        >
                            No procurement items have been selected for this Purchase Request.
                        </div>

                    ) : (

                        <div style={{ overflowX: "auto" }}>

                            <table style={{ width: "100%", borderCollapse: "collapse" }}>

                                <thead>
                                    <tr style={{ backgroundColor: maroon }}>
                                        <th style={{ ...thStyle, paddingLeft: "18px", width: "14%" }}>PPMP</th>
                                        <th style={{ ...thStyle, width: "16%" }}>Item</th>
                                        <th style={{ ...thStyle, width: "34%" }}>Specification</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>Qty</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>Unit</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>Unit Cost</th>
                                        <th style={{ ...thStyle, textAlign: "center", paddingRight: "18px", width: "12%" }}>Total</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {selectedItems.map((item) => (
                                        <tr key={item.ppmp_item_id}>
                                            <td style={{ ...tdStyle, paddingLeft: "18px", fontWeight: 700, color: maroon }}>
                                                {item.ppmp_number || selectedPpmp?.ppmp_number || "-"}
                                            </td>
                                            <td style={{ ...tdStyle, fontWeight: 600, color: "#2B2B2B" }}>
                                                {item.product_name}
                                            </td>
                                            <td style={tdStyle}>
                                                {item.specification || "-"}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {item.quantity}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {item.unit}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {formatCurrency(item.unit_cost)}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center", paddingRight: "18px", fontWeight: 700, color: "#2B2B2B" }}>
                                                {formatCurrency(item.quantity * item.unit_cost)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                                <tfoot>
                                    <tr style={{ borderTop: "2px solid #F0F0F0" }}>
                                        <td
                                            colSpan="6"
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "right",
                                                fontWeight: 700,
                                                fontSize: "15px",
                                                color: "#2B2B2B",
                                            }}
                                        >
                                            Grand Total
                                        </td>
                                        <td
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "center",
                                                fontWeight: 700,
                                                fontSize: "18px",
                                                color: maroon,
                                            }}
                                        >
                                            {formatCurrency(grandTotal)}
                                        </td>
                                    </tr>
                                </tfoot>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* ===================================== */}
            {/* Certification */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginTop: "20px" }}>

                <div style={cardHeaderStyle}>
                    <h5 style={cardTitleStyle}>Certification</h5>
                </div>

                <div style={{ padding: "20px" }}>

                    <p
                        style={{
                            color: "#6B6B6B",
                            fontSize: "13px",
                            lineHeight: 1.6,
                            margin: 0,
                            marginBottom: "16px",
                        }}
                    >
                        By checking the box below, you certify that all information provided in this
                        Purchase Request is complete, accurate, and complies with the approved APP.
                    </p>

                    <label
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "10px",
                            cursor: "pointer",
                        }}
                    >

                        <input
                            type="checkbox"
                            checked={confirmed}
                            onChange={(e) => setConfirmed(e.target.checked)}
                            style={{
                                marginTop: "2px",
                                width: "16px",
                                height: "16px",
                                accentColor: maroon,
                                cursor: "pointer",
                                flexShrink: 0,
                            }}
                        />

                        <span style={{ fontSize: "14px", color: "#2B2B2B", fontWeight: 500 }}>
                            I certify that the information provided is true and correct.
                        </span>

                    </label>

                </div>

            </div>

        </div>
    );

};

export default ReviewStep;
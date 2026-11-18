import { useLayoutEffect, useRef, useState } from "react";
import BudgetObjectCell from "../BudgetObjectCell";

/* ---------- Design tokens (same type scale as PPMPDetails) ---------- */
const CRIMSON = "var(--pr-brand-primary, #8B0000)";
const SEMANTIC_RED = "#8B0000";
const BODY = "#212529"; // default body / table text
const VALUE = "#000000"; // bold info values
const NAME = "#1F2329"; // titles & item names
const MUTED = "#8A8A8A"; // labels & subtitles
const SECONDARY = "#6B7280"; // secondary / empty-state text
const BORDER = "#E5E1DC";
const PRIMARY_FOREGROUND = "var(--pr-brand-primary-foreground, #FFFFFF)";

const FS_BASE = "1rem"; // values, body, table cells, section titles
const FS_SUBTEXT = "0.88rem"; // subtitles & helper text
const FS_LABEL = "0.875rem"; // uppercase field labels & table headers
const FS_BADGE = "0.75rem"; // count badges

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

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
    };

    // Section title: bold, crimson, 1rem (same as "PPMP Information")
    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: CRIMSON,
        fontSize: FS_BASE,
        fontFamily,
    };

    // Field label: 0.875rem uppercase bold, 0.5px spacing (same as InfoField)
    const labelStyle = {
        fontSize: FS_LABEL,
        color: MUTED,
        fontWeight: 700,
        display: "block",
        marginBottom: "5px",
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        fontFamily,
    };

    // Field value: 1rem bold black, 1.6 line height (same as InfoField)
    const valueStyle = {
        fontSize: FS_BASE,
        fontWeight: 700,
        color: VALUE,
        lineHeight: 1.6,
        fontFamily,
    };

    // Table header: 0.875rem uppercase semibold white (same as PPMP Items table)
    const thStyle = {
        padding: "14px 18px",
        textAlign: "left",
        color: PRIMARY_FOREGROUND,
        fontSize: FS_LABEL,
        fontWeight: 600,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        fontFamily,
    };

    // Table cell: 1rem body text (same as PPMP Items table)
    const tdStyle = {
        padding: "14px 18px",
        fontSize: FS_BASE,
        color: BODY,
        verticalAlign: "middle",
        borderBottom: `1px solid ${BORDER}`,
        fontFamily,
    };

    const budgetBoxStyle = {
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        padding: "10px 12px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
    };

    // Budget amount: 1rem bold black (same as info values)
    const budgetValueStyle = {
        fontWeight: 700,
        margin: 0,
        fontSize: FS_BASE,
        color: VALUE,
        fontFamily,
    };

    return (
        <div style={{ color: BODY, fontFamily, fontSize: FS_BASE }}>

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
                                    {/* Plain (non-bold) value, same as "Project Description" */}
                                    <div
                                        style={{
                                            fontSize: FS_BASE,
                                            fontWeight: 400,
                                            color: VALUE,
                                            lineHeight: 1.6,
                                            minHeight: "48px",
                                            fontFamily,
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
                                <span style={{ ...labelStyle, marginBottom: "2px" }}>
                                    Allocated Budget
                                </span>
                                <h4 style={budgetValueStyle}>
                                    {formatCurrency(allocatedBudget)}
                                </h4>
                            </div>

                            <div style={budgetBoxStyle}>
                                <span style={{ ...labelStyle, marginBottom: "2px" }}>
                                    Purchase Request Total
                                </span>
                                <h4 style={budgetValueStyle}>
                                    {formatCurrency(purchaseRequestTotal)}
                                </h4>
                            </div>

                            <div style={budgetBoxStyle}>
                                <span style={{ ...labelStyle, marginBottom: "2px" }}>
                                    Remaining Budget
                                </span>
                                <h4
                                    style={{
                                        ...budgetValueStyle,
                                        color: remainingBudget >= 0 ? "#1E7E34" : SEMANTIC_RED,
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

                    {/* Count badge: 0.75rem / 600 (same as PPMP type badge) */}
                    <span
                        style={{
                            display: "inline-block",
                            padding: "5px 14px",
                            borderRadius: "20px",
                            fontSize: FS_BADGE,
                            fontWeight: 600,
                            backgroundColor: CRIMSON,
                            color: PRIMARY_FOREGROUND,
                            fontFamily,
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
                                color: SECONDARY,
                                fontSize: FS_BASE,
                                fontFamily,
                            }}
                        >
                            No procurement items have been selected for this Purchase Request.
                        </div>

                    ) : (

                        <div style={{ overflowX: "auto" }}>

                            <table style={{ width: "100%", borderCollapse: "collapse" }}>

                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON, color: PRIMARY_FOREGROUND }}>
                                        <th style={{ ...thStyle, paddingLeft: "18px", width: "16%" }}>PPMP</th>
                                        <th style={{ ...thStyle, width: "14%" }}>Item</th>
                                        <th style={{ ...thStyle, width: "16%" }}>Budget Object</th>
                                        <th style={{ ...thStyle, width: "26%" }}>Specification</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "7%" }}>Qty</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "7%" }}>Unit</th>
                                        <th style={{ ...thStyle, textAlign: "center", width: "10%" }}>Unit Cost</th>
                                        <th style={{ ...thStyle, textAlign: "center", paddingRight: "18px", width: "12%" }}>Total</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {selectedItems.map((item) => (
                                        <tr key={item.ppmp_item_id}>
                                            <td
                                                style={{
                                                    ...tdStyle,
                                                    paddingLeft: "18px",
                                                    fontWeight: 600,
                                                    color: NAME,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {item.ppmp_number || selectedPpmp?.ppmp_number || "-"}
                                            </td>
                                            <td style={{ ...tdStyle, fontWeight: 600, color: NAME }}>
                                                {item.product_name}
                                            </td>
                                            <td style={tdStyle}>
                                                <BudgetObjectCell
                                                    code={item.budget_object_code}
                                                    name={item.budget_object_name}
                                                    source={item.budget_object_source}
                                                    confidence={item.budget_object_confidence}
                                                    reasoning={item.budget_object_reasoning}
                                                    reviewRequired={item.budget_object_review_required}
                                                    variant="detailed"
                                                />
                                            </td>
                                            <td style={{ ...tdStyle, lineHeight: 1.4 }}>
                                                {item.specification || "-"}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {item.quantity}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center" }}>
                                                {item.unit}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center", whiteSpace: "nowrap" }}>
                                                {formatCurrency(item.unit_cost)}
                                            </td>
                                            <td style={{ ...tdStyle, textAlign: "center", paddingRight: "18px", fontWeight: 700, whiteSpace: "nowrap" }}>
                                                {formatCurrency(item.quantity * item.unit_cost)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                                <tfoot>
                                    <tr style={{ borderTop: "2px solid #F0F0F0" }}>
                                        <td
                                            colSpan="7"
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "right",
                                                fontWeight: 700,
                                                fontSize: FS_BASE,
                                                color: VALUE,
                                                fontFamily,
                                            }}
                                        >
                                            Grand Total
                                        </td>
                                        <td
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "center",
                                                fontWeight: 700,
                                                fontSize: FS_BASE,
                                                color: CRIMSON,
                                                whiteSpace: "nowrap",
                                                fontFamily,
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
                            color: MUTED,
                            fontSize: FS_SUBTEXT,
                            lineHeight: 1.6,
                            margin: 0,
                            marginBottom: "16px",
                            fontFamily,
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
                                marginTop: "4px",
                                width: "16px",
                                height: "16px",
                                accentColor: CRIMSON,
                                cursor: "pointer",
                                flexShrink: 0,
                            }}
                        />

                        <span style={{ fontSize: FS_BASE, color: BODY, fontWeight: 600, fontFamily }}>
                            I certify that the information provided is true and correct.
                        </span>

                    </label>

                </div>

            </div>

        </div>
    );

};

export default ReviewStep;

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRFQDetails, submitQuotation } from "../../../../services/supplierRFQService";
import { uploadFile } from "../../../../services/uploadService";
import SupplierLayout from "../../../../layouts/SupplierLayout";

// ===================================== //
// Design tokens — matches CreatePurchaseRequest.jsx
// ===================================== //
const PRIMARY = "#7A1620";
const INK = "#1F2329";
const MUTED = "#6B6B6B";
const BORDER = "#D1D5DB";
const BORDER_LIGHT = "#F0F0F0";
const DIVIDER = "#E5E5E5";

const FONT_STACK =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    border: `1px solid ${BORDER_LIGHT}`,
    overflow: "hidden",
};

const labelStyle = {
    display: "block",
    fontWeight: 600,
    fontSize: "13px",
    color: INK,
    marginBottom: "6px",
};

const inputStyle = {
    width: "100%",
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    padding: "10px 12px",
    fontSize: "14px",
    color: INK,
    fontFamily: FONT_STACK,
    boxSizing: "border-box",
};

const disabledInputStyle = {
    ...inputStyle,
    backgroundColor: "#F7F7F7",
    color: MUTED,
};

const sectionTitleStyle = {
    margin: 0,
    marginBottom: "16px",
    fontWeight: 700,
    fontSize: "1.05rem",
    color: INK,
};

const primaryBtn = (disabled) => ({
    backgroundColor: PRIMARY,
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "10px 22px",
    fontWeight: 600,
    fontSize: "14px",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.6 : 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    fontFamily: FONT_STACK,
});

const outlineBtn = {
    backgroundColor: "#FFFFFF",
    color: PRIMARY,
    border: `1.5px solid ${PRIMARY}`,
    borderRadius: "8px",
    padding: "10px 22px",
    fontWeight: 600,
    fontSize: "14px",
    cursor: "pointer",
    fontFamily: FONT_STACK,
};

export default function SubmitQuotation() {

    const navigate = useNavigate();
    const { rfqId } = useParams();
    const [loading, setLoading] = useState(true);
    const [rfq, setRFQ] = useState(null);
    const [step, setStep] = useState(1);
    const [items, setItems] = useState([]);

    const [quotationInfo, setQuotationInfo] = useState({ remarks: "" });
    const [quotationFile, setQuotationFile] = useState(null);

    const [agree, setAgree] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadRFQ();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadRFQ = async () => {
        try {
            const response = await getRFQDetails(rfqId);
            setRFQ(response.data.data);
            setItems(
                response.data.data.items.map(item => ({
                    ...item,
                    unit_price: "",
                    line_total: 0
                }))
            );
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Step 1
    const handlePriceChange = (index, value) => {
        const updated = [...items];
        updated[index].unit_price = value;
        updated[index].line_total =
            Number(value || 0) *
            Number(updated[index].quantity);
        setItems(updated);
    };
    const grandTotal = items.reduce((sum, item) => sum + item.line_total, 0);
    const canProceedStep2 = items.every(item => Number(item.unit_price) > 0);

    // Step 2
    const handleInfoChange = (e) => {
        const { name, value } = e.target;
        setQuotationInfo(prev => ({ ...prev, [name]: value }));
    };
    const handleFileChange = (e) => {
        if (!e.target.files.length) return;
        setQuotationFile(e.target.files[0]);
    };
    const canProceedStep3 = quotationFile != null;

    // Step 3
    const handleSubmitQuotation = async () => {
        try {
            setSubmitting(true);
            if (!quotationFile) {
                alert("Please upload your signed quotation");
                return;
            }
            const fileUrl = await uploadFile(quotationFile, "quotation_documents");
            console.log(fileUrl);
            const payload = {
                remarks: quotationInfo.remarks,
                file_url: fileUrl,
                items: items.map(item => ({
                    pr_item_id: item.id,
                    unit_price: Number(item.unit_price)
                }))
            };
            const response = await submitQuotation(rfq.id, payload);
            alert("Quotation submitted successfully");
            console.log(response.data);
            navigate(`/supplier/quotations/${response.data.quotation_id}`);
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message || "Submission failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Back button + title row — same pattern as CreatePurchaseRequest's PageTitleRow.
    const PageTitleRow = ({ subtitle }) => (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
                flexWrap: "wrap",
            }}
        >
            <button
                type="button"
                onClick={() => navigate(-1)}
                style={{
                    background: "none",
                    border: `1px solid ${BORDER}`,
                    borderRadius: "6px",
                    width: "34px",
                    height: "34px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                }}
            >
                <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2L2 8L8 14" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div style={{ minWidth: 0 }}>
                <h4 style={{ margin: 0, fontWeight: 700, fontSize: "1.4rem", color: INK }}>
                    Submit Quotation
                </h4>
                <p style={{ margin: 0, color: MUTED, fontSize: "0.88rem" }}>
                    {subtitle}
                </p>
            </div>
        </div>
    );

    // Stepper — its own card, matches PurchaseRequestStepper placement/pattern
    const QuotationStepper = ({ currentStep }) => {
        const steps = [
            { n: 1, label: "Pricing" },
            { n: 2, label: "Quotation Info" },
            { n: 3, label: "Review & Submit" },
        ];
        return (
            <div style={{ ...cardStyle, marginBottom: "20px" }}>
                <div style={{ padding: "24px" }}>
                    <div className="sq-stepper-row" style={{ display: "flex", alignItems: "center" }}>
                        {steps.map((s, idx) => {
                            const active = currentStep >= s.n;
                            return (
                                <div key={s.n} style={{ display: "contents" }}>
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            gap: "8px",
                                            flexShrink: 0,
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "32px",
                                                height: "32px",
                                                borderRadius: "50%",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 700,
                                                fontSize: "14px",
                                                backgroundColor: active ? PRIMARY : "#FFFFFF",
                                                color: active ? "#FFFFFF" : MUTED,
                                                border: `1.5px solid ${active ? PRIMARY : BORDER}`,
                                                transition: "all .15s ease",
                                            }}
                                        >
                                            {s.n}
                                        </div>
                                        <span
                                            className="sq-step-label"
                                            style={{
                                                fontSize: "12.5px",
                                                fontWeight: 600,
                                                color: active ? INK : MUTED,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {s.label}
                                        </span>
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div
                                            style={{
                                                flex: 1,
                                                height: "2px",
                                                backgroundColor: currentStep > s.n ? PRIMARY : BORDER_LIGHT,
                                                margin: "0 10px",
                                                marginBottom: "22px",
                                                minWidth: "16px",
                                            }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    const ActionsRow = ({ children }) => (
        <div
            className="sq-actions"
            style={{
                marginTop: "24px",
                paddingTop: "20px",
                borderTop: `1px solid ${DIVIDER}`,
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
            }}
        >
            {children}
        </div>
    );

    return (
        <SupplierLayout>
            <style>{`
                @keyframes sq-spin { to { transform: rotate(360deg); } }
                .sq-spinner {
                    width: 34px; height: 34px; border-radius: 50%;
                    border: 3px solid ${BORDER_LIGHT}; border-top-color: ${PRIMARY};
                    animation: sq-spin .8s linear infinite;
                }
                .sq-grid-2 {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
                    gap: 20px;
                }
                .sq-pricing-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
                    gap: 16px;
                }
                .sq-review-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 20px;
                }
                @media (min-width: 992px) {
                    .sq-review-grid {
                        grid-template-columns: 5fr 7fr;
                    }
                }
                .sq-table-wrap {
                    overflow-x: auto;
                }
                .sq-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 14px;
                }
                .sq-table th {
                    background-color: ${PRIMARY};
                    color: #FFFFFF;
                    text-transform: uppercase;
                    font-size: 11.5px;
                    letter-spacing: .03em;
                    font-weight: 700;
                    padding: 10px 12px;
                    text-align: left;
                    white-space: nowrap;
                }
                .sq-table td {
                    padding: 10px 12px;
                    border-bottom: 1px solid ${BORDER_LIGHT};
                    color: ${INK};
                    white-space: nowrap;
                }
                .sq-table tfoot td {
                    border-bottom: none;
                    border-top: 1.5px solid ${DIVIDER};
                    font-weight: 700;
                }
                @media (max-width: 576px) {
                    .sq-step-label { display: none; }
                    .sq-actions button { flex: 1 1 auto; }
                }
            `}</style>

            <div style={{ fontFamily: FONT_STACK }}>

                <PageTitleRow
                    subtitle={
                        loading
                            ? "Loading RFQ details..."
                            : `RFQ ${rfq?.rfq_number ?? ""}`
                    }
                />

                {loading ? (
                    <div
                        style={{
                            ...cardStyle,
                            padding: "60px 24px",
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        <div className="sq-spinner" />
                    </div>
                ) : (
                    <>
                        <QuotationStepper currentStep={step} />

                        {/* ===================== STEP 1 — PRICING ===================== */}
                        {step === 1 && (
                            <div>
                                <div style={{ marginBottom: "20px" }}>
                                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: "1.2rem", color: INK }}>
                                        Step 1 — Unit Pricing
                                    </h3>
                                    <p style={{ margin: "4px 0 0", color: MUTED, fontSize: "0.9rem" }}>
                                        Enter your quotation price for every requested item.
                                    </p>
                                </div>

                                {items.map((item, index) => (
                                    <div key={item.id} style={{ ...cardStyle, marginBottom: "16px" }}>
                                        <div style={{ padding: "20px" }}>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "flex-start",
                                                    gap: "12px",
                                                    flexWrap: "wrap",
                                                    marginBottom: "16px",
                                                }}
                                            >
                                                <div>
                                                    <h5 style={{ margin: 0, fontWeight: 700, fontSize: "1rem", color: INK }}>
                                                        {index + 1}. {item.item_name}
                                                    </h5>
                                                    <p style={{ margin: "4px 0 0", color: MUTED, fontSize: "0.85rem" }}>
                                                        {item.description}
                                                    </p>
                                                </div>
                                                <span
                                                    style={{
                                                        backgroundColor: "#F3F4F6",
                                                        color: "#374151",
                                                        padding: "4px 10px",
                                                        borderRadius: "999px",
                                                        fontSize: "12px",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    Qty: {item.quantity} {item.unit}
                                                </span>
                                            </div>

                                            <div className="sq-pricing-grid">
                                                <div>
                                                    <label style={labelStyle}>Estimated Unit Cost</label>
                                                    <input
                                                        style={disabledInputStyle}
                                                        value={`₱ ${Number(item.estimated_unit_cost).toLocaleString()}`}
                                                        disabled
                                                    />
                                                </div>
                                                <div>
                                                    <label style={labelStyle}>Your Unit Price</label>
                                                    <input
                                                        type="number"
                                                        style={inputStyle}
                                                        placeholder="0.00"
                                                        value={item.unit_price}
                                                        onChange={(e) => handlePriceChange(index, e.target.value)}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={labelStyle}>Quantity</label>
                                                    <input
                                                        style={disabledInputStyle}
                                                        value={`${item.quantity} ${item.unit}`}
                                                        disabled
                                                    />
                                                </div>
                                            </div>

                                            <div
                                                style={{
                                                    marginTop: "16px",
                                                    backgroundColor: "#FDEDEE",
                                                    border: "1px solid #F3C6CA",
                                                    color: PRIMARY,
                                                    borderRadius: "10px",
                                                    padding: "12px 16px",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    fontWeight: 700,
                                                    fontSize: "14px",
                                                    flexWrap: "wrap",
                                                    gap: "6px",
                                                }}
                                            >
                                                <span>Line Total</span>
                                                <span>₱ {Number(item.line_total).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div
                                    style={{
                                        ...cardStyle,
                                        backgroundColor: PRIMARY,
                                        border: "none",
                                        padding: "20px 24px",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: "8px",
                                        marginTop: "8px",
                                    }}
                                >
                                    <h4 style={{ margin: 0, color: "#FFFFFF", fontWeight: 700, fontSize: "1.05rem" }}>
                                        Estimated Grand Total
                                    </h4>
                                    <h2 style={{ margin: 0, color: "#FFFFFF", fontWeight: 700, fontSize: "1.6rem" }}>
                                        ₱ {grandTotal.toLocaleString()}
                                    </h2>
                                </div>

                                <ActionsRow>
                                    <button type="button" style={outlineBtn} onClick={() => navigate(-1)}>
                                        ← Back to RFQ
                                    </button>
                                    <button
                                        type="button"
                                        style={primaryBtn(!canProceedStep2)}
                                        disabled={!canProceedStep2}
                                        onClick={() => setStep(2)}
                                    >
                                        Continue →
                                    </button>
                                </ActionsRow>
                            </div>
                        )}

                        {/* ===================== STEP 2 — QUOTATION INFO ===================== */}
                        {step === 2 && (
                            <div>
                                <div style={{ marginBottom: "20px" }}>
                                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: "1.2rem", color: INK }}>
                                        Step 2 — Quotation Information
                                    </h3>
                                    <p style={{ margin: "4px 0 0", color: MUTED, fontSize: "0.9rem" }}>
                                        Provide additional quotation information.
                                    </p>
                                </div>

                                <div className="sq-grid-2">
                                    <div style={cardStyle}>
                                        <div style={{ padding: "20px" }}>
                                            <h4 style={sectionTitleStyle}>Additional Remarks</h4>
                                            <label style={labelStyle}>Remarks</label>
                                            <textarea
                                                style={{ ...inputStyle, resize: "vertical", minHeight: "160px" }}
                                                rows={8}
                                                name="remarks"
                                                value={quotationInfo.remarks}
                                                onChange={handleInfoChange}
                                                placeholder="Enter any additional remarks for your quotation (notes, brand information, warranty, or conditions)..."
                                            />
                                        </div>
                                    </div>

                                    <div style={cardStyle}>
                                        <div style={{ padding: "20px" }}>
                                            <h4 style={sectionTitleStyle}>Upload Required Documents</h4>
                                            <label style={labelStyle}>Required documents (Signed Quotations, etc.)</label>

                                            <div
                                                style={{
                                                    border: `2px dashed ${BORDER}`,
                                                    borderRadius: "12px",
                                                    padding: "32px 16px",
                                                    textAlign: "center",
                                                    backgroundColor: "#FAFAFA",
                                                }}
                                            >
                                                <input type="file" accept=".pdf" onChange={handleFileChange} />
                                                <p style={{ margin: "12px 0 4px", color: INK, fontSize: "14px" }}>
                                                    Upload your signed quotation (PDF)
                                                </p>
                                                <small style={{ color: MUTED }}>Maximum size: 10MB</small>
                                            </div>

                                            {quotationFile && (
                                                <div
                                                    style={{
                                                        marginTop: "16px",
                                                        backgroundColor: "#F7F7F7",
                                                        border: `1px solid ${DIVIDER}`,
                                                        borderRadius: "10px",
                                                        padding: "12px 16px",
                                                    }}
                                                >
                                                    <strong style={{ color: INK, fontSize: "14px" }}>
                                                        {quotationFile.name}
                                                    </strong>
                                                    <br />
                                                    <span style={{ color: MUTED, fontSize: "12.5px" }}>
                                                        {(quotationFile.size / 1024 / 1024).toFixed(2)} MB
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <ActionsRow>
                                    <button type="button" style={outlineBtn} onClick={() => setStep(1)}>
                                        ← Back
                                    </button>
                                    <button
                                        type="button"
                                        style={primaryBtn(!canProceedStep3)}
                                        disabled={!canProceedStep3}
                                        onClick={() => setStep(3)}
                                    >
                                        Continue →
                                    </button>
                                </ActionsRow>
                            </div>
                        )}

                        {/* ===================== STEP 3 — REVIEW & SUBMIT ===================== */}
                        {step === 3 && (
                            <div>
                                <div style={{ marginBottom: "20px" }}>
                                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: "1.2rem", color: INK }}>
                                        Step 3 — Review & Submit
                                    </h3>
                                    <p style={{ margin: "4px 0 0", color: MUTED, fontSize: "0.9rem" }}>
                                        Verify all details before final submission.
                                    </p>
                                </div>

                                <div className="sq-review-grid">
                                    {/* LEFT — summary */}
                                    <div style={cardStyle}>
                                        <div style={{ padding: "20px" }}>
                                            <h4 style={sectionTitleStyle}>Quotation Summary</h4>

                                            {[
                                                ["RFQ Number", rfq.rfq_number],
                                                ["Procurement", rfq.title],
                                                ["Closing Date", new Date(rfq.closing_date).toLocaleDateString()],
                                                ["Remarks", quotationInfo.remarks || "-"],
                                                ["Uploaded File", quotationFile ? quotationFile.name : "No file"],
                                            ].map(([label, value]) => (
                                                <div
                                                    key={label}
                                                    style={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        gap: "12px",
                                                        padding: "10px 0",
                                                        borderBottom: `1px solid ${BORDER_LIGHT}`,
                                                        fontSize: "13.5px",
                                                    }}
                                                >
                                                    <span style={{ color: MUTED }}>{label}</span>
                                                    <span style={{ color: INK, fontWeight: 600, textAlign: "right" }}>
                                                        {value}
                                                    </span>
                                                </div>
                                            ))}

                                            <div
                                                style={{
                                                    marginTop: "16px",
                                                    paddingTop: "16px",
                                                    borderTop: `1.5px solid ${DIVIDER}`,
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    flexWrap: "wrap",
                                                    gap: "8px",
                                                }}
                                            >
                                                <h4 style={{ margin: 0, fontWeight: 700, color: INK, fontSize: "1.05rem" }}>
                                                    Grand Total
                                                </h4>
                                                <h2 style={{ margin: 0, fontWeight: 700, color: PRIMARY, fontSize: "1.5rem" }}>
                                                    ₱ {grandTotal.toLocaleString()}
                                                </h2>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT — items breakdown + confirm */}
                                    <div>
                                        <div style={cardStyle}>
                                            <div style={{ padding: "20px" }}>
                                                <h4 style={sectionTitleStyle}>Items Breakdown</h4>
                                                <div className="sq-table-wrap">
                                                    <table className="sq-table">
                                                        <thead>
                                                            <tr>
                                                                <th>Item</th>
                                                                <th>Qty</th>
                                                                <th>Unit Price</th>
                                                                <th style={{ textAlign: "right" }}>Total</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {items.map(item => (
                                                                <tr key={item.id}>
                                                                    <td>{item.item_name}</td>
                                                                    <td>{item.quantity}</td>
                                                                    <td>₱ {Number(item.unit_price).toLocaleString()}</td>
                                                                    <td style={{ textAlign: "right" }}>
                                                                        ₱ {Number(item.line_total).toLocaleString()}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                        <tfoot>
                                                            <tr>
                                                                <td colSpan={3} style={{ textAlign: "right" }}>
                                                                    Grand Total
                                                                </td>
                                                                <td style={{ textAlign: "right", color: PRIMARY }}>
                                                                    ₱ {grandTotal.toLocaleString()}
                                                                </td>
                                                            </tr>
                                                        </tfoot>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ ...cardStyle, marginTop: "16px" }}>
                                            <div style={{ padding: "20px" }}>
                                                <label
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "flex-start",
                                                        gap: "10px",
                                                        cursor: "pointer",
                                                        margin: 0,
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={agree}
                                                        onChange={(e) => setAgree(e.target.checked)}
                                                        style={{
                                                            marginTop: "3px",
                                                            width: "16px",
                                                            height: "16px",
                                                            accentColor: PRIMARY,
                                                            flexShrink: 0,
                                                        }}
                                                    />
                                                    <span style={{ fontSize: "13.5px", color: INK }}>
                                                        I certify that all information submitted is accurate and I am
                                                        authorized to submit this quotation on behalf of our company.
                                                    </span>
                                                </label>
                                            </div>
                                        </div>

                                        <ActionsRow>
                                            <button type="button" style={outlineBtn} onClick={() => setStep(2)}>
                                                ← Back
                                            </button>
                                            <button
                                                type="button"
                                                style={primaryBtn(!agree || submitting)}
                                                disabled={!agree || submitting}
                                                onClick={handleSubmitQuotation}
                                            >
                                                {submitting ? (
                                                    <>
                                                        <span
                                                            style={{
                                                                width: "14px",
                                                                height: "14px",
                                                                borderRadius: "50%",
                                                                border: "2px solid rgba(255,255,255,0.4)",
                                                                borderTopColor: "#FFFFFF",
                                                                animation: "sq-spin .8s linear infinite",
                                                            }}
                                                        />
                                                        Submitting...
                                                    </>
                                                ) : (
                                                    "Submit Quotation"
                                                )}
                                            </button>
                                        </ActionsRow>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </SupplierLayout>
    );
}
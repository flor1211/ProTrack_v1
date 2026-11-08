
import { useState } from "react";
import { createPortal } from "react-dom";
import {
    X,
    Send,
    Loader2,
    CalendarDays,
    Truck,
    CreditCard,
    MapPin,
} from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const CRIMSON_TINT = "var(--brand-primary-soft)";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const DELIVERY_TERM_OPTIONS = [
    {
        label: "Within 7 calendar days from receipt of the PO",
        value: "Within 7 calendar days from receipt of the Purchase Order.",
    },
    {
        label: "Within 15 calendar days from receipt of the PO",
        value: "Within 15 calendar days from receipt of the Purchase Order.",
    },
    {
        label: "Within 30 calendar days from receipt of the PO",
        value: "Within 30 calendar days from receipt of the Purchase Order.",
    },
    {
        label: "Within 45 calendar days from receipt of the PO",
        value: "Within 45 calendar days from receipt of the Purchase Order.",
    },
    {
        label: "On the specified delivery date",
        value: "Delivery shall be made on the specified delivery date.",
    },
    {
        label: "Scheduled or partial delivery",
        value: "Scheduled or partial deliveries shall follow the approved contract and delivery schedule.",
    },
    {
        label: "As specified in the contract",
        value: "Delivery shall follow the approved contract and procurement documents.",
    },
    {
        label: "Others",
        value: "OTHER",
    },
];

const PAYMENT_TERM_OPTIONS = [
    {
        label: "After complete delivery, inspection, and acceptance",
        value: "Payment shall be processed after complete delivery, inspection, and acceptance, and submission of the required supporting documents, subject to applicable government accounting and auditing rules.",
    },
    {
        label: "Within 30 calendar days after acceptance",
        value: "Payment shall be processed within 30 calendar days after issuance of the Certificate of Acceptance and submission of the required supporting documents, subject to the approved contract and applicable government accounting and auditing rules.",
    },
    {
        label: "Payment for accepted partial deliveries",
        value: "Payment for accepted partial deliveries may be processed only when permitted by the approved contract and applicable government accounting and auditing rules.",
    },
    {
        label: "As specified in the contract",
        value: "Payment shall follow the approved contract and applicable government accounting and auditing rules.",
    },
    {
        label: "Others",
        value: "OTHER",
    },
];

const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    fontSize: "13px",
    color: INK,
    fontFamily,
    backgroundColor: "#fff",
    outlineColor: CRIMSON,
};

const labelStyle = {
    display: "block",
    fontSize: "12px",
    fontWeight: 600,
    color: INK,
    marginBottom: "6px",
};

const HoverButton = ({
    style,
    variant = "outline",
    children,
    type = "button",
    ...props
}) => {
    const [hover, setHover] = useState(false);

    const hoverStyle =
        variant === "solid"
            ? {
                backgroundColor: hover
                    ? CRIMSON_DARK
                    : style.backgroundColor,
            }
            : {
                backgroundColor: hover ? "#f4f4f4" : style.backgroundColor,
                border: style.border,
            };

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

const DetailRow = ({ label, value, last = false }) => (
    <div
        style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            padding: "10px 0",
            borderBottom: last ? "none" : `1px solid ${BORDER}`,
        }}
    >
        <span
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: MUTED,
                textTransform: "uppercase",
            }}
        >
            {label}
        </span>

        <span
            style={{
                fontSize: "14px",
                fontWeight: 600,
                color: INK,
                textAlign: "right",
                overflowWrap: "anywhere",
            }}
        >
            {value}
        </span>
    </div>
);

const FormField = ({
    label,
    icon: Icon,
    required = false,
    hint,
    children,
}) => (
    <div style={{ minWidth: 0 }}>
        <label style={labelStyle}>
            {Icon && (
                <Icon
                    size={14}
                    style={{
                        display: "inline-block",
                        verticalAlign: "middle",
                        marginRight: "6px",
                        color: CRIMSON,
                    }}
                />
            )}

            {label}

            {required && <span style={{ color: CRIMSON }}> *</span>}
        </label>

        {children}

        {hint && (
            <p
                style={{
                    fontSize: "11px",
                    color: MUTED,
                    margin: "5px 0 0",
                    lineHeight: 1.5,
                }}
            >
                {hint}
            </p>
        )}
    </div>
);

const getLocalDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const IssuePurchaseOrderModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [deliveryTerm, setDeliveryTerm] = useState("");
    const [deliveryTermOther, setDeliveryTermOther] = useState("");

    const [deliveryDate, setDeliveryDate] = useState("");

    const [paymentTerms, setPaymentTerms] = useState("");
    const [paymentTermsOther, setPaymentTermsOther] = useState("");

    const [deliveryAddress, setDeliveryAddress] = useState("");

    if (!show) return null;

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const finalDeliveryTerm =
            deliveryTerm === "OTHER"
                ? deliveryTermOther.trim()
                : deliveryTerm.trim();

        const finalPaymentTerms =
            paymentTerms === "OTHER"
                ? paymentTermsOther.trim()
                : paymentTerms.trim();

        if (!finalDeliveryTerm) {
            setError("Please select or enter a delivery term.");
            return;
        }

        if (!finalPaymentTerms) {
            setError("Please select or enter payment terms.");
            return;
        }

        const details = {
            delivery_term: finalDeliveryTerm,
            delivery_date: deliveryDate || null,
            payment_terms: finalPaymentTerms,
            delivery_address: deliveryAddress.trim(),
        };

        if (!details.delivery_address) {
            setError("Please enter the delivery address.");
            return;
        }

        if (
            details.delivery_date &&
            details.delivery_date < getLocalDateString()
        ) {
            setError("Delivery date cannot be in the past.");
            return;
        }

        try {
            setLoading(true);
            await onConfirm(details);
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Unable to issue the Purchase Order. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (loading) return;
        setError("");
        onClose();
    };

    const modal = (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px 0",
                fontFamily,
            }}
            onClick={(event) =>
                event.target === event.currentTarget && handleClose()
            }
        >
            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "760px",
                    maxHeight: "calc(100vh - 32px)",
                    overflowY: "auto",
                    margin: "0 16px",
                    padding: "24px",
                    boxSizing: "border-box",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                        marginBottom: "20px",
                    }}
                >
                    <div>
                        <h2
                            style={{
                                margin: 0,
                                fontSize: "17px",
                                fontWeight: 700,
                                color: CRIMSON,
                            }}
                        >
                            Issue Purchase Order
                        </h2>

                        <p
                            style={{
                                margin: "5px 0 0",
                                fontSize: "12px",
                                color: MUTED,
                            }}
                        >
                            Confirm the delivery and payment details.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        aria-label="Close modal"
                        style={{
                            background: "none",
                            border: "none",
                            cursor: loading ? "not-allowed" : "pointer",
                            color: MUTED,
                            padding: "4px",
                            borderRadius: "6px",
                            display: "flex",
                            flexShrink: 0,
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div
                    style={{
                        height: "1px",
                        backgroundColor: BORDER,
                        marginBottom: "18px",
                    }}
                />

                {/* Introduction */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        marginBottom: "20px",
                        padding: "12px 14px",
                        borderRadius: "10px",
                        backgroundColor: CRIMSON_TINT,
                    }}
                >
                    <div
                        style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            backgroundColor: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                    >
                        <Send size={19} color={CRIMSON} />
                    </div>

                    <p
                        style={{
                            margin: 0,
                            fontSize: "12px",
                            color: CRIMSON,
                            lineHeight: 1.6,
                        }}
                    >
                        Review the Purchase Order and complete its terms.
                        These details will be saved when the PO is issued.
                    </p>
                </div>

                {/* PO Summary */}
                <div
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "10px",
                        padding: "4px 14px",
                        backgroundColor: "#fafafa",
                        marginBottom: "24px",
                    }}
                >
                    <DetailRow
                        label="PO Number"
                        value={purchaseOrder?.po_number || "—"}
                    />

                    <DetailRow
                        label="Supplier"
                        value={purchaseOrder?.supplier || "—"}
                    />

                    <DetailRow
                        label="Amount"
                        value={`₱${Number(
                            purchaseOrder?.amount || 0
                        ).toLocaleString("en-PH", {
                            minimumFractionDigits: 2,
                        })}`}
                        last
                    />
                </div>

                {/* Two-column form */}
                <form onSubmit={handleSubmit}>
                    <div className="issue-po-form-grid">
                        {/* Left column: Delivery Term */}
                        <FormField
                            label="Delivery Term"
                            icon={Truck}
                            required
                            hint="Use the applicable terms from the approved procurement documents."
                        >
                            <select
                                value={deliveryTerm}
                                onChange={(event) => {
                                    setDeliveryTerm(event.target.value);
                                    setError("");
                                }}
                                required
                                disabled={loading}
                                style={inputStyle}
                            >
                                <option value="">
                                    Select a delivery term
                                </option>

                                {DELIVERY_TERM_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            {deliveryTerm === "OTHER" && (
                                <textarea
                                    value={deliveryTermOther}
                                    onChange={(event) => {
                                        setDeliveryTermOther(
                                            event.target.value
                                        );
                                        setError("");
                                    }}
                                    placeholder="Enter the specific delivery term"
                                    rows={3}
                                    required
                                    disabled={loading}
                                    style={{
                                        ...inputStyle,
                                        marginTop: "10px",
                                        resize: "vertical",
                                    }}
                                />
                            )}
                        </FormField>

                        {/* Right column: Delivery Date */}
                        <FormField
                            label="Delivery Date"
                            icon={CalendarDays}
                            hint="Optional. Select the expected delivery date."
                        >
                            <input
                                type="date"
                                value={deliveryDate}
                                min={getLocalDateString()}
                                onChange={(event) => {
                                    setDeliveryDate(event.target.value);
                                    setError("");
                                }}
                                disabled={loading}
                                style={inputStyle}
                            />
                        </FormField>

                        {/* Left column: Payment Terms */}
                        <FormField
                            label="Payment Terms"
                            icon={CreditCard}
                            required
                            hint="Verify the applicable payment conditions against the approved contract."
                        >
                            <select
                                value={paymentTerms}
                                onChange={(event) => {
                                    setPaymentTerms(event.target.value);
                                    setError("");
                                }}
                                required
                                disabled={loading}
                                style={inputStyle}
                            >
                                <option value="">
                                    Select payment terms
                                </option>

                                {PAYMENT_TERM_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            {paymentTerms === "OTHER" && (
                                <textarea
                                    value={paymentTermsOther}
                                    onChange={(event) => {
                                        setPaymentTermsOther(
                                            event.target.value
                                        );
                                        setError("");
                                    }}
                                    placeholder="Enter the specific payment terms"
                                    rows={3}
                                    required
                                    disabled={loading}
                                    style={{
                                        ...inputStyle,
                                        marginTop: "10px",
                                        resize: "vertical",
                                    }}
                                />
                            )}
                        </FormField>

                        {/* Right column: Delivery Address */}
                        <FormField
                            label="Delivery Address"
                            icon={MapPin}
                            required
                            hint="Enter the institution's complete delivery location."
                        >
                            <textarea
                                value={deliveryAddress}
                                onChange={(event) => {
                                    setDeliveryAddress(event.target.value);
                                    setError("");
                                }}
                                placeholder="Building, office, street, and institution address"
                                rows={3}
                                required
                                disabled={loading}
                                style={{
                                    ...inputStyle,
                                    resize: "vertical",
                                    minHeight: "82px",
                                }}
                            />
                        </FormField>
                    </div>

                    {/* Error */}
                    {error && (
                        <div
                            role="alert"
                            style={{
                                backgroundColor: CRIMSON_TINT,
                                color: CRIMSON,
                                border: "1px solid #f0c9cd",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                fontSize: "12px",
                                lineHeight: 1.5,
                                marginTop: "18px",
                            }}
                        >
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            marginTop: "24px",
                            paddingTop: "18px",
                            borderTop: `1px solid ${BORDER}`,
                        }}
                    >
                        <HoverButton
                            style={{
                                minWidth: "100px",
                                height: "40px",
                                borderRadius: "8px",
                                border: `1px solid ${BORDER}`,
                                backgroundColor: "#fff",
                                fontSize: "13px",
                                fontWeight: 600,
                                color: INK,
                                cursor: loading ? "not-allowed" : "pointer",
                                fontFamily,
                                padding: "0 16px",
                            }}
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                        >
                            Cancel
                        </HoverButton>

                        <HoverButton
                            type="submit"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                minWidth: "180px",
                                height: "40px",
                                borderRadius: "8px",
                                border: "none",
                                backgroundColor: loading
                                    ? "#c9a0a4"
                                    : CRIMSON,
                                fontSize: "13px",
                                fontWeight: 600,
                                color: "var(--brand-primary-foreground)",
                                cursor: loading ? "not-allowed" : "pointer",
                                fontFamily,
                                transition: "background 0.15s",
                                padding: "0 16px",
                            }}
                            variant="solid"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2
                                        size={16}
                                        className="spin"
                                    />
                                    Issuing...
                                </>
                            ) : (
                                <>
                                    <Send size={15} />
                                    Issue Purchase Order
                                </>
                            )}
                        </HoverButton>
                    </div>
                </form>
            </div>

            <style>{`
                .issue-po-form-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 22px 20px;
                    align-items: start;
                }

                .spin {
                    animation: spin 0.8s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 600px) {
                    .issue-po-form-grid {
                        grid-template-columns: minmax(0, 1fr);
                        gap: 18px;
                    }
                }
            `}</style>
        </div>
    );

    return createPortal(modal, document.body);
};

export default IssuePurchaseOrderModal;

import { useState } from "react";
import { createPortal } from "react-dom";
import { X, Truck } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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

const DetailRow = ({ label, value, valueColor = INK, last = false }) => (
    <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, textTransform: "uppercase" }}>
                {label}
            </span>
            <span style={{ fontSize: "14px", fontWeight: 700, color: valueColor }}>
                {value}
            </span>
        </div>
        {!last && <div style={{ height: "1px", backgroundColor: BORDER }} />}
    </>
);

const StartDeliveryModal = ({ show, onClose, purchaseOrder, onConfirm, loading = false }) => {
    if (!show || !purchaseOrder) return null;

    const modal = (
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily,
            }}
            onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
        >
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "440px", margin: "0 16px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Start Delivery
                    </h2>
                    <button onClick={onClose} disabled={loading} style={{
                        background: "none", border: "none", cursor: loading ? "not-allowed" : "pointer",
                        color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                    }}>
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 18px" }} />

                {/* Info card */}
                <div style={{ border: `1px solid ${BORDER}`, borderRadius: "10px", backgroundColor: "#fafafa", marginBottom: "18px", overflow: "hidden" }}>
                    <DetailRow label="PO Number" value={purchaseOrder.po_number} />
                    <DetailRow label="RFQ Number" value={purchaseOrder.rfq_number} />
                    <DetailRow label="Department" value={purchaseOrder.department} />
                    <DetailRow label="Supplier" value={purchaseOrder.supplier} />
                    <DetailRow
                        label="Total Amount"
                        value={`₱${Number(purchaseOrder.amount).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        valueColor={CRIMSON}
                        last
                    />
                </div>

                {/* Confirmation notice */}
                <div style={{
                    display: "flex", gap: "12px",
                    backgroundColor: "#fdf0f1", border: "1px solid #f0d6d6",
                    borderRadius: "10px", padding: "14px", marginBottom: "20px",
                }}>
                    <div style={{
                        width: "34px", height: "34px", borderRadius: "50%",
                        backgroundColor: "#fff", display: "flex", flexShrink: 0,
                        alignItems: "center", justifyContent: "center",
                    }}>
                        <Truck size={16} color={CRIMSON} />
                    </div>
                    <div>
                        <p style={{ margin: "0 0 6px", fontSize: "13px", fontWeight: 700, color: CRIMSON }}>
                            Delivery Confirmation
                        </p>
                        <p style={{ margin: "0 0 6px", fontSize: "12.5px", color: MUTED, lineHeight: 1.6 }}>
                            You are about to begin the delivery process for this Purchase Order.
                        </p>
                        <p style={{ margin: "0 0 6px", fontSize: "12.5px", color: MUTED, lineHeight: 1.6 }}>
                            Once confirmed, the status will change to <strong style={{ color: INK }}>Delivery In Progress</strong>.
                        </p>
                        <p style={{ margin: 0, fontSize: "12.5px", color: MUTED, lineHeight: 1.6 }}>
                            After the items have been delivered, you'll need to upload the Delivery Receipt to complete the delivery.
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                    <HoverButton
                        style={{
                            minWidth: "110px", height: "40px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "14px", fontWeight: 600, color: INK,
                            cursor: loading ? "not-allowed" : "pointer", fontFamily, padding: "0 16px",
                        }}
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "150px", height: "40px", borderRadius: "8px", border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "#fff",
                            cursor: loading ? "not-allowed" : "pointer", fontFamily, padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        <Truck size={16} />
                        {loading ? "Starting Delivery..." : "Start Delivery"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default StartDeliveryModal;
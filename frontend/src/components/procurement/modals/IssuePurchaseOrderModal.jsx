import { useState } from "react";
import { createPortal } from "react-dom";
import { X, Send, Loader2 } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const CRIMSON_TINT = "#fdf0f1";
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

const DetailRow = ({ label, value, last = false }) => (
    <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "10px 0",
        borderBottom: last ? "none" : `1px solid ${BORDER}`,
    }}>
        <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, textTransform: "uppercase" }}>
            {label}
        </span>
        <span style={{ fontSize: "14px", fontWeight: 600, color: INK, textAlign: "right" }}>
            {value}
        </span>
    </div>
);

const IssuePurchaseOrderModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
}) => {
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleSubmit = async () => {
        try {
            setLoading(true);
            await onConfirm();
        } finally {
            setLoading(false);
        }
    };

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
                        Issue Purchase Order
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={loading}
                        style={{
                            background: "none", border: "none",
                            cursor: loading ? "not-allowed" : "pointer",
                            color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 16px" }} />

                {/* Icon + copy */}
                <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
                    <div style={{
                        width: "48px", height: "48px", borderRadius: "50%",
                        backgroundColor: CRIMSON_TINT, display: "flex",
                        alignItems: "center", justifyContent: "center",
                    }}>
                        <Send size={22} color={CRIMSON} />
                    </div>
                </div>
                <p style={{ margin: "0 0 18px", fontSize: "14px", color: INK, textAlign: "center", lineHeight: 1.5 }}>
                    Are you sure you want to issue this Purchase Order to the supplier?
                </p>

                {/* Details */}
                <div style={{
                    border: `1px solid ${BORDER}`, borderRadius: "10px",
                    padding: "4px 14px", backgroundColor: "#fafafa", marginBottom: "20px",
                }}>
                    <DetailRow label="PO Number" value={purchaseOrder.po_number} />
                    <DetailRow label="Supplier" value={purchaseOrder.supplier} />
                    <DetailRow
                        label="Amount"
                        value={`₱${Number(purchaseOrder.amount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`}
                        last
                    />
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", alignItems: "center" }}>
                    <HoverButton
                        style={{
                            minWidth: "110px", height: "40px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "14px", fontWeight: 600, color: INK,
                            cursor: loading ? "not-allowed" : "pointer", fontFamily,
                            padding: "0 16px",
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
                            minWidth: "170px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "#fff",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                Issuing...
                            </>
                        ) : (
                            <>
                                <Send size={16} />
                                Issue Purchase Order
                            </>
                        )}
                    </HoverButton>
                </div>
            </div>

            <style>{`
                .spin { animation: spin 0.8s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );

    return createPortal(modal, document.body);
};

export default IssuePurchaseOrderModal;
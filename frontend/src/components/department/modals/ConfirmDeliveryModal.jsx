import { useState } from "react";
import { createPortal } from "react-dom";
import { X, PackageCheck } from "lucide-react";
import { confirmDelivery } from "../../../services/deliveryService";
import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens (matches ReceiveDeliveryModal / UploadAccreditationModal) ---------- */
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

const ConfirmDeliveryModal = ({
    show,
    onClose,
    purchaseOrderId,
    onSuccess,
}) => {

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    if (!show) return null;

    const handleSubmit = async () => {

        try {

            setLoading(true);

            await confirmDelivery(
                purchaseOrderId,
                {
                    remarks,
                }
            );

            showAlert({ type: "success", message: "Delivery confirmed successfully." });
            setRemarks("");
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            showAlert({
                type: "error",
                message: error.response?.data?.message || "Failed to confirm delivery.",
            });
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
                        Confirm Delivery
                    </h2>
                    <button
                        onClick={() => !loading && onClose()}
                        disabled={loading}
                        style={{
                            background: "none", border: "none", cursor: loading ? "not-allowed" : "pointer",
                            color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 16px" }} />

                {/* Info */}
                <div style={{ marginBottom: "18px" }}>
                    <p style={{ margin: 0, fontSize: "13.5px", color: MUTED, lineHeight: 1.5 }}>
                        Please confirm that the delivered items have been accepted by
                        your department. You may also add confirmation remarks.
                    </p>
                </div>

                {/* Remarks */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Confirmation Remarks
                    </label>
                    <textarea
                        rows={4}
                        value={remarks}
                        disabled={loading}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Enter confirmation remarks (optional)"
                        style={{
                            width: "100%", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "10px",
                            fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box", resize: "vertical",
                        }}
                    />
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", alignItems: "center" }}>
                    <HoverButton
                        type="button"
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
                        type="button"
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "160px", height: "40px", borderRadius: "8px",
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
                        <PackageCheck size={16} />
                        {loading ? "Confirming..." : "Confirm Delivery"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default ConfirmDeliveryModal;

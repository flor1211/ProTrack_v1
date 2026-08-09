import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { X, Send, Loader2 } from "lucide-react";

import { forwardPurchaseRequest } from "../../../services/procurementService";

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

const ForwardPRToBACModal = ({
    show,
    onHide,
    purchaseRequestId,
}) => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!show) return null;

    const handleForward = async () => {
        try {
            setLoading(true);
            setError("");

            await forwardPurchaseRequest(purchaseRequestId);

            onHide();
            navigate("/head/pr");
        } catch (error) {
            console.error("Error forwarding Purchase Request:", error);
            setError(
                error.response?.data?.message ??
                "Failed to forward Purchase Request."
            );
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
            onClick={(e) => e.target === e.currentTarget && !loading && onHide()}
        >
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "440px", margin: "0 16px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Forward Purchase Request to BAC
                    </h2>
                    <button
                        onClick={onHide}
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
                <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 600, color: INK, textAlign: "center" }}>
                    Forward this Purchase Request?
                </p>
                <p style={{ margin: "0 0 2px", fontSize: "13px", color: MUTED, textAlign: "center", lineHeight: 1.5 }}>
                    This Purchase Request has already been approved.
                </p>
                <p style={{ margin: "0 0 18px", fontSize: "13px", color: MUTED, textAlign: "center", lineHeight: 1.5 }}>
                    Once forwarded, the BAC will be able to process this Purchase Request.
                </p>

                {/* Error */}
                {error && (
                    <div style={{
                        backgroundColor: "#fdecea", border: "1px solid #f3b4ac",
                        borderRadius: "8px", padding: "10px 12px",
                        fontSize: "13px", color: "#8a1c11", marginBottom: "16px",
                    }}>
                        {error}
                    </div>
                )}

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
                        onClick={onHide}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "150px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "#fff",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleForward}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                Forwarding...
                            </>
                        ) : (
                            <>
                                Forward to BAC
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

export default ForwardPRToBACModal;
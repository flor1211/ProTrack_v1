import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { X, Search, Loader2, AlertTriangle } from "lucide-react";

import { reviewPurchaseRequest } from "../../../services/procurementService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const CRIMSON_TINT = "var(--brand-primary-soft)";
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

const ReviewPRModal = ({
    show,
    handleClose,
    purchaseRequestId,
}) => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!show) return null;

    const handleReview = async () => {
        try {
            setLoading(true);
            setError("");

            await reviewPurchaseRequest(purchaseRequestId);

            handleClose();
            navigate("/staff/pr", {
                state: {
                    success: "Purchase Request has been successfully reviewed.",
                },
            });
        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.message ||
                "Unable to review Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    // backdrop="static" equivalent: block outside-click dismissal
    const modal = (
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily,
            }}
        >
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "440px", margin: "0 16px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Review Purchase Request
                    </h2>
                    <button
                        onClick={handleClose}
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

                <p style={{ margin: "0 0 14px", fontSize: "14px", color: INK, lineHeight: 1.5 }}>
                    Are you sure you want to review this Purchase Request?
                </p>

                {/* Warning notice */}
                <div style={{
                    display: "flex", gap: "10px", alignItems: "flex-start",
                    backgroundColor: "#fdf6e3", border: "1px solid #f0dca0",
                    borderRadius: "8px", padding: "12px 14px", marginBottom: "16px",
                }}>
                    <AlertTriangle size={16} color="#a06a00" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <p style={{ margin: 0, fontSize: "13px", color: "#7a5200", lineHeight: 1.5 }}>
                        Once reviewed, this Purchase Request will be forwarded to the Procurement Head for approval.
                    </p>
                </div>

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
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "180px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "var(--brand-primary-border)" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "var(--brand-primary-foreground)",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleReview}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                Reviewing...
                            </>
                        ) : (
                            <>
                                <Search size={16} />
                                Review Purchase Request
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

export default ReviewPRModal;

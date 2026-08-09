import { useState } from "react";
import { createPortal } from "react-dom";
import { X, XCircle, Loader2 } from "lucide-react";

import { rejectPurchaseRequestBAC } from "../../../services/procurementService";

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

export default function RejectPRModal({
    show,
    prId,
    onClose,
    onSuccess,
}) {
    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!show) return null;

    const handleReject = async () => {
        if (!remarks.trim()) {
            setError("Remarks are required.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await rejectPurchaseRequestBAC(prId, { remarks });

            onSuccess();
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ??
                "Unable to reject Purchase Request."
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
                        Reject Purchase Request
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

                {/* Remarks */}
                <div style={{ marginBottom: "6px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Reason for Rejection
                    </label>
                    <textarea
                        rows={4}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Explain why this Purchase Request is being rejected..."
                        style={{
                            width: "100%", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "10px",
                            fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box", resize: "vertical",
                        }}
                    />
                </div>

                {/* Error */}
                {error && (
                    <div style={{
                        backgroundColor: "#fdecea", border: "1px solid #f3b4ac",
                        borderRadius: "8px", padding: "10px 12px",
                        fontSize: "13px", color: "#8a1c11", margin: "10px 0 0",
                    }}>
                        {error}
                    </div>
                )}

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", alignItems: "center", marginTop: "20px" }}>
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
                            minWidth: "130px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "#fff",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleReject}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                Rejecting...
                            </>
                        ) : (
                            <>
                                <XCircle size={16} />
                                Reject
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
}
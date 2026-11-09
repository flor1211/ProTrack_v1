import { useState } from "react";
import { createPortal } from "react-dom";
import { Send, X } from "lucide-react";

import { submitPPMP } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle =
        variant === "solid"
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

const Spinner = ({ size = 18, color = CRIMSON, thickness = 2.5 }) => (
    <div
        style={{
            width: size,
            height: size,
            borderRadius: "50%",
            border: `${thickness}px solid ${color}33`,
            borderTopColor: color,
            animation: "protrackSpin 0.7s linear infinite",
            flexShrink: 0,
        }}
    />
);

export default function SubmitPPMPModal({ show, onClose, onSuccess, ppmpId }) {
    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    const handleSubmit = async () => {
        try {
            setLoading(true);
            await submitPPMP(ppmpId);
            onSuccess();
            onClose();
        } catch (err) {
            const data = err.response?.data;
            if (data?.unanalyzed_items?.length) {
                const itemList = data.unanalyzed_items.map((item) => `• ${item}`).join(" ");

                showAlert({
                    type: "error",
                    message: `${data.message} ${itemList}`,
                });
                return;
            }
            showAlert({
                type: "error",
                message: data?.message ?? "Unable to submit PPMP.",
            });
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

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
                fontFamily,
            }}
            onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
        >
            <style>
                {`@keyframes protrackSpin { to { transform: rotate(360deg); } }`}
            </style>

            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "420px",
                    margin: "0 16px",
                    padding: "24px",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                }}
            >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Submit PPMP
                    </h2>
                    {!loading && (
                        <button
                            onClick={onClose}
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: MUTED,
                                padding: "4px",
                                borderRadius: "6px",
                                display: "flex",
                            }}
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 18px" }} />

                {/* Body */}
                <div>
                    <p style={{ margin: "0 0 8px", fontSize: "14px", color: INK, fontWeight: 600, lineHeight: 1.5 }}>
                        Are you sure you want to submit this PPMP?
                    </p>
                    <p style={{ margin: 0, fontSize: "13px", color: MUTED, lineHeight: 1.6 }}>
                        After submission, you can no longer edit the PPMP until it is returned or rejected.
                    </p>
                </div>

                {/* Footer */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "22px" }}>
                    <HoverButton
                        style={{
                            minWidth: "100px",
                            height: "40px",
                            borderRadius: "8px",
                            border: `1px solid ${BORDER}`,
                            backgroundColor: "#fff",
                            fontSize: "14px",
                            fontWeight: 600,
                            color: INK,
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily,
                            padding: "0 16px",
                            opacity: loading ? 0.6 : 1,
                        }}
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                            minWidth: "120px",
                            height: "40px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px",
                            fontWeight: 600,
                            color: "#fff",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily,
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Spinner size={14} color="#fff" thickness={2} />
                                Submitting...
                            </>
                        ) : (
                            <>
                                <Send size={15} />
                                Submit
                            </>
                        )}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
}

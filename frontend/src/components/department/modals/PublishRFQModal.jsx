import { useState } from "react";
import { X, SendHorizontal, AlertTriangle } from "lucide-react";

const CRIMSON = "var(--proc-head-primary, #7a1620)";
const CRIMSON_DARK = "var(--proc-head-primary-hover, #5e1018)";
const PRIMARY_FOREGROUND = "var(--proc-head-foreground, #fff)";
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

const PublishRFQModal = ({
    show,
    onClose,
    onConfirm,
    loading = false,
    rfqNumber,
    tenantTheme = false,
}) => {

    if (!show) return null;

    return (
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily,
                ...(tenantTheme ? {
                    "--proc-head-primary": "var(--brand-primary)",
                    "--proc-head-primary-hover": "var(--brand-primary-hover)",
                    "--proc-head-foreground": "var(--brand-primary-foreground)",
                } : {}),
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
                        Publish Request for Quotation
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={loading}
                        style={{
                            background: "none", border: "none", cursor: "pointer",
                            color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 14px" }} />

                {/* Icon + confirm text */}
                <div style={{ textAlign: "center", marginBottom: "18px" }}>
                    <div style={{
                        width: "44px", height: "44px", borderRadius: "50%",
                        backgroundColor: "#fdf0f1", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        margin: "0 auto 10px",
                    }}>
                        <SendHorizontal size={22} color={CRIMSON} />
                    </div>
                    <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 600, color: INK }}>
                        Publish RFQ?
                    </p>
                    <p style={{ margin: 0, fontSize: "12px", color: MUTED }}>
                        You are about to publish <strong style={{ color: CRIMSON }}>{rfqNumber}</strong>
                    </p>
                </div>

                {/* Warning */}
                <div style={{
                    backgroundColor: "#fef3cd", border: "1px solid #f5dd96",
                    borderRadius: "10px", padding: "12px 14px", marginBottom: "18px",
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                        <AlertTriangle size={15} color="#7a5c0a" />
                        <p style={{ margin: 0, fontSize: "12.5px", fontWeight: 700, color: "#7a5c0a" }}>
                            Once published
                        </p>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12px", color: "#7a5c0a", lineHeight: 1.7 }}>
                        <li>The RFQ status will change to Published.</li>
                        <li>You may now invite verified suppliers.</li>
                        <li>Invited suppliers can view the RFQ and submit quotations.</li>
                    </ul>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", alignItems: "center" }}>
                    <HoverButton
                        type="button"
                        style={{
                            minWidth: "110px", height: "40px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "14px", fontWeight: 600, color: INK,
                            cursor: "pointer", fontFamily,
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
                            minWidth: "120px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: PRIMARY_FOREGROUND,
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        <SendHorizontal size={16} />
                        {loading ? "Publishing..." : "Publish RFQ"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );
};

export default PublishRFQModal;

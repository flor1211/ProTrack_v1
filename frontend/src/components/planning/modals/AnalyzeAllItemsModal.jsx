import { useState } from "react";
import { createPortal } from "react-dom";
import { X, Clock, Bot } from "lucide-react";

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

const AnalyzeAllItemsModal = ({ show, onClose, onConfirm, loading, pendingCount }) => {
    const getEstimatedTime = () => {
        if (pendingCount === 0) return "No analysis required";

        const totalSeconds = Math.ceil(pendingCount * 2); // avg 2secs

        if (totalSeconds < 60) {
            return `~${totalSeconds} seconds`;
        }

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        if (seconds === 0) {
            return `~${minutes} minute${minutes > 1 ? "s" : ""}`;
        }

        return `~${minutes} min ${seconds} sec`;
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
                {`
                    @keyframes protrackSpin { to { transform: rotate(360deg); } }
                    @keyframes aiFloat {
                        0% { transform: translateY(0px) scale(1); }
                        50% { transform: translateY(-6px) scale(1.05); }
                        100% { transform: translateY(0px) scale(1); }
                    }
                `}
            </style>

            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "440px",
                    margin: "0 16px",
                    padding: "24px",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                }}
            >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Analyze All PPMP Items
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
                <div style={{ textAlign: "center" }}>
                    <div
                        style={{
                            fontSize: "52px",
                            lineHeight: 1,
                            animation: loading ? "aiFloat 2s ease-in-out infinite" : "none",
                        }}
                    >
                        🤖
                    </div>

                    <h5 style={{ margin: "14px 0 6px", fontSize: "15px", fontWeight: 700, color: INK }}>
                        {loading ? "AI Analysis in Progress" : "AI Bulk Analysis"}
                    </h5>

                    <p style={{ margin: "0 0 4px", fontSize: "13px", color: MUTED, lineHeight: 1.6 }}>
                        {loading ? (
                            <>
                                ProTrack AI is currently analyzing your PPMP items.
                                <br />
                                Please keep this window open until the analysis is complete.
                            </>
                        ) : (
                            <>
                                The AI will analyze all pending PPMP items.
                                <br />
                                <br />
                                Already analyzed items will automatically be skipped.
                            </>
                        )}
                    </p>

                    {loading && (
                        <div style={{ display: "flex", justifyContent: "center", margin: "14px 0 4px" }}>
                            <Spinner size={26} thickness={3} />
                        </div>
                    )}
                </div>

                {/* Stats */}
                <div
                    style={{
                        border: `1px solid ${BORDER}`,
                        borderRadius: "10px",
                        padding: "14px",
                        marginTop: "18px",
                        backgroundColor: "#fafafa",
                    }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ fontSize: "13px", color: INK }}>Pending Items</span>
                        <strong style={{ fontSize: "13px", color: INK }}>{pendingCount}</strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: INK }}>
                            <Clock size={14} />
                            Estimated Time
                        </span>
                        <strong style={{ fontSize: "13px", color: CRIMSON }}>{getEstimatedTime()}</strong>
                    </div>

                    <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "10px 0" }} />

                    <small style={{ fontSize: "11.5px", color: MUTED, lineHeight: 1.6 }}>
                        Based on approximately <strong>2 seconds</strong> per AI analysis. Actual processing
                        time may vary depending on server load and AI response time.
                    </small>
                </div>

                {/* Footer */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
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
                            cursor: loading || pendingCount === 0 ? "not-allowed" : "pointer",
                            fontFamily,
                            padding: "0 16px",
                            opacity: loading || pendingCount === 0 ? 0.6 : 1,
                        }}
                        variant="outline"
                        onClick={onClose}
                        disabled={loading || pendingCount === 0}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                            minWidth: "170px",
                            height: "40px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading || pendingCount === 0 ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px",
                            fontWeight: 600,
                            color: "#fff",
                            cursor: loading || pendingCount === 0 ? "not-allowed" : "pointer",
                            fontFamily,
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={onConfirm}
                        disabled={loading || pendingCount === 0}
                    >
                        {loading ? (
                            <>
                                <Spinner size={14} color="#fff" thickness={2} />
                                Analyzing...
                            </>
                        ) : (
                            <>{pendingCount === 0 ? "Everything is already analyzed" : "🤖 Start AI Analysis"}</>
                        )}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default AnalyzeAllItemsModal;
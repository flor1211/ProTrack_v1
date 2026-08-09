import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles } from "lucide-react";

import { analyzePPMPItem, getPPMPItemAnalysis } from "../../../services/planningService";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const STATUS_STYLES = {
    COMPLIANT: { bg: "#dcf0e3", border: "#a3d4b5", color: "#145c30" },
    REVIEW_REQUIRED: { bg: "#fdf3d8", border: "#e9cf8a", color: "#8a6a10" },
    DEFAULT: { bg: "#fdf0f1", border: "#e6b3b8", color: CRIMSON },
};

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

const AIItemCategorizationModal = ({ show, item, onClose, onSuccess }) => {
    const [analysis, setAnalysis] = useState(null);
    const [loadingAnalysis, setLoadingAnalysis] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        if (!show || !item?.id) return;
        loadAnalysis();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, item]);

    const loadAnalysis = async () => {
        if (!item?.id) return;

        try {
            setLoadingAnalysis(true);
            const response = await getPPMPItemAnalysis(item.id);
            setAnalysis(response.data.data);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message ?? "Unable to load item analysis.");
        } finally {
            setLoadingAnalysis(false);
        }
    };

    const handleAnalyze = async () => {
        try {
            setAnalyzing(true);
            await analyzePPMPItem(item.id);
            await loadAnalysis();
            await onSuccess();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message ?? "Unable to analyze item.");
        } finally {
            setAnalyzing(false);
        }
    };

    if (!show) return null;

    const statusStyle = STATUS_STYLES[analysis?.compliance_status] ?? STATUS_STYLES.DEFAULT;
    const busy = analyzing || loadingAnalysis;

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
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <style>
                {`@keyframes protrackSpin { to { transform: rotate(360deg); } }`}
            </style>

            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "480px",
                    margin: "0 16px",
                    padding: "24px",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                    maxHeight: "85vh",
                    overflowY: "auto",
                }}
            >
                {/* Header */}
                <div style={{ marginBottom: "16px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        AI Item Categorization
                    </h2>
                </div>

                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 16px" }} />

                {/* Item summary */}
                <div style={{ marginBottom: "16px" }}>
                    <h3 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: 700, color: INK }}>
                        {item?.item_name}
                    </h3>
                    <p style={{ margin: 0, fontSize: "13px", color: MUTED, lineHeight: 1.5 }}>
                        {item?.description}
                    </p>
                </div>

                {/* Body states */}
                {loadingAnalysis ? (
                    <div
                        style={{
                            textAlign: "center",
                            padding: "36px 16px",
                            border: `1px solid ${BORDER}`,
                            borderRadius: "10px",
                            backgroundColor: "#fafafa",
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
                            <Spinner size={26} thickness={3} />
                        </div>
                        <h5 style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 700, color: INK }}>
                            Loading AI Analysis...
                        </h5>
                        <p style={{ margin: 0, fontSize: "13px", color: MUTED }}>
                            Please wait while we retrieve the latest AI analysis.
                        </p>
                    </div>
                ) : !analysis?.analyzed ? (
                    <div
                        style={{
                            textAlign: "center",
                            padding: "36px 16px",
                            border: `1px dashed ${BORDER}`,
                            borderRadius: "10px",
                            backgroundColor: "#fafafa",
                        }}
                    >
                        <div style={{ fontSize: "42px", lineHeight: 1 }}>🤖</div>
                        <h5 style={{ margin: "12px 0 4px", fontSize: "14px", fontWeight: 700, color: INK }}>
                            AI Analysis Required
                        </h5>
                        <p style={{ margin: 0, fontSize: "13px", color: MUTED }}>
                            This PPMP item has not yet been analyzed.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                        {/* Compliance badge */}
                        <div>
                            <span
                                style={{
                                    display: "inline-block",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    letterSpacing: "0.03em",
                                    textTransform: "uppercase",
                                    padding: "5px 10px",
                                    borderRadius: "999px",
                                    backgroundColor: statusStyle.bg,
                                    border: `1px solid ${statusStyle.border}`,
                                    color: statusStyle.color,
                                }}
                            >
                                {analysis.compliance_status}
                            </span>
                        </div>

                        {/* Fields */}
                        {[
                            { label: "Procurement Category", value: analysis.procurement_category },
                            { label: "Item Category", value: analysis.item_category },
                            { label: "Budget Object", value: analysis.budget_object },
                        ].map((field) => (
                            <div key={field.label}>
                                <div
                                    style={{
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        letterSpacing: "0.05em",
                                        color: MUTED,
                                        textTransform: "uppercase",
                                        marginBottom: "4px",
                                    }}
                                >
                                    {field.label}
                                </div>
                                <div style={{ fontSize: "14px", color: INK, fontWeight: 500 }}>
                                    {field.value}
                                </div>
                            </div>
                        ))}

                        {/* Confidence */}
                        <div>
                            <div
                                style={{
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    letterSpacing: "0.05em",
                                    color: MUTED,
                                    textTransform: "uppercase",
                                    marginBottom: "6px",
                                }}
                            >
                                Confidence
                            </div>
                            <div
                                style={{
                                    width: "100%",
                                    height: "20px",
                                    borderRadius: "999px",
                                    backgroundColor: "#f0efec",
                                    overflow: "hidden",
                                    position: "relative",
                                }}
                            >
                                <div
                                    style={{
                                        width: `${analysis.confidence}%`,
                                        height: "100%",
                                        backgroundColor: CRIMSON,
                                        borderRadius: "999px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "flex-end",
                                        paddingRight: "8px",
                                        transition: "width 0.3s ease",
                                    }}
                                >
                                    {analysis.confidence >= 20 && (
                                        <span style={{ fontSize: "11px", fontWeight: 700, color: "#fff" }}>
                                            {analysis.confidence}%
                                        </span>
                                    )}
                                </div>
                                {analysis.confidence < 20 && (
                                    <span
                                        style={{
                                            position: "absolute",
                                            left: "8px",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            color: INK,
                                        }}
                                    >
                                        {analysis.confidence}%
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Reasoning */}
                        <div>
                            <div
                                style={{
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    letterSpacing: "0.05em",
                                    color: MUTED,
                                    textTransform: "uppercase",
                                    marginBottom: "6px",
                                }}
                            >
                                AI Reasoning
                            </div>
                            <div
                                style={{
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: "10px",
                                    padding: "12px",
                                    backgroundColor: "#fafafa",
                                    fontSize: "13px",
                                    color: INK,
                                    lineHeight: 1.6,
                                }}
                            >
                                {analysis.reasoning}
                            </div>
                        </div>
                    </div>
                )}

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
                            cursor: busy ? "not-allowed" : "pointer",
                            fontFamily,
                            padding: "0 16px",
                            opacity: busy ? 0.6 : 1,
                        }}
                        variant="outline"
                        onClick={onClose}
                        disabled={busy}
                    >
                        Close
                    </HoverButton>

                    <HoverButton
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                            minWidth: "150px",
                            height: "40px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: busy ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px",
                            fontWeight: 600,
                            color: "#fff",
                            cursor: busy ? "not-allowed" : "pointer",
                            fontFamily,
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleAnalyze}
                        disabled={busy}
                    >
                        {analyzing ? (
                            <>
                                <Spinner size={14} color="#fff" thickness={2} />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <Sparkles size={15} />
                                {analysis?.analyzed ? "Re-analyze" : "Analyze with AI"}
                            </>
                        )}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default AIItemCategorizationModal;
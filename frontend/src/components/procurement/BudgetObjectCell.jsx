const BudgetObjectCell = ({
    code,
    name,
    source,
    confidence,
    reasoning,
    reviewRequired = false,
    recommendationCode,
    recommendationName,
    pendingStatus,
    variant = "compact",
}) => {
    const hasClassification = Boolean(code || name);
    const isManual = source === "MANUAL";

    if (reviewRequired) {
        const aiCode = recommendationCode || (source === "AI" ? code : null);
        const aiName = recommendationName || (source === "AI" ? name : null);
        return (
            <div className={variant === "compact" ? "small" : "p-2 rounded"} style={{
                color: "#8A2638",
                backgroundColor: variant === "compact" ? "transparent" : "#FFF7F7",
                border: variant === "compact" ? "none" : "1px solid #E8C5C8",
                maxWidth: variant === "compact" ? "190px" : "260px",
            }}>
                <span className="fw-semibold">Manual review required</span>
                {(aiCode || aiName) && (
                    <div className="text-truncate" title={[aiCode, aiName].filter(Boolean).join(" — ")}>
                        AI suggestion: {[aiCode, aiName].filter(Boolean).join(" — ")}
                    </div>
                )}
                {variant === "detailed" && confidence != null && (
                    <div className="small mt-1">AI confidence: {confidence}%</div>
                )}
                {variant === "detailed" && reasoning && (
                    <div className="small mt-1">{reasoning}</div>
                )}
            </div>
        );
    }

    if (!hasClassification) {
        if (recommendationCode || recommendationName) {
            return (
                <div className="small" style={{ maxWidth: variant === "compact" ? "190px" : "260px" }}>
                    <span className="badge rounded-pill" style={{ backgroundColor: "#F5F5F6", color: "#444", border: "1px solid #E0E1E4" }}>
                        {[recommendationCode, recommendationName].filter(Boolean).join(" — ")}
                    </span>
                    <div className="text-muted mt-1">AI suggestion · not approved</div>
                    {variant === "detailed" && confidence != null && <div className="text-muted">AI confidence: {confidence}%</div>}
                    {variant === "detailed" && reasoning && <div className="text-muted" title={reasoning}>{reasoning}</div>}
                </div>
            );
        }
        return <span className="text-muted">—</span>;
    }

    const tone = isManual
        ? { backgroundColor: "#FCE8EB", color: "#9E1B32", borderColor: "#E8C5C8" }
        : { backgroundColor: "#FFF5F5", color: "#8B0000", borderColor: "#F1C7CD" };

    return (
        <div className="d-flex flex-column align-items-start gap-1" style={{ maxWidth: variant === "compact" ? "210px" : "260px" }}>
            <span
                className="badge rounded-pill text-start text-wrap"
                title={[code, name].filter(Boolean).join(" — ")}
                style={{
                    ...tone,
                    border: `1px solid ${tone.borderColor}`,
                    fontSize: "0.72rem",
                    lineHeight: 1.35,
                    whiteSpace: "normal",
                    maxWidth: "100%",
                }}
            >
                {code || name}{code && name ? ` — ${name}` : ""}
            </span>
            {source && (
                <span className="small text-muted" style={{ fontSize: "0.68rem" }}>
                    {isManual ? "Manual" : pendingStatus && pendingStatus !== "APPROVED" ? "AI recommendation" : "AI"}
                </span>
            )}
            {pendingStatus && pendingStatus !== "APPROVED" && (
                <span className="small fw-semibold" style={{ color: pendingStatus === "REJECTED" ? "#9E1B32" : "#805B00" }}>
                    {pendingStatus === "REJECTED" ? "Standardization rejected" : "Standardization pending"}
                </span>
            )}
            {variant === "detailed" && confidence != null && (
                <span className="small text-muted">AI confidence: {confidence}%</span>
            )}
            {variant === "detailed" && reasoning && (
                <span className="small text-muted" title={reasoning}>{reasoning}</span>
            )}
        </div>
    );
};

export default BudgetObjectCell;

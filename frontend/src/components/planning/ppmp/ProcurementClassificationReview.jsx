import { useRef, useState } from "react";
import { useAlert } from "../../../contexts/useAlert";
import { reviewPPMPProcurementClassification } from "../../../services/planningService";
import {
    getClassificationReviewActions,
    getProcurementClassificationLabel,
    getProcurementClassificationStatusLabel,
    PROCUREMENT_CLASSIFICATION_LABELS,
} from "../../../utils/procurementClassification";

const tones = {
    neutral: { backgroundColor: "#F3F4F6", color: "#5B6470", borderColor: "#D7DCE2" },
    info: { backgroundColor: "#EAF3FB", color: "#245B80", borderColor: "#C9DDED" },
    review: { backgroundColor: "#FFF3CD", color: "#765B00", borderColor: "#E8D68C" },
    warning: { backgroundColor: "#FFF0E0", color: "#8A4B08", borderColor: "#F0D0A8" },
    danger: { backgroundColor: "#FCE8E8", color: "#9D2929", borderColor: "#E9C1C1" },
    success: { backgroundColor: "#E7F4EA", color: "#216B38", borderColor: "#BDDDC5" },
};

const ValueBlock = ({ label, value, tone }) => (
    <div className="col-md-4">
        <div className="small text-uppercase fw-bold text-muted mb-1">{label}</div>
        {tone ? (
            <span className="badge rounded-pill border px-3 py-2" style={tones[tone]}>
                {value}
            </span>
        ) : (
            <div className="fw-semibold">{value || "—"}</div>
        )}
    </div>
);

const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};

export default function ProcurementClassificationReview({ ppmp, onReviewed }) {
    const { showAlert } = useAlert();
    const [selectedClassification, setSelectedClassification] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const submissionInFlight = useRef(false);

    const status = ppmp?.procurement_classification_status || "NOT_ANALYZED";
    const reviewActions = getClassificationReviewActions(ppmp);
    const isOutdated = ["OUTDATED", "SUPERSEDED"].includes(
        ppmp?.procurement_classification_recommendation_validity,
    ) || status === "OUTDATED";
    const confidence = ppmp?.procurement_classification_confidence;
    const canConfirmAI = reviewActions.canConfirmAI;
    const canManuallyAssign = reviewActions.canManuallyAssign;
    const isApproved = status === "APPROVED"
        && Boolean(ppmp?.final_procurement_classification)
        && reviewActions.isCurrent;
    const displayedStatus = isOutdated
        ? "Needs reanalysis"
        : reviewActions.isAnalysisInProgress
            ? "Analyzing"
            : getProcurementClassificationStatusLabel(status);

    const submitReview = async (payload, confirmation) => {
        if (submissionInFlight.current) return;
        submissionInFlight.current = true;
        if (!window.confirm(confirmation)) {
            submissionInFlight.current = false;
            return;
        }

        try {
            setSubmitting(true);
            const response = await reviewPPMPProcurementClassification(ppmp.id, payload);
            if (response?.data?.success === false) {
                throw new Error(response?.data?.message || "Classification review failed.");
            }
            showAlert({ type: "success", message: "Procurement Classification review saved." });
            await onReviewed?.(response?.data?.data);
        } catch (error) {
            showAlert({
                type: "error",
                message: error?.response?.data?.message || error?.message || "Unable to save the classification review.",
            });
        } finally {
            submissionInFlight.current = false;
            setSubmitting(false);
        }
    };

    return (
        <section className="border rounded mb-4" aria-labelledby="classification-review-title">
            <div className="d-flex justify-content-between align-items-center px-3 py-3">
                <h5 id="classification-review-title" className="mb-0 fw-bold" style={{ color: "var(--brand-primary)" }}>
                    Procurement Classification Review
                </h5>
                <span className="badge rounded-pill border px-3 py-2" style={tones[isApproved ? "success" : isOutdated ? "warning" : reviewActions.isAnalysisInProgress ? "info" : "neutral"]}>
                    {displayedStatus}
                </span>
            </div>

            <div className="px-4 pb-4">
                <div className="row g-4">
                    <ValueBlock label="Department Head Proposal" value={getProcurementClassificationLabel(ppmp?.proposed_procurement_classification)} />
                    <ValueBlock label="AI Recommendation" value={getProcurementClassificationLabel(ppmp?.ai_procurement_classification)} />
                    <ValueBlock label="AI Confidence" value={confidence === null || confidence === undefined ? "—" : `${Number(confidence).toLocaleString(undefined, { maximumFractionDigits: 2 })}%`} />
                    <ValueBlock label="Analysis Date" value={formatDate(ppmp?.procurement_classification_analyzed_at)} />
                    {ppmp?.procurement_classification_reasoning && (
                        <div className="col-12">
                            <div className="small text-uppercase fw-bold text-muted mb-1">AI Reasoning</div>
                            <div className="rounded p-3" style={{ backgroundColor: "#FAF8F6", whiteSpace: "pre-wrap" }}>
                                {ppmp.procurement_classification_reasoning}
                            </div>
                        </div>
                    )}
                </div>

                {reviewActions.isAnalysisInProgress && (
                    <div className="alert alert-info mt-3 mb-0" role="status" aria-live="polite">
                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        AI analysis is in progress. Review actions are disabled.
                    </div>
                )}

                {isOutdated && (
                    <div className="alert alert-warning mt-3 mb-0" role="alert">
                        This recommendation is {ppmp?.procurement_classification_recommendation_validity === "SUPERSEDED" ? "superseded" : "outdated"} and cannot be approved. The Department Head must run a new analysis.
                    </div>
                )}

                {isApproved ? (
                    <div className="mt-4 p-3 rounded border" style={{ backgroundColor: "#F4FBF5", borderColor: "#BDDDC5" }}>
                        <div className="small text-uppercase fw-bold text-muted mb-1">Final Approved Classification</div>
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <span className="badge rounded-pill px-3 py-2" style={tones.success}>
                                {getProcurementClassificationLabel(ppmp.final_procurement_classification)}
                            </span>
                            {ppmp.procurement_classification_source && (
                                <span className="small text-muted">Review source: {ppmp.procurement_classification_source === "AI" ? "AI confirmation" : "Manual selection"}</span>
                            )}
                        </div>
                        <div className="small text-muted mt-2">
                            Reviewed {formatDate(ppmp.procurement_classification_reviewed_at)}
                            {ppmp.procurement_classification_reviewed_by ? ` · Reviewer ID ${ppmp.procurement_classification_reviewed_by}` : ""}
                        </div>
                    </div>
                ) : (
                    <div className="mt-4">
                        {canManuallyAssign ? (
                            <>
                                <div className="small text-muted mb-3">
                                    The AI result is a recommendation. It becomes final only after Procurement Staff review.
                                </div>
                                <div className="d-flex flex-wrap align-items-end gap-2">
                                    {canConfirmAI && (
                                        <button
                                            type="button"
                                            className="btn btn-sm text-white"
                                            disabled={submitting}
                                            onClick={() => submitReview(
                                                { action: "CONFIRM_AI" },
                                                `Confirm ${getProcurementClassificationLabel(ppmp.ai_procurement_classification)} as the final approved classification?`,
                                            )}
                                            style={{ backgroundColor: "var(--brand-primary)", borderColor: "var(--brand-primary)" }}
                                        >
                                            {submitting ? "Saving…" : "Confirm AI Recommendation"}
                                        </button>
                                    )}
                                    <div className="d-flex flex-wrap align-items-end gap-2">
                                        <div>
                                            <label htmlFor={`manual-classification-${ppmp.id}`} className="form-label small fw-semibold mb-1">
                                                Manually select final classification
                                            </label>
                                            <select
                                                id={`manual-classification-${ppmp.id}`}
                                                className="form-select form-select-sm"
                                                value={selectedClassification}
                                                onChange={(event) => setSelectedClassification(event.target.value)}
                                                disabled={!canManuallyAssign || submitting}
                                                required
                                            >
                                                <option value="">Select classification</option>
                                                {Object.entries(PROCUREMENT_CLASSIFICATION_LABELS).map(([value, label]) => (
                                                    <option key={value} value={value}>{label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            disabled={!canManuallyAssign || !selectedClassification || submitting}
                                            onClick={() => submitReview(
                                                { action: "MANUAL", final_procurement_classification: selectedClassification },
                                                `Approve ${getProcurementClassificationLabel(selectedClassification)} as the manually selected final classification?`,
                                            )}
                                        >
                                            {submitting ? "Saving…" : "Approve Manual Selection"}
                                        </button>
                                    </div>
                                </div>
                                {!canConfirmAI && confidence !== null && confidence !== undefined && Number(confidence) < 70 && (
                                    <div className="small text-warning-emphasis mt-2">
                                        Confidence is below 70%. Confirming the AI recommendation is unavailable; manual selection is still available.
                                    </div>
                                )}
                                {!canConfirmAI && (confidence === null || confidence === undefined || !Number.isFinite(Number(confidence))) && (
                                    <div className="small text-warning-emphasis mt-2">
                                        A valid confidence score is unavailable. Confirming the AI recommendation is disabled; manual selection is still available.
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-muted small">
                                {reviewActions.isAnalysisInProgress
                                    ? "Analysis is running. Staff review will be available after it finishes."
                                    : isOutdated
                                    ? "This recommendation is no longer current and is not eligible for staff review."
                                    : status === "REJECTED"
                                        ? "The classification recommendation was rejected. A new analysis is required before another staff review."
                                        : ppmp?.proposed_procurement_classification
                                    ? "Awaiting a current AI recommendation before staff review can be recorded."
                                    : "No Department Head proposal or AI recommendation is available for review."}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

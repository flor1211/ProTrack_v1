export const PROCUREMENT_CLASSIFICATION_LABELS = {
    GOODS: "Goods",
    INFRASTRUCTURE_PROJECTS: "Infrastructure Projects",
    CONSULTING_SERVICES: "Consulting Services",
};

export const getProcurementClassificationLabel = (value) =>
    PROCUREMENT_CLASSIFICATION_LABELS[value] || value || "—";

export const getProcurementClassificationStatusLabel = (status) => ({
    NOT_ANALYZED: "Not analyzed",
    PENDING_REVIEW: "Pending staff review",
    MANUAL_REVIEW: "Manual review required",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    OUTDATED: "Needs reanalysis",
}[status] || status || "Not analyzed");

export const getClassificationReviewActions = (ppmp) => {
    const recommendationExists = Boolean(ppmp?.ai_procurement_classification);
    const isAnalysisInProgress = Boolean(ppmp?.procurement_classification_analysis_in_progress);
    const isCurrent = ppmp?.procurement_classification_is_current === true
        && ppmp?.procurement_classification_recommendation_validity === "CURRENT";
    const reviewEligible = ppmp?.procurement_classification_review_eligible === true;
    const canReview = recommendationExists && isCurrent && reviewEligible && !isAnalysisInProgress;
    const confidence = Number(ppmp?.procurement_classification_confidence);
    const hasValidConfidence = ppmp?.procurement_classification_confidence !== null
        && ppmp?.procurement_classification_confidence !== undefined
        && Number.isFinite(confidence);

    return {
        isAnalysisInProgress,
        isCurrent,
        hasCurrentRecommendation: recommendationExists && isCurrent,
        canConfirmAI: canReview && hasValidConfidence && confidence >= 70,
        canManuallyAssign: canReview,
    };
};

export const getProcurementClassificationListState = (ppmp) => {
    const status = ppmp?.procurement_classification_status;
    const validity = ppmp?.procurement_classification_recommendation_validity;
    if (status === "APPROVED" && ppmp?.final_procurement_classification
        && ppmp?.procurement_classification_is_current === true) {
        return {
            label: getProcurementClassificationLabel(ppmp.final_procurement_classification),
            tone: "success",
        };
    }
    if (ppmp?.procurement_classification_analysis_in_progress) {
        return { label: "Analyzing", tone: "info" };
    }
    if (["OUTDATED", "SUPERSEDED"].includes(validity) || status === "OUTDATED") {
        return { label: "Needs Reanalysis", tone: "warning" };
    }
    if (status === "REJECTED") return { label: "Rejected", tone: "danger" };
    if (ppmp?.procurement_classification_review_eligible === true) {
        return { label: "For Review", tone: "review" };
    }
    if (ppmp?.proposed_procurement_classification && !ppmp?.ai_procurement_classification) {
        return { label: "Awaiting AI Analysis", tone: "info" };
    }
    if (!ppmp?.proposed_procurement_classification && !ppmp?.final_procurement_classification) {
        return { label: "Pending", tone: "neutral" };
    }
    if (ppmp?.ai_procurement_classification && validity !== "CURRENT") {
        return { label: "Needs Reanalysis", tone: "warning" };
    }
    return { label: "Pending", tone: "neutral" };
};

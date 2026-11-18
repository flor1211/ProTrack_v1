import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, Sparkles } from "lucide-react";

import {
    analyzePPMPProcurementClassification,
    setPPMPProposedProcurementClassification,
} from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const OPTIONS = [
    { value: "GOODS", label: "Goods" },
    { value: "INFRASTRUCTURE_PROJECTS", label: "Infrastructure Projects" },
    { value: "CONSULTING_SERVICES", label: "Consulting Services" },
];

const STATUS_LABELS = {
    NOT_ANALYZED: "Not analyzed",
    PENDING_REVIEW: "Awaiting Procurement Staff review",
    MANUAL_REVIEW: "Manual review required",
    APPROVED: "Approved by Procurement Staff",
    REJECTED: "Recommendation rejected",
    OUTDATED: "Outdated - reanalysis required",
};

const labelFor = (code) => OPTIONS.find((option) => option.value === code)?.label || code;

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

const itemMissingFields = (item) => {
    const missing = [];
    const name = item.product_name || item.requested_product_name;
    const quantity = Number(item.quantity);
    const unitCost = Number(item.estimated_unit_cost);

    if (!hasText(name)) missing.push("item name");
    if (!hasText(item.specification)) missing.push("specification");
    if (!hasText(item.reason)) missing.push("purpose / justification");
    if (!Number.isFinite(quantity) || quantity <= 0) missing.push("positive quantity");
    if (!hasText(item.unit)) missing.push("unit");
    if (!Number.isFinite(unitCost) || unitCost < 0) missing.push("non-negative estimated unit cost");

    return missing;
};

const errorMessage = (error) => {
    const data = error?.response?.data;

    if (data?.error_code === "AUTHORITATIVE_GUIDANCE_UNAVAILABLE") {
        return data.message || "Authoritative RA 12009 classification guidance is unavailable. Contact Procurement Staff before retrying.";
    }

    if (Array.isArray(data?.incomplete_items) && data.incomplete_items.length) {
        return data.incomplete_items
            .map((entry) => `Item ${entry.item}: ${(entry.missing || []).join(", ")}`)
            .join("; ");
    }

    if (data?.field === "proposed_procurement_classification") {
        return "Select a proposed Procurement Classification before analysis.";
    }
    if (data?.field === "project_description") {
        return "Add a project description before analysis.";
    }

    return data?.message || data?.detail || "AI analysis failed. Your PPMP and previous recommendation were not changed.";
};

export default function PPMPProcurementClassification({
    ppmp,
    editable,
    locallyOutdated = false,
    onPPMPUpdate,
    onInputChanged,
    onAnalysisSuccess,
}) {
    const [pendingProposal, setPendingProposal] = useState(null);
    const [savingProposal, setSavingProposal] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState("");
    const { showAlert } = useAlert();

    const selectedProposal = pendingProposal ?? ppmp.proposed_procurement_classification ?? "";
    const items = useMemo(
        () => Array.isArray(ppmp.items) ? ppmp.items : [],
        [ppmp.items]
    );
    const incompleteItems = useMemo(
        () => items.map((item, index) => ({ index: index + 1, missing: itemMissingFields(item) }))
            .filter((entry) => entry.missing.length > 0),
        [items]
    );
    const missingDescription = !hasText(ppmp.project_description);
    const hasRecommendation = Boolean(ppmp.ai_procurement_classification);
    const isOutdated = hasRecommendation && (
        locallyOutdated || ppmp.procurement_classification_status === "OUTDATED"
    );
    const status = isOutdated ? "OUTDATED" : ppmp.procurement_classification_status || "NOT_ANALYZED";
    const canAnalyze = editable
        && !savingProposal
        && !analyzing
        && Boolean(selectedProposal)
        && !missingDescription
        && items.length > 0
        && incompleteItems.length === 0;

    const handleProposalChange = async (event) => {
        const nextValue = event.target.value;
        const previousValue = ppmp.proposed_procurement_classification || "";
        setAnalysisError("");

        if (!nextValue || nextValue === previousValue) {
            setPendingProposal(null);
            return;
        }

        setPendingProposal(nextValue);
        setSavingProposal(true);
        try {
            const response = await setPPMPProposedProcurementClassification(ppmp.id, nextValue);
            const updatedPPMP = response.data?.data;
            if (!updatedPPMP) throw new Error("The server did not return the updated PPMP.");

            onPPMPUpdate(updatedPPMP);
            setPendingProposal(null);
            if (hasRecommendation) onInputChanged();
        } catch (error) {
            setPendingProposal(null);
            const message = errorMessage(error);
            setAnalysisError(message);
            showAlert({ type: "error", title: "Unable to Save Classification", message });
        } finally {
            setSavingProposal(false);
        }
    };

    const handleAnalyze = async () => {
        setAnalysisError("");
        if (!selectedProposal) {
            setAnalysisError("Select a proposed Procurement Classification before analysis.");
            return;
        }
        if (missingDescription) {
            setAnalysisError("Add a project description before analysis.");
            return;
        }
        if (!items.length) {
            setAnalysisError("Add at least one PPMP item before analysis.");
            return;
        }
        if (incompleteItems.length) {
            setAnalysisError("Complete the required information for every PPMP item before analysis.");
            return;
        }

        setAnalyzing(true);
        try {
            const response = await analyzePPMPProcurementClassification(ppmp.id);
            const updatedPPMP = response.data?.data;
            if (!updatedPPMP) throw new Error("The server did not return the analysis result.");

            onPPMPUpdate(updatedPPMP);
            onAnalysisSuccess();
            showAlert({
                type: "success",
                title: "AI Analysis Complete",
                message: "The recommendation is ready for Procurement Staff review. It has not been approved.",
            });
        } catch (error) {
            const message = errorMessage(error);
            setAnalysisError(message);
            showAlert({ type: "error", title: "AI Analysis Unavailable", message });
        } finally {
            setAnalyzing(false);
        }
    };

    const proposalLabel = labelFor(ppmp.proposed_procurement_classification || selectedProposal);
    const recommendationLabel = labelFor(ppmp.ai_procurement_classification);
    const finalLabel = labelFor(ppmp.final_procurement_classification);
    const differsFromProposal = hasRecommendation
        && ppmp.proposed_procurement_classification
        && ppmp.proposed_procurement_classification !== ppmp.ai_procurement_classification;

    const statusTone = status === "APPROVED"
        ? { foreground: "#26734D", background: "#E8F5E9", border: "#B7DCC3" }
        : status === "OUTDATED" || status === "REJECTED" || status === "MANUAL_REVIEW"
            ? { foreground: "#8B0000", background: "#FBE7E7", border: "#E6B8B8" }
            : { foreground: "#8A5A00", background: "#FFF3CD", border: "#E6D58A" };

    return (
        <div className="col-12">
            <section
                aria-labelledby={`procurement-classification-${ppmp.id}`}
                className="rounded-3 p-3 p-md-4"
                style={{ border: "1px solid #E5E1DC", backgroundColor: "#FFFCFC" }}
            >
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                        <h5
                            id={`procurement-classification-${ppmp.id}`}
                            className="mb-1 fw-bold"
                            style={{ color: "var(--brand-primary)", fontSize: "1rem" }}
                        >
                            Procurement Classification
                        </h5>
                        <p className="mb-0 small text-muted">
                            This is your proposed project-level classification. Procurement Staff make the final decision.
                        </p>
                    </div>
                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{ color: statusTone.foreground, backgroundColor: statusTone.background, border: `1px solid ${statusTone.border}` }}
                    >
                        {STATUS_LABELS[status] || status}
                    </span>
                </div>

                <div className="row g-3 align-items-end">
                    <div className="col-12 col-lg-7">
                        <label htmlFor={`classification-proposal-${ppmp.id}`} className="form-label fw-semibold mb-1">
                            Department’s proposed classification
                        </label>
                        <select
                            id={`classification-proposal-${ppmp.id}`}
                            className="form-select"
                            value={selectedProposal}
                            onChange={handleProposalChange}
                            disabled={!editable || savingProposal || analyzing}
                            aria-describedby={`classification-help-${ppmp.id}`}
                        >
                            <option value="">Select a classification</option>
                            {OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                        <div id={`classification-help-${ppmp.id}`} className="form-text">
                            {editable
                                ? "Select the classification that best reflects the project’s primary purpose and deliverables."
                                : "This PPMP is no longer editable."}
                        </div>
                    </div>

                    <div className="col-12 col-lg-5">
                        <button
                            type="button"
                            className="btn d-inline-flex align-items-center justify-content-center gap-2 w-100"
                            onClick={handleAnalyze}
                            disabled={!canAnalyze}
                            style={{
                                minHeight: 42,
                                backgroundColor: canAnalyze ? "var(--brand-primary)" : "#B8A0A2",
                                color: "var(--brand-primary-foreground)",
                                border: "1px solid var(--brand-primary-border)",
                                cursor: canAnalyze ? "pointer" : "not-allowed",
                            }}
                        >
                            {analyzing ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                    Analyzing…
                                </>
                            ) : (
                                <><Sparkles size={16} /> Analyze with AI</>
                            )}
                        </button>
                    </div>
                </div>

                <div className="small mt-3" style={{ color: "#6B7280" }}>
                    {!editable && "This PPMP is no longer editable. "}
                    {editable && !selectedProposal && "Select a proposed classification to enable analysis. "}
                    {editable && missingDescription && "A project description is required. "}
                    {editable && !items.length && "Add at least one PPMP item before analysis. "}
                    {editable && items.length > 0 && incompleteItems.length > 0 && (
                        <span>
                            Complete all PPMP items before analysis. Missing information: {incompleteItems.map((item) =>
                                `Item ${item.index} (${item.missing.join(", ")})`
                            ).join("; ")}.
                        </span>
                    )}
                </div>

                {analysisError && (
                    <div className="alert alert-danger d-flex align-items-start gap-2 py-2 mt-3 mb-0" role="alert">
                        <AlertTriangle size={18} className="flex-shrink-0 mt-1" />
                        <span>{analysisError}</span>
                    </div>
                )}

                {hasRecommendation ? (
                    <div className="mt-4 pt-3" style={{ borderTop: "1px solid #E5E1DC" }}>
                        {isOutdated && (
                            <div className="alert alert-warning d-flex align-items-start gap-2 py-2" role="status">
                                <AlertTriangle size={18} className="flex-shrink-0 mt-1" />
                                <span>This recommendation may no longer match the current PPMP information. Reanalyze before relying on it.</span>
                            </div>
                        )}

                        <div className="row g-3">
                            <div className="col-12 col-md-6">
                                <div className="small text-uppercase fw-bold text-muted mb-1">Department proposal</div>
                                <div className="fw-semibold">{proposalLabel || "Not selected"}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="small text-uppercase fw-bold text-muted mb-1">
                                    AI recommendation{isOutdated ? " (outdated)" : ""}
                                </div>
                                <div
                                    className="fw-semibold"
                                    style={{
                                        color: differsFromProposal ? "var(--brand-primary)" : "#1A1A1A",
                                        backgroundColor: differsFromProposal && !isOutdated ? "#FBE7E7" : "transparent",
                                        borderRadius: 6,
                                        padding: differsFromProposal && !isOutdated ? "4px 8px" : 0,
                                        display: "inline-block",
                                    }}
                                >
                                    {recommendationLabel}
                                    {differsFromProposal && !isOutdated && <span className="small ms-2">Differs from proposal</span>}
                                </div>
                            </div>

                            {ppmp.procurement_classification_confidence !== null
                                && ppmp.procurement_classification_confidence !== undefined && (
                                    <div className="col-12 col-sm-6 col-lg-4">
                                        <div className="small text-uppercase fw-bold text-muted mb-1">AI confidence</div>
                                        <div className="fw-semibold">{Number(ppmp.procurement_classification_confidence).toLocaleString(undefined, { maximumFractionDigits: 2 })}%</div>
                                    </div>
                                )}

                            {ppmp.procurement_classification_analyzed_at && (
                                <div className="col-12 col-sm-6 col-lg-8">
                                    <div className="small text-uppercase fw-bold text-muted mb-1">Analyzed</div>
                                    <div className="d-flex align-items-center gap-2 fw-semibold">
                                        <Clock3 size={15} />
                                        {new Date(ppmp.procurement_classification_analyzed_at).toLocaleString()}
                                    </div>
                                </div>
                            )}

                            {ppmp.procurement_classification_reasoning && (
                                <div className="col-12">
                                    <div className="small text-uppercase fw-bold text-muted mb-1">AI reasoning</div>
                                    <p className="mb-0" style={{ lineHeight: 1.6 }}>
                                        {ppmp.procurement_classification_reasoning}
                                    </p>
                                </div>
                            )}

                            {status === "APPROVED" && ppmp.final_procurement_classification && !isOutdated && (
                                <div className="col-12">
                                    <div className="rounded-2 p-3 d-flex align-items-start gap-2" style={{ backgroundColor: "#E8F5E9", border: "1px solid #B7DCC3" }}>
                                        <CheckCircle2 size={18} style={{ color: "#26734D" }} className="flex-shrink-0 mt-1" />
                                        <div>
                                            <div className="small text-uppercase fw-bold" style={{ color: "#26734D" }}>Final classification</div>
                                            <div className="fw-semibold">{finalLabel}</div>
                                            <div className="small text-muted">Finalized by Procurement Staff. Department Heads cannot approve this recommendation.</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="small text-muted mt-3 d-flex align-items-center gap-2">
                        <Clock3 size={15} /> No AI recommendation is available yet.
                    </div>
                )}

                {status === "MANUAL_REVIEW" && !isOutdated && (
                    <div className="small mt-3 d-flex align-items-start gap-2" style={{ color: "#8B0000" }}>
                        <AlertTriangle size={16} className="flex-shrink-0 mt-1" />
                        Confidence is below the automatic confirmation threshold or the recommendation needs manual review. Procurement Staff must resolve it.
                    </div>
                )}
            </section>
        </div>
    );
}

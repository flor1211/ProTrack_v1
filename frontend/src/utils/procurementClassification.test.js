import assert from "node:assert/strict";
import test from "node:test";

import {
    getClassificationReviewActions,
    getProcurementClassificationListState,
} from "./procurementClassification.js";

const currentRecommendation = (overrides = {}) => ({
    ai_procurement_classification: "GOODS",
    procurement_classification_confidence: 70,
    procurement_classification_status: "PENDING_REVIEW",
    procurement_classification_recommendation_validity: "CURRENT",
    procurement_classification_is_current: true,
    procurement_classification_analysis_in_progress: false,
    procurement_classification_review_eligible: true,
    ...overrides,
});

test("AI confirmation is available at exactly 70 percent for a current eligible recommendation", () => {
    const actions = getClassificationReviewActions(currentRecommendation());
    assert.equal(actions.canConfirmAI, true);
    assert.equal(actions.canManuallyAssign, true);
});

test("low-confidence current recommendations allow manual selection only", () => {
    const actions = getClassificationReviewActions(currentRecommendation({
        procurement_classification_confidence: 69.99,
    }));
    assert.equal(actions.canConfirmAI, false);
    assert.equal(actions.canManuallyAssign, true);
});

test("both review actions are disabled while analysis is in progress", () => {
    const actions = getClassificationReviewActions(currentRecommendation({
        procurement_classification_analysis_in_progress: true,
    }));
    assert.equal(actions.canConfirmAI, false);
    assert.equal(actions.canManuallyAssign, false);
});

test("outdated and superseded recommendations cannot be reviewed", () => {
    for (const validity of ["OUTDATED", "SUPERSEDED"]) {
        const actions = getClassificationReviewActions(currentRecommendation({
            procurement_classification_recommendation_validity: validity,
            procurement_classification_is_current: false,
            procurement_classification_review_eligible: false,
        }));
        assert.equal(actions.canConfirmAI, false);
        assert.equal(actions.canManuallyAssign, false);
    }
});

test("manual selection is not enabled without backend review eligibility", () => {
    const actions = getClassificationReviewActions(currentRecommendation({
        procurement_classification_review_eligible: false,
    }));
    assert.equal(actions.canManuallyAssign, false);
});

test("approved final classification takes precedence over the AI recommendation", () => {
    const state = getProcurementClassificationListState(currentRecommendation({
        procurement_classification_status: "APPROVED",
        final_procurement_classification: "CONSULTING_SERVICES",
    }));
    assert.equal(state.label, "Consulting Services");
    assert.equal(state.tone, "success");
});

test("list distinguishes rejected, outdated, pending, and unreviewed recommendations", () => {
    assert.equal(getProcurementClassificationListState(currentRecommendation({
        procurement_classification_status: "REJECTED",
    })).label, "Rejected");
    assert.equal(getProcurementClassificationListState(currentRecommendation({
        procurement_classification_recommendation_validity: "OUTDATED",
        procurement_classification_is_current: false,
        procurement_classification_review_eligible: false,
    })).label, "Needs Reanalysis");
    assert.equal(getProcurementClassificationListState({}).label, "Pending");
    assert.equal(getProcurementClassificationListState({
        proposed_procurement_classification: "GOODS",
        procurement_classification_status: "NOT_ANALYZED",
    }).label, "Awaiting AI Analysis");
    assert.equal(getProcurementClassificationListState(currentRecommendation()).label, "For Review");
});

test("list shows Analyzing during an active analysis unless a current approved final exists", () => {
    assert.equal(getProcurementClassificationListState(currentRecommendation({
        procurement_classification_analysis_in_progress: true,
    })).label, "Analyzing");
    assert.equal(getProcurementClassificationListState(currentRecommendation({
        procurement_classification_status: "APPROVED",
        final_procurement_classification: "GOODS",
        procurement_classification_analysis_in_progress: true,
    })).label, "Goods");
});

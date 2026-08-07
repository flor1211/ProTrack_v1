import { Fragment } from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import BACLayout from "../../layouts/BACLayout";

import RecommendPRModal from "../../components/bac/modals/RecommendPRModal";
import ReturnPRModal from "../../components/bac/modals/ReturnPRModal";
import RejectPRModal from "../../components/bac/modals/RejectPRModal";

import { getComplianceAssessment } from "../../services/complianceService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const statusStyles = {
    BAC_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    BAC_RECOMMENDED: { bg: "#E6F4EA", color: "#1E7E34" },
    BAC_REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
    BAC_RETURNED: { bg: "#E7F1FF", color: "#0D6EFD" },
};

const complianceStyles = {
    COMPLIANT: { bg: "#E6F4EA", color: "#1E7E34" },
    REVIEW_REQUIRED: { bg: "#FFF3CD", color: "#8A6D00" },
    MANUAL_REVIEW: { bg: "#E7F1FF", color: "#0D6EFD" },
};

const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        style={{
            background: "none",
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
        }}
    >
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2L2 8L8 14" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

// Chevron icon for the "View AI Explanation" toggle — rotates when open
const ChevronIcon = ({ open }) => (
    <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
        }}
    >
        <path d="M2 4L6 8L10 4" stroke={CRIMSON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const ComplianceAssessment = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [assessment, setAssessment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showRecommendModal, setShowRecommendModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

    // Controls which item explanations are open — keyed by uid
    const [openItems, setOpenItems] = useState({});

    const toggleItem = (uid) => {
        setOpenItems((prev) => ({ ...prev, [uid]: !prev[uid] }));
    };

    useEffect(() => {
        loadAssessment();
    }, []);

    const loadAssessment = async () => {
        try {
            const response = await getComplianceAssessment(id);
            setAssessment(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <BACLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: INK, fontFamily }}>
                            AI Procurement Compliance Assessment
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Review AI recommendations before making a BAC decision.
                        </p>
                    </div>
                </div>
                <div className="border rounded">
                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            style={{ color: CRIMSON }}
                        />
                        <p className="mt-3 mb-0" style={{ fontFamily }}>
                            Generating AI Assessment...
                        </p>
                    </div>
                </div>
            </BACLayout>
        );
    }

    if (!assessment) {
        return (
            <BACLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: INK, fontFamily }}>
                            AI Procurement Compliance Assessment
                        </h4>
                    </div>
                </div>
                <div
                    className="rounded p-3"
                    style={{ backgroundColor: "#FBE7E7", color: CRIMSON, border: "1px solid #f0d6d6", fontFamily }}
                >
                    Unable to load assessment.
                </div>
            </BACLayout>
        );
    }

    const pr = assessment.purchase_request;
    const summary = assessment.summary;
    const items = assessment.items;
    const findings = assessment.findings;
    const decisionSupport = assessment.decision_support;

    const getStatusBadge = (status) => {

        const style = statusStyles[status] || { bg: "#EAEAEA", color: "#555555" };

        const label =
            status === "BAC_REVIEW" ? "Waiting for Review" :
                status === "BAC_RECOMMENDED" ? "Recommended" :
                    status === "BAC_REJECTED" ? "Rejected" :
                        status === "BAC_RETURNED" ? "Returned" :
                            status.replaceAll("_", " ");

        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    fontFamily,
                }}
            >
                {label}
            </span>
        );
    };

    const getComplianceBadge = (status) => {
        const style = complianceStyles[status] || { bg: "#FBE7E7", color: CRIMSON };
        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    fontFamily,
                }}
            >
                {status.replaceAll("_", " ")}
            </span>
        );
    };

    const confidenceBarColor = (confidence) =>
        confidence >= 90 ? "#1E7E34" :
            confidence >= 75 ? "#8A6D00" :
                CRIMSON;

    const riskColor =
        summary.overall_risk === "LOW" ? "#1E7E34" :
            summary.overall_risk === "MEDIUM" ? "#8A6D00" :
                CRIMSON;

    const confidenceColor = confidenceBarColor(summary.average_confidence);

    const recommendationColor =
        summary.bac_recommendation === "RECOMMEND" ? "#1E7E34" : "#8B0000";

    const advisoryLabels = {
        RECOMMENDED_APPROVAL: "Recommended for Approval",
        RECOMMENDED_REJECTION: "Recommended for Rejection",
        MANUAL_REVIEW: "Manual Review Required",
    };

    const advisoryText = advisoryLabels[decisionSupport.bac_advisory.recommendation] ?? decisionSupport.bac_advisory.recommendation;

    return (
        <BACLayout>

            {/* Header with back button beside title/subtitle */}
            <div className="d-flex align-items-center gap-3 mb-4">
                <BackButton onClick={() => navigate(-1)} />
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: INK, fontFamily }}>
                        AI Procurement Compliance Assessment
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        Review AI recommendations before making a BAC decision.
                    </p>
                </div>
            </div>

            <div className="row g-3">
                <div className="col-md-12">
                    <div className="border rounded mb-3 h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold" style={{ fontFamily }}>Purchase Request Information</span>
                        </div>
                        <div className="p-4" style={{ fontFamily }}>
                            <div className="row g-4">
                                <div className="col-md-3">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        PR Number
                                    </div>
                                    <div>
                                        {pr.pr_number}
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        Department
                                    </div>
                                    <div className="fw-semibold">
                                        {pr.department}
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        Status
                                    </div>
                                    <div>
                                        {getStatusBadge(pr.status)}
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        Total Amount
                                    </div>
                                    <div className="fw-bold" style={{ fontSize: "1.1rem", color: CRIMSON }}>
                                        ₱{Number(pr.amount).toLocaleString()}
                                    </div>
                                </div>
                                <div className="col-md-12">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        Purpose
                                    </div>
                                    <div className="fw-semibold">
                                        {pr.purpose}
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        Approved By
                                    </div>
                                    <div className="fw-semibold">
                                        {pr.approved_by ?? "-"}
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                        Approved Date
                                    </div>
                                    <div className="fw-semibold">
                                        {pr.approved_at
                                            ? new Date(
                                                pr.approved_at
                                            ).toLocaleString()
                                            : "-"}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* <div className="col-md-6">
                    <div className="border rounded mb-3 h-100">
                        <div
                            className="d-flex justify-content-between align-items-center px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold" style={{ fontFamily }}>AI Compliance Summary</span>
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{ backgroundColor: "#E6F4EA", color: "#1E7E34", fontWeight: 600, fontSize: "0.75rem", fontFamily }}
                            >
                                AI Analysis Complete
                            </span>
                        </div>
                        <div className="p-4" style={{ fontFamily }}>
                            <div className="row g-3">

                                <div className="col-6">
                                    <div className="rounded-3 h-100 text-center py-3" style={{ border: `1px solid ${BORDER}` }}>
                                        <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                            Overall Risk
                                        </div>
                                        <h3 className="fw-bold mb-0" style={{ color: riskColor }}>
                                            {summary.overall_risk}
                                        </h3>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="rounded-3 h-100 text-center py-3" style={{ border: `1px solid ${BORDER}` }}>
                                        <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                            Average Confidence
                                        </div>
                                        <h3 className="fw-bold mb-0" style={{ color: confidenceColor }}>
                                            {summary.average_confidence}%
                                        </h3>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="rounded-3 h-100 text-center py-3" style={{ border: `1px solid ${BORDER}` }}>
                                        <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                            Recommended Method
                                        </div>
                                        <h5 className="fw-bold mt-2 mb-0" style={{ color: "#000000" }}>
                                            {summary.recommended_method}
                                        </h5>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="rounded-3 h-100 text-center py-3" style={{ border: `1px solid ${BORDER}` }}>
                                        <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: MUTED }}>
                                            AI Recommendation
                                        </div>
                                        <h5 className="fw-bold mt-2 mb-0" style={{ color: recommendationColor }}>
                                            {summary.bac_recommendation}
                                        </h5>
                                    </div>
                                </div>
                            </div>
                            <hr />
                            <div className="row text-center">
                                <div className="col-md-4">
                                    <h4 className="fw-bold mb-0" style={{ color: "#1E7E34" }}>
                                        {summary.compliant_items}
                                    </h4>
                                    <small className="text-muted">
                                        Compliant Items
                                    </small>
                                </div>
                                <div className="col-md-4">
                                    <h4 className="fw-bold mb-0" style={{ color: CRIMSON }}>
                                        {summary.non_compliant_items}
                                    </h4>
                                    <small className="text-muted">
                                        Non-Compliant Items
                                    </small>
                                </div>
                                <div className="col-md-4">
                                    <h4 className="fw-bold mb-0" style={{ color: INK }}>
                                        {summary.total_items}
                                    </h4>
                                    <small className="text-muted">
                                        Total Items Analyzed
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> */}
            </div>

            {/* AI Result */}
            <div className="border rounded mt-4 mb-4">

                <div
                    className="px-4 py-4"
                    style={{
                        background: `linear-gradient(135deg, ${CRIMSON}, #B22222)`,
                        color: "white",
                        borderRadius: "0.375rem 0.375rem 0 0",
                    }}
                >

                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <div
                                className="fw-bold"
                                style={{
                                    fontSize: "1.15rem",
                                    letterSpacing: "0.3px"
                                }}
                            >
                                🤖 AI Procurement Decision Support
                            </div>

                            <small
                                style={{
                                    opacity: 0.9
                                }}
                            >
                                Generated by ProTrack AI Decision Support Engine
                            </small>

                        </div>

                        <div className="text-end">

                            <div className="fw-bold"
                                style={{
                                    fontSize: "0.75rem",
                                    opacity: .8
                                }}
                            >
                                STATUS
                            </div>

                            <span
                                className="badge bg-success"
                            >
                                Completed
                            </span>
                        </div>
                    </div>
                </div>

                <div className="p-4">

                    {/* Hero Metrics */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div
                                className="border rounded-3 p-4 h-100 text-center"
                                style={{
                                    background: "#F8FFF9"
                                }}
                            >

                                <div className="text-muted small mb-2">
                                    Overall Risk
                                </div>

                                <h2
                                    className="fw-bold text-success mb-0"
                                >
                                    {decisionSupport.risk_assessment.overall_risk}
                                </h2>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div
                                className="border rounded-3 p-4 h-100 text-center"
                                style={{
                                    background: "#FFFDF5"
                                }}
                            >

                                <div className="text-muted small mb-2">
                                    AI Confidence
                                </div>

                                <h2
                                    className="fw-bold mb-0"
                                    style={{ color: "#D97706" }}
                                >
                                    {decisionSupport.risk_assessment.average_confidence}%
                                </h2>
                            </div>
                        </div>

                        <div className="col-md-4">

                            <div
                                className="border rounded-3 p-4 h-100 text-center"
                                style={{
                                    background: "#F5F8FF"
                                }}
                            >

                                <div className="text-muted small mb-2">
                                    Non-Compliant Items
                                </div>

                                <h2
                                    className="fw-bold text-primary mb-0"
                                >
                                    {decisionSupport.risk_assessment.non_compliant_items}
                                </h2>

                            </div>

                        </div>

                    </div>

                    {/* Procurement Method */}
                    <div
                        className="rounded-4 p-4 mb-4"
                        style={{
                            background: "linear-gradient(135deg, #FFF8F8, #FFFFFF)",
                            border: `2px solid ${CRIMSON}20`
                        }}
                    >

                        <div className="d-flex justify-content-between align-items-center">

                            <div>

                                <div
                                    className="text-uppercase small fw-semibold text-muted mb-2"
                                >
                                    Recommended Procurement Method
                                </div>

                                <h1
                                    className="fw-bold mb-1"
                                    style={{
                                        color: CRIMSON,
                                        fontSize: "2.2rem"
                                    }}
                                >
                                    {decisionSupport.procurement_method.recommended_method}
                                </h1>

                                <p
                                    className="text-muted mb-0"
                                >
                                    {decisionSupport.procurement_method.reason}
                                </p>

                            </div>

                            <div className="text-end">

                                <div
                                    className="badge px-3 py-2"
                                    style={{
                                        background: `${CRIMSON}15`,
                                        color: CRIMSON,
                                        fontSize: ".85rem"
                                    }}
                                >
                                    AI Recommended
                                </div>

                            </div>

                        </div>

                    </div>

                    <hr />

                    {/* Procurement Rule */}

                    <div className="mb-4">

                        <div className="text-uppercase small fw-bold text-muted mb-3">
                            Procurement Rule Requirements
                        </div>

                        <div className="row">

                            <div className="col-md-4">

                                ✔ BAC Review

                                <br />

                                <strong>

                                    {
                                        decisionSupport.procurement_rule.requires_bac
                                            ? "Required"
                                            : "Not Required"
                                    }

                                </strong>

                            </div>

                            <div className="col-md-4">

                                ✔ Public Posting

                                <br />

                                <strong>
                                    {
                                        decisionSupport.procurement_rule.require_public_posting
                                            ? "Required"
                                            : "Not Required"
                                    }

                                </strong>

                            </div>

                            <div className="col-md-4">
                                ✔ Bid Security
                                <br />
                                <strong>

                                    {
                                        decisionSupport.procurement_rule.requires_bid_security
                                            ? "Required"
                                            : "Not Required"
                                    }

                                </strong>

                            </div>

                        </div>

                    </div>

                    <hr />

                    {/* BAC Advisory */}
                    <div className="mb-4">

                        <div className="text-uppercase small fw-bold text-muted mb-1">
                            BAC Advisory
                        </div>

                        <h5
                            className="fw-bold"
                            style={{ color: "#1E7E34" }}
                        >
                            {advisoryText}
                        </h5>

                        <p className="mb-0 text-muted">
                            {decisionSupport.bac_advisory.reason}
                        </p>

                    </div>

                    <hr />

                    {/* Executive Summary */}
                    <div>
                        <div className="text-uppercase small fw-bold text-muted mb-2">
                            Executive Summary
                        </div>

                        <div
                            className="border rounded p-3"
                            style={{
                                background: "#FAFAFA"
                            }}
                        >
                            {decisionSupport.executive_summary}
                        </div>

                    </div>

                </div>

            </div>

            {/* Item Compliance Analysis */}
            <div className="border rounded mt-4 mb-4">
                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ fontFamily }}>Item Compliance Analysis</span>
                </div>
                <div className="table-responsive pb-2">
                    <table className="table align-middle mb-0" style={{ fontFamily }}>
                        <thead>
                            <tr style={{ backgroundColor: CRIMSON }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON }}>Item</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Procurement Category</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Item Category</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>Budget Object</th>
                                <th width="180" className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>
                                    Confidence
                                </th>
                                <th className="text-uppercase small fw-semibold py-3 pe-3 text-white" style={{ backgroundColor: CRIMSON }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => {
                                const uid = `${item.id ?? "item"}-${index}`;
                                const isOpen = !!openItems[uid];
                                const isLast = index === items.length - 1;

                                return (
                                    <Fragment key={uid}>
                                        <tr>
                                            <td className="ps-3" style={{ borderBottom: "none" }}>
                                                <div className="fw-semibold">
                                                    {item.item}
                                                </div>
                                                <small className="text-muted">
                                                    Qty: {item.quantity} {item.unit}
                                                </small>
                                            </td>
                                            <td style={{ borderBottom: "none" }}>
                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={{ backgroundColor: "#E7F1FF", color: "#0D6EFD", fontWeight: 600, fontSize: "0.75rem" }}
                                                >
                                                    {item.procurement_category}
                                                </span>
                                            </td>
                                            <td style={{ borderBottom: "none" }}>
                                                {item.item_category}
                                            </td>
                                            <td style={{ borderBottom: "none" }}>
                                                {item.budget_object}
                                            </td>
                                            <td style={{ borderBottom: "none" }}>
                                                <div
                                                    className="progress"
                                                    style={{ height: 22 }}
                                                >
                                                    <div
                                                        className="progress-bar"
                                                        style={{
                                                            width: `${item.confidence}%`,
                                                            backgroundColor: confidenceBarColor(item.confidence),
                                                        }}
                                                    >
                                                        {item.confidence}%
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="pe-3" style={{ borderBottom: "none" }}>
                                                {getComplianceBadge(item.compliance_status)}
                                            </td>
                                        </tr>
                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="p-0 border-0"
                                                style={{
                                                    borderBottom: isLast ? "none" : "2px solid #F0F0F0",
                                                }}
                                            >

                                                <div>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleItem(uid)}
                                                        className="d-flex align-items-center justify-content-between border-0 bg-transparent"
                                                        style={{
                                                            width: "100%",
                                                            padding: "0.6rem 1rem",
                                                        }}
                                                    >
                                                        <span style={{ color: CRIMSON, fontWeight: 600, fontSize: "0.85rem", fontFamily }}>
                                                            View AI Explanation
                                                        </span>
                                                        <ChevronIcon open={isOpen} />
                                                    </button>

                                                    <div style={{ borderBottom: "1px solid #EEEEEE" }} />

                                                    {isOpen && (
                                                        <div className="px-3 pb-3 pt-2">

                                                            <div className="row">

                                                                <div className="col-md-8">

                                                                    <p className="mb-0" style={{ fontSize: "0.9rem" }}>
                                                                        {item.reasoning}
                                                                    </p>

                                                                </div>

                                                                <div className="col-md-4">

                                                                    <div className="border rounded-3" style={{ backgroundColor: "#FAFAFA" }}>

                                                                        <div className="p-3">

                                                                            <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                                                                                Confidence
                                                                            </div>

                                                                            <h4
                                                                                className="fw-bold"
                                                                                style={{ color: confidenceBarColor(item.confidence) }}
                                                                            >
                                                                                {item.confidence}%
                                                                            </h4>

                                                                            <hr />

                                                                            <div className="text-uppercase small fw-bold text-muted mb-2" style={{ letterSpacing: "0.5px" }}>
                                                                                Compliance
                                                                            </div>

                                                                            {getComplianceBadge(item.compliance_status)}

                                                                        </div>

                                                                    </div>

                                                                </div>

                                                            </div>

                                                            {item.notes && (
                                                                <div
                                                                    className="rounded p-3 mt-3 mb-0"
                                                                    style={{ backgroundColor: "#FFF3CD", color: "#8A6D00", fontSize: "0.9rem" }}
                                                                >
                                                                    <strong>Compliance Notes</strong>
                                                                    <br />
                                                                    {item.notes}
                                                                </div>
                                                            )}

                                                        </div>
                                                    )}

                                                </div>

                                            </td>

                                        </tr>
                                    </Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* AI Findings */}
            <div className="border rounded mb-4">
                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ fontFamily }}>AI Findings</span>
                </div>
                <div className="p-4" style={{ fontFamily }}>
                    {
                        findings.length === 0 ? (
                            <div
                                className="d-flex align-items-start gap-3 rounded-3 p-3 mb-0"
                                style={{ backgroundColor: "#F3FAF5", border: "1px solid #cdeed9" }}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                                    <circle cx="12" cy="12" r="9" stroke="#1E7E34" strokeWidth="1.7" />
                                    <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#1E7E34" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <div>
                                    <div className="fw-bold mb-1" style={{ color: "#1E7E34", fontSize: "0.95rem" }}>
                                        No Compliance Issues Detected
                                    </div>
                                    <p className="mb-0" style={{ fontSize: "0.9rem", color: "#3f5f49" }}>
                                        The AI analysis found no procurement compliance
                                        issues. All items were successfully categorized,
                                        matched with the appropriate budget object,
                                        and are consistent with the approved APP.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div
                                className="d-flex align-items-start gap-3 rounded-3 p-3 mb-0"
                                style={{ backgroundColor: "#FFFBEF", border: "1px solid #f2e2ad" }}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                                    <path d="M12 3l9 16H3l9-16z" stroke="#8A6D00" strokeWidth="1.7" strokeLinejoin="round" />
                                    <path d="M12 10v4" stroke="#8A6D00" strokeWidth="1.8" strokeLinecap="round" />
                                    <circle cx="12" cy="17" r="0.9" fill="#8A6D00" />
                                </svg>
                                <div>
                                    <div className="fw-bold mb-2" style={{ color: "#8A6D00", fontSize: "0.95rem" }}>
                                        Issues Requiring BAC Attention
                                    </div>
                                    <ul className="mb-0 ps-3" style={{ fontSize: "0.9rem", color: "#6b5400" }}>
                                        {
                                            findings.map((finding, index) => (
                                                <li key={index} className="mb-1">
                                                    {finding}
                                                </li>
                                            ))
                                        }
                                    </ul>
                                </div>
                            </div>
                        )
                    }
                </div>
            </div>

            {/* Decision Support Notice */}
            <div className="border rounded mb-4">
                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ fontFamily }}>Decision Support Notice</span>
                </div>
                <div className="p-4" style={{ fontFamily }}>

                    <p className="mb-2" style={{ fontSize: "0.9rem" }}>
                        This assessment was generated using the{" "}
                        <strong>AI Decision Support Module</strong> of ProTrack.
                    </p>

                    <p className="mb-3" style={{ fontSize: "0.9rem" }}>
                        The AI analyzed the submitted Purchase Request
                        using procurement categorization, budget classification,
                        procurement rules, and confidence scoring.
                    </p>

                    <div
                        className="d-flex align-items-start gap-3 rounded-3 p-3 mb-0"
                        style={{ backgroundColor: "#F0F6FF", border: "1px solid #cfe1fb" }}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                            <circle cx="12" cy="12" r="9" stroke="#0D6EFD" strokeWidth="1.7" />
                            <path d="M12 8v0.5M12 11v5" stroke="#0D6EFD" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                        <p className="mb-0" style={{ fontSize: "0.9rem", color: "#0D6EFD" }}>
                            <strong>Final procurement decisions remain the responsibility of the BAC.</strong>{" "}
                            The AI provides recommendations only and does not automatically
                            approve or reject procurement requests.
                        </p>
                    </div>

                </div>

            </div>

            {pr.status === "BAC_REVIEW" && (
                <div className="d-flex justify-content-end gap-2 mb-5">

                    <button
                        className="btn btn-outline-secondary px-4"
                        onClick={() => setShowReturnModal(true)}
                    >
                        Return
                    </button>

                    <button
                        className="btn px-4"
                        style={{ backgroundColor: CRIMSON, color: "#fff" }}
                        onClick={() => setShowRejectModal(true)}
                    >
                        Reject
                    </button>

                    <button
                        className="btn px-4"
                        style={{ backgroundColor: "#1E7E34", color: "#fff" }}
                        onClick={() => setShowRecommendModal(true)}
                    >
                        Recommend
                    </button>

                </div>
            )}

            <RecommendPRModal
                show={showRecommendModal}
                prId={id}
                onClose={() => setShowRecommendModal(false)}
                onSuccess={() =>
                    navigate("/bac/pr")
                }
            />

            <ReturnPRModal
                show={showReturnModal}
                prId={id}
                onClose={() => setShowReturnModal(false)}
                onSuccess={() =>
                    navigate("/bac/pr")
                }
            />

            <RejectPRModal
                show={showRejectModal}
                prId={id}
                onClose={() => setShowRejectModal(false)}
                onSuccess={() =>
                    navigate("/bac/pr")
                }
            />
        </BACLayout>
    );
};
export default ComplianceAssessment;
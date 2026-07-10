import { Fragment } from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import BACLayout from "../../layouts/BACLayout";
import BACPageHeader from "../../components/bac/BACPageHeader";

import RecommendPRModal from "../../components/bac/modals/RecommendPRModal";
import ReturnPRModal from "../../components/bac/modals/ReturnPRModal";
import RejectPRModal from "../../components/bac/modals/RejectPRModal";

import { getComplianceAssessment } from "../../services/complianceService";

const ComplianceAssessment = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [assessment, setAssessment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showRecommendModal, setShowRecommendModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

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
                <BACPageHeader
                    title="AI Procurement Compliance Assessment"
                    subtitle="Loading AI assessment..."
                />
                <div className="card border-0 shadow-sm">
                    <div className="card-body text-center py-5">
                        <div
                            className="spinner-border text-danger"
                        />
                        <p className="mt-3 mb-0">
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
                <BACPageHeader
                    title="AI Procurement Compliance Assessment"
                />
                <div className="alert alert-danger">
                    Unable to load assessment.
                </div>
            </BACLayout>
        );
    }

    const pr = assessment.purchase_request;
    const summary = assessment.summary;
    const items = assessment.items;
    const findings = assessment.findings;

    const getStatusBadge = (status) => {
        switch (status) {
            case "BAC_REVIEW":
                return (
                    <span className="badge bg-warning text-dark">
                        Waiting for Review
                    </span>
                );

            case "BAC_RECOMMENDED":
                return (
                    <span className="badge bg-success">
                        Recommended
                    </span>
                );

            case "BAC_REJECTED":
                return (
                    <span className="badge bg-danger">
                        Rejected
                    </span>
                );

            case "BAC_RETURNED":
                return (
                    <span className="badge bg-info text-dark">
                        Returned
                    </span>
                );

            default:
                return (
                    <span className="badge bg-secondary">
                        {status.replaceAll("_", " ")}
                    </span>
                );
        }
    };


    return (
        <BACLayout>
            <BACPageHeader
                title="AI Procurement Compliance Assessment"
                subtitle="Review AI recommendations before making a BAC decision."
            />

            <div className="row g-1">
                <div className="col-6">
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header bg-white">
                            <h5 className="mb-0 fw-bold">
                                Purchase Request Information
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="row g-4">
                                <div className="col-md-4">
                                    <small className="text-muted">
                                        PR Number
                                    </small>
                                    <h6 className="fw-semibold">
                                        {pr.pr_number}
                                    </h6>
                                </div>
                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Department
                                    </small>
                                    <h6 className="fw-semibold">
                                        {pr.department}
                                    </h6>
                                </div>
                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Status
                                    </small>
                                    <div>
                                        {getStatusBadge(pr.status)}
                                    </div>
                                </div>
                                <div className="col-md-8">
                                    <small className="text-muted">
                                        Purpose
                                    </small>
                                    <h6 className="fw-semibold">
                                        {pr.purpose}
                                    </h6>
                                </div>
                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Total Amount
                                    </small>
                                    <h5 className="text-danger fw-bold">
                                        ₱{Number(pr.amount).toLocaleString()}
                                    </h5>
                                </div>
                                <div className="col-md-6">
                                    <small className="text-muted">
                                        Approved By
                                    </small>
                                    <h6>
                                        {pr.approved_by ?? "-"}
                                    </h6>
                                </div>
                                <div className="col-md-6">
                                    <small className="text-muted">
                                        Approved Date
                                    </small>
                                    <h6>
                                        {pr.approved_at
                                            ? new Date(
                                                pr.approved_at
                                            ).toLocaleString()
                                            : "-"}
                                    </h6>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-6">
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header bg-white d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold">
                                AI Compliance Summary
                            </h5>
                            <span className="badge bg-success">
                                AI Analysis Complete
                            </span>
                        </div>
                        <div className="card-body">
                            <div className="row g-3">

                                <div className="col-6">
                                    <div className="card h-100 border-0 ">
                                        <div className="card-body text-center">
                                            <small className="text-muted">
                                                Overall Risk
                                            </small>
                                            <h3
                                                className={
                                                    summary.overall_risk === "LOW"
                                                        ? "text-success fw-bold"
                                                        : summary.overall_risk === "MEDIUM"
                                                            ? "text-warning fw-bold"
                                                            : "text-danger fw-bold"
                                                }
                                            >
                                                {summary.overall_risk}
                                            </h3>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="card h-100 border-0 ">
                                        <div className="card-body text-center">
                                            <small className="text-muted">
                                                Average Confidence
                                            </small>
                                            <h3 className="text-primary fw-bold">
                                                {summary.average_confidence}%
                                            </h3>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="card h-100 border-0 ">
                                        <div className="card-body text-center">
                                            <small className="text-muted">
                                                Recommended Method
                                            </small>
                                            <h5 className="fw-bold mt-2">
                                                {summary.recommended_method}
                                            </h5>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-6">
                                    <div className="card h-100 border-0 ">
                                        <div className="card-body text-center">
                                            <small className="text-muted">
                                                AI Recommendation
                                            </small>
                                            <h5
                                                className={
                                                    summary.bac_recommendation === "RECOMMEND"
                                                        ? "text-success fw-bold mt-2"
                                                        : "text-warning fw-bold mt-2"
                                                }
                                            >
                                                {summary.bac_recommendation}
                                            </h5>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <hr />
                            <div className="row text-center">
                                <div className="col-md-4">
                                    <h4 className="fw-bold text-success">
                                        {summary.compliant_items}
                                    </h4>
                                    <small className="text-muted">
                                        Compliant Items
                                    </small>
                                </div>
                                <div className="col-md-4">
                                    <h4 className="fw-bold text-danger">
                                        {summary.non_compliant_items}
                                    </h4>
                                    <small className="text-muted">
                                        Non-Compliant Items
                                    </small>
                                </div>
                                <div className="col-md-4">
                                    <h4 className="fw-bold">
                                        {summary.total_items}
                                    </h4>
                                    <small className="text-muted">
                                        Total Items Analyzed
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white">
                    <h5 className="mb-0 fw-bold">
                        Item Compliance Analysis
                    </h5>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Item</th>
                                    <th>Procurement Category</th>
                                    <th>Item Category</th>
                                    <th>Budget Object</th>
                                    <th width="180">
                                        Confidence
                                    </th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item) => (
                                    <Fragment key={item.id}>
                                        <tr>
                                            <td>
                                                <div className="fw-semibold">
                                                    {item.item}
                                                </div>
                                                <small className="text-muted">
                                                    Qty: {item.quantity} {item.unit}
                                                </small>
                                            </td>
                                            <td>
                                                <span className="badge bg-primary">
                                                    {item.procurement_category}
                                                </span>
                                            </td>
                                            <td>
                                                {item.item_category}
                                            </td>
                                            <td>
                                                {item.budget_object}
                                            </td>
                                            <td>
                                                <div
                                                    className="progress"
                                                    style={{ height: 22 }}
                                                >
                                                    <div
                                                        className={
                                                            item.confidence >= 90
                                                                ? "progress-bar bg-success"
                                                                : item.confidence >= 75
                                                                    ? "progress-bar bg-warning"
                                                                    : "progress-bar bg-danger"
                                                        }
                                                        style={{
                                                            width: `${item.confidence}%`
                                                        }}
                                                    >
                                                        {item.confidence}%
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span
                                                    className={
                                                        item.compliance_status === "COMPLIANT"
                                                            ? "badge bg-success"
                                                            : item.compliance_status === "REVIEW_REQUIRED"
                                                                ? "badge bg-warning text-dark"
                                                                : item.compliance_status === "MANUAL_REVIEW"
                                                                    ? "badge bg-info text-dark"
                                                                    : "badge bg-danger"
                                                    }
                                                >
                                                    {
                                                        item.compliance_status
                                                            .replaceAll("_", " ")
                                                    }
                                                </span>
                                            </td>
                                        </tr>
                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="p-0 border-0"
                                            >

                                                <div
                                                    className="accordion accordion-flush"
                                                    id={`accordion-${item.id}`}
                                                >

                                                    <div className="accordion-item">

                                                        <h2
                                                            className="accordion-header"
                                                            id={`heading-${item.id}`}
                                                        >

                                                            <button
                                                                className="accordion-button collapsed"
                                                                type="button"
                                                                data-bs-toggle="collapse"
                                                                data-bs-target={`#collapse-${item.id}`}
                                                            >

                                                                View AI Explanation

                                                            </button>

                                                        </h2>

                                                        <div
                                                            id={`collapse-${item.id}`}
                                                            className="accordion-collapse collapse"
                                                            data-bs-parent={`#accordion-${item.id}`}
                                                        >

                                                            <div className="accordion-body">

                                                                <div className="row">

                                                                    <div className="col-md-8">


                                                                        <p>

                                                                            {item.reasoning}

                                                                        </p>

                                                                    </div>

                                                                    <div className="col-md-4">

                                                                        <div className="card bg-light">

                                                                            <div className="card-body">

                                                                                <small className="text-muted">

                                                                                    Confidence

                                                                                </small>

                                                                                <h4
                                                                                    className={
                                                                                        item.confidence >= 90
                                                                                            ? "text-success"
                                                                                            : item.confidence >= 75
                                                                                                ? "text-warning"
                                                                                                : "text-danger"
                                                                                    }
                                                                                >
                                                                                    {item.confidence}%
                                                                                </h4>

                                                                                <hr />

                                                                                <small className="text-muted">

                                                                                    Compliance

                                                                                </small>

                                                                                <br />

                                                                                <span
                                                                                    className={
                                                                                        item.compliance_status === "COMPLIANT"
                                                                                            ? "badge bg-success"
                                                                                            : item.compliance_status === "REVIEW_REQUIRED"
                                                                                                ? "badge bg-warning text-dark"
                                                                                                : item.compliance_status === "MANUAL_REVIEW"
                                                                                                    ? "badge bg-info text-dark"
                                                                                                    : "badge bg-danger"
                                                                                    }
                                                                                >

                                                                                    {
                                                                                        item.compliance_status.replaceAll(
                                                                                            "_",
                                                                                            " "
                                                                                        )
                                                                                    }

                                                                                </span>

                                                                            </div>

                                                                        </div>

                                                                    </div>

                                                                </div>

                                                                {

                                                                    item.notes && (

                                                                        <div className="alert alert-warning mt-3 mb-0">

                                                                            <strong>

                                                                                Compliance Notes

                                                                            </strong>

                                                                            <br />

                                                                            {item.notes}

                                                                        </div>

                                                                    )

                                                                }

                                                            </div>

                                                        </div>

                                                    </div>

                                                </div>

                                            </td>

                                        </tr>
                                    </Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white">
                    <h5 className="mb-0 fw-bold">
                        AI Findings
                    </h5>
                </div>
                <div className="card-body">
                    {
                        findings.length === 0 ? (
                            <div className="alert alert-success mb-0">
                                <h6 className="fw-bold">
                                    No Compliance Issues Detected
                                </h6>
                                <p className="mb-0">
                                    The AI analysis found no procurement compliance
                                    issues. All items were successfully categorized,
                                    matched with the appropriate budget object,
                                    and are consistent with the approved APP.
                                </p>
                            </div>
                        ) : (
                            <div className="alert alert-warning mb-0">
                                <h6 className="fw-bold">
                                    ⚠ Issues Requiring BAC Attention
                                </h6>
                                <ul className="mb-0 mt-3">
                                    {
                                        findings.map((finding, index) => (
                                            <li key={index}>
                                                {finding}
                                            </li>
                                        ))
                                    }
                                </ul>
                            </div>
                        )
                    }
                </div>
            </div>

            <div className="card border-primary shadow-sm mb-4">

                <div className="card-body">

                    <h5 className="text-primary fw-bold">

                        Decision Support Notice

                    </h5>

                    <p className="mb-2">

                        This assessment was generated using the
                        <strong> AI Decision Support Module </strong>
                        of ProTrack.

                    </p>

                    <p className="mb-2">

                        The AI analyzed the submitted Purchase Request
                        using procurement categorization,
                        budget classification,
                        procurement rules,
                        and confidence scoring.

                    </p>

                    <div className="alert alert-info mb-0">

                        <strong>

                            Final procurement decisions remain the responsibility
                            of the BAC.

                        </strong>

                        The AI provides recommendations only and
                        does not automatically approve or reject
                        procurement requests.

                    </div>

                </div>

            </div>


            {pr.status === "BAC_REVIEW" && (
                <div className="d-flex justify-content-end gap-2 mb-5">

                    <button
                        className="btn btn-warning"
                        onClick={() => setShowReturnModal(true)}
                    >
                        Return
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={() => setShowRejectModal(true)}
                    >
                        Reject
                    </button>

                    <button
                        className="btn btn-success"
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
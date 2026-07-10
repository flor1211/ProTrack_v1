import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";
import ApproveAwardModal from "../../../components/procurement/modals/ApproveAwardModal";

import {
    getRFQComparison,
    getQuotationDetails
} from "../../../services/quotationEvaluationService";

import {
    getAwardRecommendationDetails,
    approveRecommendation
} from '../../../services/procurementService';

const AwardRecommendationDetails = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [comparison, setComparison] = useState(null);
    const [loadingComparison, setLoadingComparison] = useState(false);

    const [showApproveModal, setShowApproveModal] = useState(false);
    const [approving, setApproving] = useState(false);

    useEffect(() => {
        fetchRFQ();
    }, []);

    useEffect(() => {
        if (
            activeTab === "comparison" &&
            comparison === null
        ) {
            fetchComparison();
        }
    }, [activeTab]);

    const fetchRFQ = async () => {
        try {
            setLoading(true);
            const response = await getAwardRecommendationDetails(id);
            setRFQ(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchComparison = async () => {
        try {
            setLoadingComparison(true);
            const response = await getRFQComparison(id);
            setComparison(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingComparison(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
            }
        );
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount);
    };

    const grandTotal = rfq ? rfq.items.reduce(
        (total, item) =>
            total + Number(item.estimated_total),
        0
    )
        : 0;

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";
            case "PUBLISHED":
                return "primary";
            case "CLOSED":
                return "warning";
            case "UNDER_EVALUATION":
                return "info";
            case "AWARDED":
                return "success";
            case "CANCELLED":
                return "danger";
            default:
                return "dark";
        }
    };

    const recommendedQuotation =
        rfq?.quotations?.find(
            quotation => quotation.status === "RECOMMENDED"
        );

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" />
                </div>
            </ProcurementHeadLayout>
        );
    }

    const getQuotationBadge = (status) => {

        switch (status) {

            case "SUBMITTED":
                return "primary";

            case "UNDER_EVALUATION":
                return "warning";

            case "RECOMMENDED":
                return "info";

            case "AWARDED":
                return "success";

            case "NOT_RECOMMENDED":
                return "secondary";

            default:
                return "dark";
        }

    }

    const handleViewQuotation = async (quotationId) => {
        try {
            setLoadingQuotation(true);
            const response = await getQuotationDetails(
                quotationId
            );
            setSelectedQuotation(response.data.data);
            setShowQuotationModal(true);
        } catch (error) {
            console.error(error);
            alert(
                "Unable to load quotation details."
            );
        } finally {
            setLoadingQuotation(false);
        }

    };

    const handleApproveRecommendation = async (data) => {
        try {
            setApproving(true);
            const response = await approveRecommendation(id, data);
            alert(response.message);
            setShowApproveModal(false);
            navigate(`/head/awarded/${id}`);
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to approve recommendation."
            );
        } finally {
            setApproving(false);
        }
    };

    return (
        <ProcurementHeadLayout>
            <ProcurementPageHeader
                title="Award Recommendation"
                subtitle="Review BAC recommendation and approve the award."
            />

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <div className="d-flex align-items-center mb-2">
                                <h3 className="fw-bold mb-0 me-3">
                                    {rfq.rfq_number}
                                </h3>

                                <span
                                    className={`badge bg-${getStatusBadge(rfq.status)}`}
                                >
                                    {rfq.status.replaceAll("_", " ")}
                                </span>
                            </div>

                            <h5 className="text-muted">
                                {rfq.title}
                            </h5>
                        </div>
                    </div>

                    <hr />

                    <div className="row">
                        <div className="col-md-3">
                            <small className="text-muted">
                                Purchase Request
                            </small>

                            <div className="fw-semibold">
                                {rfq.purchase_request.pr_number}
                            </div>
                        </div>

                        <div className="col-md-3">
                            <small className="text-muted">
                                Department
                            </small>

                            <div className="fw-semibold">
                                {rfq.purchase_request.department_name}
                            </div>
                        </div>

                        <div className="col-md-3">
                            <small className="text-muted">
                                Closing Date
                            </small>

                            <div className="fw-semibold">
                                {formatDate(
                                    rfq.closing_date
                                )}
                            </div>
                        </div>

                        <div className="col-md-3">
                            <small className="text-muted">
                                Quotations
                            </small>

                            <div className="fw-semibold">
                                {rfq.summary.quotation_count}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ul className="nav nav-tabs mb-4">

                <li className="nav-item">

                    <button
                        className={`nav-link ${activeTab === "overview"
                            ? "active"
                            : ""
                            }`}
                        onClick={() =>
                            setActiveTab("overview")
                        }
                    >
                        Overview
                    </button>

                </li>

                <li className="nav-item">

                    <button
                        className={`nav-link ${activeTab === "items"
                            ? "active"
                            : ""
                            }`}
                        onClick={() =>
                            setActiveTab("items")
                        }
                    >
                        Procurement Items
                    </button>

                </li>

                <li className="nav-item">

                    <button
                        className={`nav-link ${activeTab === "quotations"
                            ? "active"
                            : ""
                            }`}
                        onClick={() =>
                            setActiveTab("quotations")
                        }
                    >
                        Submitted Quotations
                    </button>

                </li>

                <li className="nav-item">

                    <button
                        className={`nav-link ${activeTab === "comparison"
                            ? "active"
                            : ""
                            }`}
                        onClick={() =>
                            setActiveTab("comparison")
                        }
                    >
                        Comparison
                    </button>

                </li>

                <li className="nav-item">

                    <button
                        className={`nav-link ${activeTab === "recommendation"
                            ? "active"
                            : ""
                            }`}
                        onClick={() =>
                            setActiveTab("recommendation")
                        }
                    >
                        BAC Recommendation
                    </button>

                </li>

            </ul>

            {activeTab === "overview" && (

                <>
                    {/* RFQ Information */}
                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-header bg-white">
                            <h5 className="mb-0">RFQ Information</h5>
                        </div>

                        <div className="card-body">

                            <div className="row g-4">

                                <div className="col-md-6">
                                    <label className="text-muted">RFQ Number</label>
                                    <div className="fw-semibold">
                                        {rfq.rfq_number}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <label className="text-muted">Status</label>
                                    <div>
                                        <span className={`badge bg-${getStatusBadge(rfq.status)}`}>
                                            {rfq.status.replaceAll("_", " ")}
                                        </span>
                                    </div>
                                </div>

                                <div className="col-md-12">
                                    <label className="text-muted">Title</label>
                                    <div>{rfq.title}</div>
                                </div>

                                <div className="col-md-6">
                                    <label className="text-muted">Closing Date</label>
                                    <div>{formatDate(rfq.closing_date)}</div>
                                </div>

                                <div className="col-md-6">
                                    <label className="text-muted">Published Date</label>
                                    <div>{formatDate(rfq.published_at)}</div>
                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Purchase Request Information */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-header bg-white">
                            <h5 className="mb-0">Purchase Request Information</h5>
                        </div>

                        <div className="card-body">

                            <div className="row g-4">

                                <div className="col-md-6">
                                    <label className="text-muted">PR Number</label>
                                    <div>{rfq.purchase_request.pr_number}</div>
                                </div>

                                <div className="col-md-6">
                                    <label className="text-muted">Department</label>
                                    <div>{rfq.purchase_request.department}</div>
                                </div>

                                <div className="col-md-12">
                                    <label className="text-muted">Purpose</label>
                                    <div>{rfq.purchase_request.purpose}</div>
                                </div>

                                <div className="col-md-6">
                                    <label className="text-muted">Total Budget</label>
                                    <div className="fw-semibold">
                                        {formatCurrency(rfq.purchase_request.total_amount)}
                                    </div>
                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Summary */}

                    <div className="row">

                        <div className="col-md-4">

                            <div className="card border-0 shadow-sm">

                                <div className="card-body text-center">

                                    <i className="bi bi-buildings fs-2 text-primary"></i>

                                    <h2>{rfq.summary.supplier_count}</h2>

                                    <p className="text-muted mb-0">
                                        Invited Suppliers
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-4">

                            <div className="card border-0 shadow-sm">

                                <div className="card-body text-center">

                                    <i className="bi bi-envelope-check fs-2 text-success"></i>

                                    <h2>{rfq.summary.quotation_count}</h2>

                                    <p className="text-muted mb-0">
                                        Quotation Received
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-4">

                            <div className="card border-0 shadow-sm">

                                <div className="card-body text-center">

                                    <i className="bi bi-file-earmark-text fs-2 text-warning"></i>

                                    <h2>{rfq.status === "CLOSED"
                                        ? "READY FOR EVALUATION"
                                        : rfq.status.replaceAll("_", " ")
                                    }</h2>

                                    <p className="text-muted mb-0">
                                        Recommendation Status
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </>

            )}

            {activeTab === "items" && (

                <div className="card shadow-sm border-0">

                    <div className="card-header bg-white d-flex justify-content-between align-items-center">

                        <h5 className="mb-0">
                            Procurement Items
                        </h5>

                        <span className="text-muted">
                            {rfq.items.length} Items
                        </span>

                    </div>

                    <div className="card-body p-0">

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead className="table-light">

                                    <tr>

                                        <th width="60">#</th>

                                        <th>Item Name</th>

                                        <th>Specifications</th>

                                        <th>Unit</th>

                                        <th className="text-center">
                                            Quantity
                                        </th>

                                        <th className="text-end">
                                            Estimated Unit Cost
                                        </th>

                                        <th className="text-end">
                                            Estimated Total
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {rfq.items.map((item, index) => (

                                        <tr key={item.id}>

                                            <td>{index + 1}</td>

                                            <td className="fw-semibold">
                                                {item.item_name}
                                            </td>

                                            <td>
                                                {item.specification}
                                            </td>

                                            <td>
                                                {item.unit}
                                            </td>

                                            <td className="text-center">
                                                {item.quantity}
                                            </td>

                                            <td className="text-end">
                                                {formatCurrency(item.unit_cost)}
                                            </td>

                                            <td className="text-end fw-semibold">
                                                {formatCurrency(item.estimated_total)}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                                <tfoot>

                                    <tr>

                                        <th
                                            colSpan="6"
                                            className="text-end text-danger"
                                        >
                                            Grand Total
                                        </th>

                                        <th className="text-end text-danger">
                                            {formatCurrency(grandTotal)}
                                        </th>

                                    </tr>

                                </tfoot>

                            </table>

                        </div>

                    </div>

                </div>

            )}

            {activeTab === "quotations" && (

                <div className="card shadow-sm border-0">

                    <div className="card-header bg-white">

                        <h5 className="mb-0">
                            Submitted Quotations
                        </h5>

                    </div>

                    <div className="card-body p-0">

                        {rfq.quotations.length === 0 ? (

                            <div className="text-center py-5">

                                <i className="bi bi-file-earmark-text fs-1 text-muted"></i>

                                <h5 className="mt-3">
                                    No quotations submitted yet.
                                </h5>

                                <p className="text-muted mb-0">
                                    Invited suppliers will appear here once they submit their quotations.
                                </p>

                            </div>

                        ) : (

                            <div className="table-responsive">

                                <table className="table table-hover align-middle mb-0">

                                    <thead className="table-light">

                                        <tr>

                                            <th>Supplier</th>

                                            <th className="text-end">
                                                Total Amount
                                            </th>

                                            <th>Submitted</th>

                                            <th>Status</th>

                                            <th width="120">
                                                Action
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {rfq.quotations.map((quotation) => (

                                            <tr key={quotation.quotation_id}>

                                                <td>

                                                    <div className="fw-semibold">
                                                        {quotation.company_name}
                                                    </div>

                                                    <small className="text-muted">
                                                        {quotation.email}
                                                    </small>

                                                </td>

                                                <td className="text-end">
                                                    {formatCurrency(
                                                        quotation.total_amount
                                                    )}
                                                </td>

                                                <td>
                                                    {formatDate(
                                                        quotation.submitted_at
                                                    )}
                                                </td>

                                                <td>

                                                    <span
                                                        className={`badge bg-${getQuotationBadge(
                                                            quotation.status
                                                        )}`}
                                                    >
                                                        {quotation.status.replaceAll("_", " ")}
                                                    </span>

                                                </td>

                                                <td>
                                                    <button
                                                        className="btn btn-outline-primary btn-sm"
                                                        onClick={() =>
                                                            handleViewQuotation(
                                                                quotation.quotation_id
                                                            )
                                                        }
                                                        disabled={loadingQuotation}
                                                    >
                                                        <i className="bi bi-eye me-1"></i>

                                                        View
                                                    </button>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

            )}

            {activeTab === "comparison" && (

                <div className="card shadow-sm border-0">

                    <div className="card-body">

                        {loadingComparison ? (

                            <div className="text-center py-5">

                                <div className="spinner-border text-primary"></div>

                            </div>

                        ) : comparison && (

                            <div className="table-responsive">

                                <table className="table table-bordered align-middle">

                                    <thead className="table-light">

                                        <tr>

                                            <th style={{ minWidth: "280px" }}>
                                                Procurement Item
                                            </th>

                                            {comparison.quotations.map((quotation) => (

                                                <th
                                                    key={quotation.id}
                                                    className="text-center"
                                                    style={{ minWidth: "220px" }}
                                                >
                                                    <div className="fw-bold">
                                                        {quotation.company_name}
                                                    </div>

                                                    <small className="text-muted">
                                                        {formatCurrency(
                                                            quotation.total_amount
                                                        )}
                                                    </small>
                                                </th>

                                            ))}

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {(comparison.quotations[0]?.items || []).map(
                                            (item, index) => (

                                                <tr key={item.id}>

                                                    <td>

                                                        <div className="fw-semibold">
                                                            {item.item_name}
                                                        </div>

                                                        <small className="text-muted d-block">
                                                            {item.specifications}
                                                        </small>

                                                        <div className="mt-1">

                                                            <span className="badge bg-light text-dark border">

                                                                Qty: {item.quantity} {item.unit}

                                                            </span>

                                                        </div>

                                                    </td>

                                                    {comparison.quotations.map(
                                                        (quotation) => {

                                                            const supplierItem =
                                                                quotation.items[index];

                                                            return (

                                                                <td
                                                                    key={quotation.id}
                                                                    className="text-end"
                                                                >

                                                                    <div className="fw-bold">

                                                                        {formatCurrency(
                                                                            supplierItem.unit_price
                                                                        )}

                                                                    </div>

                                                                    <small className="text-muted">

                                                                        Line Total

                                                                    </small>

                                                                    <div>

                                                                        {formatCurrency(
                                                                            supplierItem.line_total
                                                                        )}

                                                                    </div>

                                                                </td>

                                                            );

                                                        }
                                                    )}

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                    <tfoot>

                                        <tr className="table-warning">

                                            <th>

                                                Grand Total

                                            </th>

                                            {comparison.quotations.map((quotation) => (

                                                <th
                                                    key={quotation.id}
                                                    className="text-end text-success"
                                                >

                                                    {formatCurrency(
                                                        quotation.total_amount
                                                    )}

                                                </th>

                                            ))}

                                        </tr>

                                    </tfoot>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

            )}

            {activeTab === "recommendation" && (

                <div className="card shadow-sm border-0">

                    <div className="card-header bg-white d-flex justify-content-between align-items-center">

                        <div>
                            <h5 className="mb-0">
                                BAC Recommendation
                            </h5>

                            <small className="text-muted">
                                Review the supplier recommended by the BAC before awarding.
                            </small>
                        </div>

                    </div>

                    <div className="card-body">

                        {(() => {


                            if (!recommendedQuotation) {
                                return (
                                    <div className="alert alert-warning mb-0">
                                        No supplier has been recommended by the BAC.
                                    </div>
                                );
                            }

                            return (

                                <div className="row g-4">

                                    <div className="col-md-6">

                                        <label className="text-muted">
                                            Recommended Supplier
                                        </label>

                                        <div className="fw-bold fs-5">
                                            {recommendedQuotation.company_name}
                                        </div>

                                    </div>

                                    <div className="col-md-6">

                                        <label className="text-muted">
                                            Recommended Amount
                                        </label>

                                        <div className="fw-bold fs-5 text-success">
                                            {formatCurrency(
                                                recommendedQuotation.total_amount
                                            )}
                                        </div>

                                    </div>

                                    <div className="col-md-6">

                                        <label className="text-muted">
                                            Contact Person
                                        </label>

                                        <div>
                                            {recommendedQuotation.contact_person}
                                        </div>

                                    </div>

                                    <div className="col-md-6">

                                        <label className="text-muted">
                                            Email
                                        </label>

                                        <div>
                                            {recommendedQuotation.email}
                                        </div>

                                    </div>

                                    <hr />

                                    <div className="d-flex justify-content-end">

                                        <button
                                            className="btn btn-success"
                                            onClick={() => setShowApproveModal(true)}
                                        >
                                            <i className="bi bi-check-circle me-2"></i>
                                            Approve & Award
                                        </button>

                                    </div>

                                </div>

                            );

                        })()}

                    </div>

                </div>

            )}

            <ViewQuotationModal
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {

                    setShowQuotationModal(false);

                    setSelectedQuotation(null);

                }}
            />

            <ApproveAwardModal
                show={showApproveModal}
                quotation={recommendedQuotation}
                loading={approving}
                onClose={() => setShowApproveModal(false)}
                onSubmit={handleApproveRecommendation}
            />

        </ProcurementHeadLayout>
    )

}

export default AwardRecommendationDetails;
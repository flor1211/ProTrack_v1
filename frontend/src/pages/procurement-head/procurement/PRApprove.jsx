import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementHeader";

import ApprovePRModal from '../../../components/procurement/modals/ApprovePRModal';
import RejectPRModal from '../../../components/procurement/modals/RejectPRModal';
import ForwardPRToBACModal from '../../../components/bac/modals/ForwardPRtoBACModal';

import {
    getPRDetails,
} from "../../../services/procurementService";

const PRApprove = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showForwardModal, setShowForwardModal] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadPurchaseRequest();
    }, [id]);

    const loadPurchaseRequest = async () => {

        try {
            setLoading(true);
            const response =
                await getPRDetails(id);
            setPurchaseRequest(
                response.data.data
            );
        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.message ??
                "Unable to load Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };
    const formatCurrency = (amount) => {

        return Number(amount || 0).toLocaleString(
            "en-PH",
            {
                style: "currency",
                currency: "PHP",
            }
        );

    };
    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }
        );

    };
    const getStatusBadge = (status) => {

        switch (status) {

            case "SUBMITTED":
                return "primary";

            case "UNDER_REVIEW":
                return "info";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";

            default:
                return "secondary";

        }

    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <ProcurementPageHeader
                    title="Purchase Request"
                    subtitle="Loading..."
                />
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error) {
        return (
            <ProcurementHeadLayout>
                <ProcurementPageHeader
                    title="Purchase Request"
                    subtitle="Details"
                />
                <div className="alert alert-danger">
                    {error}
                </div>
            </ProcurementHeadLayout>
        );
    }

    const grandTotal = purchaseRequest.items.reduce(
        (sum, item) => sum + Number(item.line_total),
        0
    );

    return (
        <ProcurementHeadLayout>
            <ProcurementPageHeader
                title="Review Purchase Request"
                subtitle="Review submitted Purchase Request before forwarding it for approval."
            />

            <div className="card shadow-sm border-0">
                <div className="d-flex justify-content-between align-items-center">

                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => navigate("/head/pr")}
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Back
                    </button>

                    <div>

                        {purchaseRequest.status === "UNDER_REVIEW" && (
                            <>
                                <button
                                    className="btn btn-danger me-2"
                                    onClick={() => setShowRejectModal(true)}
                                >
                                    <i className="bi bi-x-circle me-2"></i>
                                    Reject Purchase Request
                                </button>

                                <button
                                    className="btn btn-success"
                                    onClick={() => setShowApproveModal(true)}
                                >
                                    <i className="bi bi-check-circle me-2"></i>
                                    Approve Purchase Request
                                </button>
                            </>
                        )}

                        {purchaseRequest.status === "APPROVED" && (
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowForwardModal(true)}
                            >
                                <i className="bi bi-send me-2"></i>
                                Forward to BAC
                            </button>
                        )}

                        {purchaseRequest.status === "BAC_REVIEW" && (
                            <span className="badge bg-success fs-6 px-3 py-2">
                                <i className="bi bi-check-circle-fill me-2"></i>
                                Forwarded to BAC
                            </span>
                        )}

                    </div>

                </div>

                <div className="card-body">

                    <div className="d-flex justify-content-between align-items-start">

                        <div>

                            <h3 className="fw-bold mb-2">

                                {purchaseRequest.pr_number}

                            </h3>

                            <div className="text-muted">

                                Purchase Request

                            </div>

                        </div>

                        <span
                            className={`badge bg-${getStatusBadge(
                                purchaseRequest.status
                            )} fs-6`}
                        >
                            {purchaseRequest.status}
                        </span>

                    </div>

                </div>

            </div>

            <div className="row g-4">

                <div className="col-lg-8">

                    <div className="card shadow-sm border-0">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">

                                Purchase Request Information

                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="row g-4">

                                <div className="col-md-6">

                                    <small className="text-muted">

                                        Purchase Request No.

                                    </small>

                                    <div className="fw-semibold">

                                        {purchaseRequest.pr_number}

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted">

                                        Fiscal Year

                                    </small>

                                    <div className="fw-semibold">

                                        FY {purchaseRequest.fiscal_year}

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted">

                                        Department

                                    </small>

                                    <div className="fw-semibold">

                                        {purchaseRequest.department_name}

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted">

                                        Status

                                    </small>

                                    <div>

                                        <span
                                            className={`badge bg-${getStatusBadge(
                                                purchaseRequest.status
                                            )}`}
                                        >
                                            {purchaseRequest.status}
                                        </span>

                                    </div>

                                </div>

                                <div className="col-12">

                                    <small className="text-muted">

                                        Purpose

                                    </small>

                                    <div className="mt-1">

                                        {purchaseRequest.purpose}

                                    </div>

                                </div>

                            </div>

                            <hr />

                            <div className="row g-4">

                                <div className="col-md-6">

                                    <small className="text-muted">

                                        Created By

                                    </small>

                                    <div className="fw-semibold">

                                        {purchaseRequest.created_by_name}

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted">

                                        Date Created

                                    </small>

                                    <div className="fw-semibold">

                                        {formatDate(
                                            purchaseRequest.created_at
                                        )}

                                    </div>

                                </div>


                            </div>

                        </div>

                    </div>

                </div>

                <div className="col-lg-4">

                    <div className="card shadow-sm border-0">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">

                                APP Budget Summary

                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="border rounded p-3 mb-3">

                                <small className="text-muted d-block">

                                    Approved APP Budget

                                </small>

                                <h4 className="fw-bold mt-2 mb-0">

                                    {formatCurrency(
                                        purchaseRequest.app_budget
                                    )}

                                </h4>

                            </div>

                            <div className="border rounded p-3 mb-3">

                                <small className="text-muted d-block">

                                    Committed Budget

                                </small>

                                <h4 className="fw-bold text-warning mt-2 mb-0">

                                    {formatCurrency(
                                        purchaseRequest.committed_budget
                                    )}

                                </h4>

                            </div>

                            <div className="border rounded p-3 mb-3">

                                <small className="text-muted d-block">

                                    Current Purchase Request

                                </small>

                                <h4 className="fw-bold text-primary mt-2 mb-0">

                                    {formatCurrency(
                                        purchaseRequest.total_amount
                                    )}

                                </h4>

                            </div>

                            <div className="border rounded p-3">

                                <small className="text-muted d-block">

                                    Remaining Budget

                                </small>

                                <h4 className="fw-bold text-primary mt-2 mb-0">

                                    {formatCurrency(
                                        purchaseRequest.remaining_budget
                                    )}

                                </h4>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <div className="mt-4">

                <div className="card shadow-sm border-0 mb-4">

                    <div className="card-header bg-white">

                        <div className="d-flex justify-content-between align-items-center">

                            <h5 className="mb-0">

                                Procurement Items

                            </h5>

                            <span className="badge bg-primary">

                                {purchaseRequest.items.length} Item
                                {purchaseRequest.items.length > 1 ? "s" : ""}

                            </span>

                        </div>

                    </div>

                    <div className="card-body p-0">

                        {purchaseRequest.items.length === 0 ? (

                            <div className="text-center py-5">

                                <i
                                    className="bi bi-box-seam"
                                    style={{
                                        fontSize: 70,
                                    }}
                                />

                                <h5 className="mt-3">

                                    No Procurement Items

                                </h5>

                                <p className="text-muted">

                                    This Purchase Request does not contain any procurement items.

                                </p>

                            </div>

                        ) : (

                            <div className="table-responsive">

                                <table className="table table-hover align-middle mb-0">

                                    <thead className="table-light">

                                        <tr>

                                            <th>Item</th>

                                            <th>Specification</th>

                                            <th className="text-center">
                                                Qty
                                            </th>

                                            <th className="text-center">
                                                Unit
                                            </th>

                                            <th className="text-end">
                                                Unit Cost
                                            </th>

                                            <th className="text-end">
                                                Total
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {purchaseRequest.items.map((item) => (

                                            <tr key={item.id}>

                                                <td className="fw-semibold">

                                                    {item.item_name}

                                                </td>

                                                <td>

                                                    {item.specification}

                                                </td>

                                                <td className="text-center">

                                                    {item.quantity}

                                                </td>

                                                <td className="text-center">

                                                    {item.unit}

                                                </td>

                                                <td className="text-end">

                                                    {formatCurrency(item.unit_cost)}

                                                </td>

                                                <td className="text-end fw-semibold">

                                                    {formatCurrency(item.line_total)}

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                    <tfoot className="table-light">

                                        <tr>

                                            <td
                                                colSpan="5"
                                                className="text-end fw-bold fs-5"
                                            >

                                                Grand Total

                                            </td>

                                            <td
                                                className="text-end text-danger fw-bold fs-4"
                                            >

                                                {formatCurrency(grandTotal)}

                                            </td>

                                        </tr>

                                    </tfoot>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

                <div className="card shadow-sm border-0 mb-4">

                    <div className="card-header bg-white">

                        <h5 className="mb-0">

                            Activity Timeline

                        </h5>

                    </div>

                    <div className="card-body">

                        <ul className="list-group list-group-flush">

                            <li className="list-group-item px-0">

                                <div className="fw-semibold">

                                    Created

                                </div>

                                <small className="text-muted">

                                    {purchaseRequest.created_by_name}

                                </small>

                                <br />

                                <small>

                                    {formatDate(
                                        purchaseRequest.created_at
                                    )}

                                </small>

                            </li>


                            <li className="list-group-item px-0">

                                <div className="fw-semibold">

                                    Approved

                                </div>

                                <small className="text-muted">

                                    {purchaseRequest.approved_by_name}

                                </small>

                                <br />

                                <small>

                                    {purchaseRequest.approved_at
                                        ? formatDate(
                                            purchaseRequest.approved_at
                                        )
                                        : "Waiting for Approval"}

                                </small>

                            </li>

                        </ul>

                    </div>

                </div>



            </div>

            <ApprovePRModal
                show={showApproveModal}
                onHide={() => setShowApproveModal(false)}
                purchaseRequestId={id}
            />

            <RejectPRModal
                show={showRejectModal}
                onHide={() => setShowRejectModal(false)}
                purchaseRequestId={id}
            />

            <ForwardPRToBACModal
                show={showForwardModal}
                onHide={() => setShowForwardModal(false)}
                purchaseRequestId={id}
            />

        </ProcurementHeadLayout>

    );

};

export default PRApprove; 
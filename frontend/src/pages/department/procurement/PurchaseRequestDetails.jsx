import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import {
    getPurchaseRequestDetails,
} from "../../../services/procurementService";

const PurchaseRequestDetails = () => {

    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);

    const [purchaseRequest, setPurchaseRequest] = useState(null);

    const [error, setError] = useState("");

    useEffect(() => {

        loadPurchaseRequest();

    }, [id]);

    const loadPurchaseRequest = async () => {

        try {

            setLoading(true);

            const response =
                await getPurchaseRequestDetails(id);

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

            case "DRAFT":
                return "secondary";

            case "SUBMITTED":
                return "primary";

            case "REVIEWED":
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

            <DepartmentLayout>

                <PageHeader
                    title="Purchase Request"
                    subtitle="Loading..."
                />

                <div className="text-center py-5">

                    <div className="spinner-border text-danger" />

                </div>

            </DepartmentLayout>

        );

    }

    if (error) {

        return (

            <DepartmentLayout>

                <PageHeader
                    title="Purchase Request"
                    subtitle="Details"
                />

                <div className="alert alert-danger">

                    {error}

                </div>

            </DepartmentLayout>

        );

    }

    const grandTotal = purchaseRequest.items.reduce(
        (sum, item) => sum + Number(item.line_total),
        0
    );

    const remainingBudget =
        Number(purchaseRequest.remaining_budget || 0)
        - grandTotal;

    return (

        <DepartmentLayout>

            <PageHeader
                title="Purchase Request Details"
                subtitle="View Purchase Request information and procurement items."
            />

            {/* ========================= */}
            {/* Header */}
            {/* ========================= */}

            <div className="card shadow-sm border-0 mb-4">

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

                {/* ===================================== */}
                {/* Purchase Request Information */}
                {/* ===================================== */}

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

                                        FY {purchaseRequest.app?.fiscal_year}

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

                {/* ===================================== */}
                {/* Budget Summary */}
                {/* ===================================== */}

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

                                <h4 className="fw-bold text-success mt-2 mb-0">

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

                {/* ===================================== */}
                {/* Procurement Items */}
                {/* ===================================== */}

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

                {/* ===================================== */}
                {/* Activity Timeline */}
                {/* ===================================== */}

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

                {/* ===================================== */}
                {/* Actions */}
                {/* ===================================== */}

                <div className="d-flex justify-content-between">

                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => navigate("/department/pr")}
                    >

                        <i className="bi bi-arrow-left me-2"></i>

                        Back

                    </button>

                    <div>

                        {purchaseRequest.status === "DRAFT" && (

                            <button className="btn btn-success">

                                <i className="bi bi-send me-2"></i>

                                Submit Purchase Request

                            </button>

                        )}

                        {purchaseRequest.status === "REJECTED" && (

                            <button className="btn btn-warning">

                                <i className="bi bi-arrow-repeat me-2"></i>

                                Resubmit

                            </button>

                        )}

                    </div>

                </div>

            </div>

        </DepartmentLayout>

    );

};

export default PurchaseRequestDetails; 
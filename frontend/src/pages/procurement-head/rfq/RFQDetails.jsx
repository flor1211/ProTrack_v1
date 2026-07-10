import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";
import PublishRFQModal from "../../../components/department/modals/PublishRFQModal";
import InviteSuppliersModal from "../../../components/department/modals/InviteSupplierModal";
import CloseRFQModal from "../../../components/procurement/modals/CloseRFQModal";

import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";


import {
    getRFQDetails,
    publishRFQ,
    closeRFQ
} from "../../../services/rfqService";

import {
    getQuotationDetails
} from "../../../services/quotationEvaluationService";


const RFQDetails = () => {

    const { id } = useParams();
    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [showPublishModal, setShowPublishModal] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);


    const [showCloseModal, setShowCloseModal] = useState(false);
    const [closing, setClosing] = useState(false);

    const [showInviteModal, setShowInviteModal] = useState(false);

    useEffect(() => {
        fetchRFQ();
    }, []);

    const fetchRFQ = async () => {
        try {
            setLoading(true);
            const response = await getRFQDetails(id);
            setRFQ(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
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

    const grandTotal = rfq
        ? rfq.items.reduce(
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

    const getSupplierBadge = (status) => {
        switch (status) {
            case "INVITED":
                return "primary";
            case "VIEWED":
                return "warning";
            case "RESPONDED":
                return "success";
            case "DECLINED":
                return "danger";
            default:
                return "secondary";
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" />
                </div>
            </ProcurementHeadLayout>
        );
    }

    const handlePublish = async () => {
        try {
            setPublishing(true);
            await publishRFQ(id);
            setShowPublishModal(false);
            fetchRFQ();
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Failed to publish RFQ."
            );
        } finally {
            setPublishing(false);
        }
    };

    const handleCloseRFQ = async () => {
        try {
            setClosing(true);
            await closeRFQ(id);
            setShowCloseModal(false);
            fetchRFQ();
        } catch (error) {
            console.log(error)
            alert(
                error.response?.data?.message ||
                "Unable to close RFQ."
            );
        } finally {
            setClosing(false);
        }
    };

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

    return (
        <ProcurementHeadLayout>
            <ProcurementPageHeader
                title="RFQ Details"
                subtitle="Review and manage Request for Quotation."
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

                        {rfq.status === "DRAFT" && (
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowPublishModal(true)}
                            >
                                <i className="bi bi-send-check me-2"></i>
                                Publish RFQ
                            </button>
                        )}

                        {rfq.status === "PUBLISHED" && (
                            <button
                                className="btn btn-warning"
                                onClick={() => setShowCloseModal(true)}
                            >
                                <i className="bi bi-lock-fill me-2"></i>
                                Close RFQ
                            </button>

                        )}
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
                                {rfq.purchase_request.department}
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
                        className={`nav-link ${activeTab === "suppliers"
                            ? "active"
                            : ""
                            }`}
                        onClick={() =>
                            setActiveTab("suppliers")
                        }
                    >
                        Suppliers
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
                        Quotations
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

                                    <h2>{rfq.summary.invited_suppliers}</h2>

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

                                    <h2>{rfq.summary.responded_suppliers}</h2>

                                    <p className="text-muted mb-0">
                                        Responded Suppliers
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-4">

                            <div className="card border-0 shadow-sm">

                                <div className="card-body text-center">

                                    <i className="bi bi-file-earmark-text fs-2 text-warning"></i>

                                    <h2>{rfq.summary.quotation_count}</h2>

                                    <p className="text-muted mb-0">
                                        Quotations Submitted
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

            {activeTab === "suppliers" && (

                <div className="card shadow-sm border-0">

                    <div className="card-header bg-white d-flex justify-content-between align-items-center">

                        <h5 className="mb-0">
                            Invited Suppliers
                        </h5>

                        {rfq.status === "PUBLISHED" && (
                            <button
                                className="btn btn-danger btn-sm"
                                onClick={() => setShowInviteModal(true)}
                            >
                                <i className="bi bi-person-plus-fill me-2"></i>
                                Invite Suppliers
                            </button>
                        )}

                    </div>

                    <div className="card-body p-0">

                        {rfq.suppliers.length === 0 ? (

                            <div className="text-center py-5">

                                <i className="bi bi-buildings fs-1 text-muted"></i>

                                <h5 className="mt-3">
                                    No suppliers invited yet
                                </h5>

                                <p className="text-muted mb-0">
                                    Invite eligible suppliers before publishing the RFQ.
                                </p>

                            </div>

                        ) : (

                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Company</th>
                                            <th>Contact Person</th>
                                            <th>Email</th>
                                            <th>Status</th>
                                            <th>Invited</th>
                                            <th width="120">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {rfq.suppliers.map((supplier) => (

                                            <tr key={supplier.supplier_id}>

                                                <td className="fw-semibold">
                                                    {supplier.company_name}
                                                </td>

                                                <td>
                                                    {supplier.contact_person}
                                                </td>

                                                <td>
                                                    {supplier.email}
                                                </td>

                                                <td>

                                                    <span className={`badge bg-${getSupplierBadge(supplier.status)}`}>
                                                        {supplier.status}
                                                    </span>

                                                </td>

                                                <td>
                                                    {formatDate(
                                                        supplier.invited_at
                                                    )}
                                                </td>

                                                <td>

                                                    <button className="btn btn-outline-primary btn-sm">

                                                        <i className="bi bi-eye"></i>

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

                                                    <span className="badge bg-success">
                                                        {quotation.status}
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

            <PublishRFQModal
                show={showPublishModal}
                onClose={() => setShowPublishModal(false)}
                onConfirm={handlePublish}
                loading={publishing}
                rfqNumber={rfq.rfq_number}
            />

            <InviteSuppliersModal
                show={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                rfqId={id}
                onSuccess={fetchRFQ}
            />

            <CloseRFQModal
                show={showCloseModal}
                onClose={() => setShowCloseModal(false)}
                onConfirm={handleCloseRFQ}
                loading={closing}
                rfqNumber={rfq.rfq_number}
            />

            <ViewQuotationModal
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {

                    setShowQuotationModal(false);

                    setSelectedQuotation(null);

                }}
            />

        </ProcurementHeadLayout>
    )

}

export default RFQDetails;
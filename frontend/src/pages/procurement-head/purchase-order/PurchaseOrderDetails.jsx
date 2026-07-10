import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import IssuePurchaseOrderModal from "../../../components/procurement/modals/IssuePurchaseOrderModal";

import {
    getPurchaseOrderDetails,
    issuePurchaseOrder,
} from "../../../services/purchaseOrderService";

const PurchaseOrderDetails = () => {

    const { id } = useParams();
    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showIssueModal, setShowIssueModal] = useState(false);
    const [issuing, setIssuing] = useState(false);

    useEffect(() => {
        fetchPurchaseOrder();
    }, [id]);

    const fetchPurchaseOrder = async () => {
        try {
            const response = await getPurchaseOrderDetails(id);
            setPurchaseOrder(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            </ProcurementHeadLayout>
        );

    }

    if (!purchaseOrder) {
        return (
            <ProcurementHeadLayout>
                Purchase Order not found.
            </ProcurementHeadLayout>
        );
    }

    const handleIssuePurchaseOrder = async () => {
        try {
            setIssuing(true);
            await issuePurchaseOrder(id);
            await fetchPurchaseOrder();
            setShowIssueModal(false);
        } catch (error) {
            console.error(error);
            alert(
                error?.response?.data?.message ||
                "Failed to issue Purchase Order."
            );
        } finally {
            setIssuing(false);
        }
    };

    return (
        <ProcurementHeadLayout>
            <ProcurementPageHeader
                title="Purchase Order"
                subtitle="Manage the purchase order lifecycle."
            />

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <div className="row">

                        <div className="col-md-8">

                            <h4 className="fw-bold mb-1">
                                {purchaseOrder.po_number}
                            </h4>

                            <p className="text-muted mb-0">
                                Purchase Order Information
                            </p>

                        </div>

                        <div className="col-md-4 text-md-end">

                            <span className="badge bg-secondary fs-6">
                                {purchaseOrder.status}
                            </span>

                        </div>

                    </div>

                    <hr />

                    <div className="row g-4">

                        <div className="col-md-4">

                            <small className="text-muted">
                                RFQ Number
                            </small>

                            <div className="fw-semibold">
                                {purchaseOrder.rfq_number}
                            </div>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted">
                                Purchase Request
                            </small>

                            <div className="fw-semibold">
                                {purchaseOrder.pr_number}
                            </div>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted">
                                Department
                            </small>

                            <div className="fw-semibold">
                                {purchaseOrder.department}
                            </div>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted">
                                Supplier
                            </small>

                            <div className="fw-semibold">
                                {purchaseOrder.supplier}
                            </div>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted">
                                Contact Person
                            </small>

                            <div className="fw-semibold">
                                {purchaseOrder.supplier_contact}
                            </div>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted">
                                Amount
                            </small>

                            <div className="fw-bold text-success fs-5">
                                ₱{Number(purchaseOrder.amount).toLocaleString(
                                    "en-PH",
                                    {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    }
                                )}
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <ul className="nav nav-tabs card-header-tabs">

                        <li className="nav-item">

                            <button
                                className={`nav-link ${activeTab === "overview" ? "active" : ""
                                    }`}
                                onClick={() => setActiveTab("overview")}
                            >
                                Overview
                            </button>

                        </li>

                        <li className="nav-item">

                            <button
                                className={`nav-link ${activeTab === "items" ? "active" : ""
                                    }`}
                                onClick={() => setActiveTab("items")}
                            >
                                Items
                            </button>

                        </li>

                        <li className="nav-item">

                            <button
                                className={`nav-link ${activeTab === "documents" ? "active" : ""
                                    }`}
                                onClick={() => setActiveTab("documents")}
                            >
                                Documents
                            </button>

                        </li>

                        <li className="nav-item">

                            <button
                                className={`nav-link ${activeTab === "timeline" ? "active" : ""
                                    }`}
                                onClick={() => setActiveTab("timeline")}
                            >
                                Timeline
                            </button>

                        </li>

                    </ul>

                </div>

                <div className="card-body">

                    {activeTab === "overview" && (

                        <div className="row g-4">

                            <div className="col-md-6">

                                <label className="text-muted">
                                    Supplier Email
                                </label>

                                <div className="fw-semibold">
                                    {purchaseOrder.supplier_email}
                                </div>

                            </div>

                            <div className="col-md-6">

                                <label className="text-muted">
                                    Purchase Order Status
                                </label>

                                <div>

                                    <span className="badge bg-secondary">
                                        {purchaseOrder.status}
                                    </span>

                                </div>

                            </div>

                            <div className="col-md-6">

                                <label className="text-muted">
                                    Delivery Receipt Number
                                </label>

                                <div>
                                    {purchaseOrder.delivery_receipt_number || "-"}
                                </div>

                            </div>

                            <div className="col-md-6">

                                <label className="text-muted">
                                    Inspection Remarks
                                </label>

                                <div>
                                    {purchaseOrder.inspection_remarks || "-"}
                                </div>

                            </div>

                        </div>

                    )}

                    {activeTab === "items" && (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle">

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

                                    {purchaseOrder.items.map((item) => (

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

                                                ₱{Number(item.unit_cost).toLocaleString(
                                                    "en-PH",
                                                    {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}

                                            </td>

                                            <td className="text-end fw-bold">

                                                ₱{Number(item.estimated_total).toLocaleString(
                                                    "en-PH",
                                                    {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                    {activeTab === "documents" && (

                        <div className="row g-3">

                            {[
                                "DELIVERY_RECEIPT",
                                "INSPECTION_REPORT",
                                "ACCEPTANCE_REPORT",
                                "INVOICE",
                                "OFFICIAL_RECEIPT",
                                "WARRANTY",
                                "OTHER"
                            ].map((type) => {

                                const document = purchaseOrder.documents.find(
                                    (doc) => doc.document_type === type
                                );

                                return (

                                    <div className="col-md-6" key={type}>

                                        <div className="card border h-100">

                                            <div className="card-body">

                                                <h6 className="fw-bold mb-3">
                                                    {type.replaceAll("_", " ")}
                                                </h6>

                                                {document ? (

                                                    <>
                                                        <p className="text-muted mb-1">
                                                            Uploaded
                                                        </p>

                                                        <div className="mb-3">
                                                            {new Date(
                                                                document.uploaded_at
                                                            ).toLocaleString()}
                                                        </div>

                                                        {document.remarks && (

                                                            <>
                                                                <small className="text-muted">
                                                                    Remarks
                                                                </small>

                                                                <div className="mb-3">
                                                                    {document.remarks}
                                                                </div>

                                                            </>

                                                        )}

                                                        <a
                                                            href={document.file_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="btn btn-outline-primary btn-sm"
                                                        >
                                                            <i className="bi bi-file-earmark-arrow-down me-2"></i>
                                                            View Document
                                                        </a>

                                                    </>

                                                ) : (

                                                    <div className="text-center py-4">

                                                        <i className="bi bi-file-earmark-x fs-2 text-muted"></i>

                                                        <p className="text-muted mt-3 mb-0">
                                                            No document uploaded.
                                                        </p>

                                                    </div>

                                                )}

                                            </div>

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    )}

                    {activeTab === "timeline" && (

                        <div className="px-3">

                            {[
                                {
                                    label: "Purchase Order Generated",
                                    date: purchaseOrder.created_at
                                },
                                {
                                    label: "Purchase Order Issued",
                                    date: purchaseOrder.timeline.issued_at
                                },
                                {
                                    label: "Supplier Accepted",
                                    date: purchaseOrder.timeline.accepted_at
                                },
                                {
                                    label: "Items Delivered",
                                    date: purchaseOrder.timeline.delivered_at
                                },
                                {
                                    label: "Department Received",
                                    date: purchaseOrder.timeline.received_at
                                },
                                {
                                    label: "Procurement Completed",
                                    date: purchaseOrder.timeline.completed_at
                                }
                            ].map((step, index, array) => (

                                <div
                                    key={step.label}
                                    className="d-flex align-items-start position-relative pb-4"
                                >

                                    <div className="me-3 d-flex flex-column align-items-center">

                                        <div
                                            className={`rounded-circle d-flex align-items-center justify-content-center
                        ${step.date ? "bg-success text-white" : "bg-light border"}`}
                                            style={{
                                                width: 40,
                                                height: 40
                                            }}
                                        >
                                            <i
                                                className={`bi ${step.date
                                                    ? "bi-check-lg"
                                                    : "bi-circle"
                                                    }`}
                                            ></i>
                                        </div>

                                        {index !== array.length - 1 && (

                                            <div
                                                className="bg-secondary"
                                                style={{
                                                    width: 2,
                                                    height: 45
                                                }}
                                            />

                                        )}

                                    </div>

                                    <div>

                                        <h6 className="mb-1">
                                            {step.label}
                                        </h6>

                                        {step.date ? (

                                            <small className="text-success">

                                                {new Date(step.date).toLocaleString()}

                                            </small>

                                        ) : (

                                            <small className="text-muted">

                                                Pending

                                            </small>

                                        )}

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </div>

            <div className="card border-0 shadow-sm mt-4">

                <div className="card-body">

                    <div className="d-flex justify-content-between align-items-center">

                        <div>

                            <h5 className="mb-1">
                                Next Action
                            </h5>

                            <p className="text-muted mb-0">

                                {purchaseOrder.status === "DRAFT" &&
                                    "Review the Purchase Order before issuing it to the supplier."}

                                {purchaseOrder.status === "ISSUED" &&
                                    "Purchase Order has been issued. Waiting for supplier acceptance."}

                                {purchaseOrder.status === "ACCEPTED" &&
                                    "Supplier accepted the Purchase Order. Waiting for delivery."}

                                {purchaseOrder.status === "DELIVERED" &&
                                    "Items delivered. Waiting for receiving and inspection."}

                                {purchaseOrder.status === "RECEIVED" &&
                                    "Items received successfully. Complete the Purchase Order."}

                                {purchaseOrder.status === "COMPLETED" &&
                                    "Purchase Order has been completed."}

                            </p>

                        </div>

                        <div>

                            {purchaseOrder.status === "DRAFT" && (

                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowIssueModal(true)}
                                >
                                    <i className="bi bi-send-check me-2"></i>

                                    Issue Purchase Order

                                </button>

                            )}

                            {purchaseOrder.status === "ISSUED" && (

                                <button
                                    className="btn btn-outline-secondary"
                                    disabled
                                >
                                    Waiting for Supplier Acceptance
                                </button>

                            )}

                            {purchaseOrder.status === "ACCEPTED" && (

                                <button
                                    className="btn btn-outline-info"
                                    disabled
                                >
                                    Supplier Preparing Delivery
                                </button>

                            )}

                            {purchaseOrder.status === "DELIVERED" && (

                                <button
                                    className="btn btn-outline-warning"
                                    disabled
                                >
                                    Waiting for Department Receiving
                                </button>

                            )}

                            {purchaseOrder.status === "RECEIVED" && (

                                <button
                                    className="btn btn-success"
                                >
                                    Complete Purchase Order
                                </button>

                            )}

                            {purchaseOrder.status === "COMPLETED" && (

                                <button
                                    className="btn btn-dark"
                                    disabled
                                >
                                    Purchase Order Completed
                                </button>

                            )}

                        </div>

                    </div>

                </div>

            </div>

            <IssuePurchaseOrderModal
                show={showIssueModal}
                purchaseOrder={purchaseOrder}
                onClose={() => setShowIssueModal(false)}
                onConfirm={handleIssuePurchaseOrder}
            />


        </ProcurementHeadLayout>
    );
};

export default PurchaseOrderDetails;
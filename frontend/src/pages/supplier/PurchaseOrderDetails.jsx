import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import AcceptPOModal from "../../components/supplier/modals/AcceptPOModal";
import RejectPOModal from "../../components/supplier/modals/RejectPOModal";

import StartDeliveryModal from "../../components/purchaseorders/modals/StartDeliveryModal";
import DeliverItemsModal from "../../components/purchaseorders/modals/DeliverItemsModal";

import UploadDocumentModal from "../../components/purchaseorders/modals/UploadDocumentModal";

import { uploadFile } from "../../services/uploadService";

import {
    getPurchaseOrderDetails,
    acceptPurchaseOrder,
    rejectPurchaseOrder,
    startDelivery,
    deliverPurchaseOrder,
    uploadPurchaseOrderDocument,

} from "../../services/purchaseOrderService";

const statusStyles = {
    DRAFT: {
        bg: "#F1F3F5",
        color: "#495057",
    },
    ISSUED: {
        bg: "#E7F1FF",
        color: "#0D6EFD",
    },
    ACCEPTED: {
        bg: "#D1FADF",
        color: "#027A48",
    },
    DELIVERED: {
        bg: "#FFF3CD",
        color: "#856404",
    },
    RECEIVED: {
        bg: "#CCE5FF",
        color: "#004085",
    },
    COMPLETED: {
        bg: "#E8F5E9",
        color: "#2E7D32",
    },
    CANCELLED: {
        bg: "#F8D7DA",
        color: "#842029",
    },
};

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    // Accept flow
    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [acceptLoading, setAcceptLoading] = useState(false);

    // Reject flow
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectLoading, setRejectLoading] = useState(false);

    // Start Delivery
    const [startDeliveryLoading, setStartDeliveryLoading] = useState(false);
    const [showStartDeliveryModal, setShowStartDeliveryModal] = useState(false);

    // Upload Delivery Receipt
    const [showDeliverModal, setShowDeliverModal] = useState(false);
    const [deliverLoading, setDeliverLoading] = useState(false);

    const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);
    const [documentLoading, setDocumentLoading] = useState(false);

    useEffect(() => {
        fetchPurchaseOrder();
    }, [id]);

    const fetchPurchaseOrder = async () => {
        try {
            setLoading(true);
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
            <SupplierLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-danger"></div>
                </div>
            </SupplierLayout>
        );
    }

    if (!purchaseOrder) {
        return (
            <SupplierLayout>
                <PageHeader title="Purchase Order" subtitle="Order not found." />
                <div className="text-center py-5 text-muted">
                    No purchase order found for "{id}".
                </div>
            </SupplierLayout>
        );
    }

    const formatCurrency = (value) =>
        `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;


    const badge = statusStyles[purchaseOrder.status] || statusStyles.ISSUED;

    const handlePrint = () => window.print();

    const handleAcceptPO = async () => {
        try {
            setAcceptLoading(true);
            await acceptPurchaseOrder(purchaseOrder.id);
            setShowAcceptModal(false);
            fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
        } finally {
            setAcceptLoading(false);
        }
    };

    const handleRejectPO = async ({ reason, remarks }) => {
        try {
            setRejectLoading(true);
            await rejectPurchaseOrder(
                purchaseOrder.id,
                {
                    remarks: `Reason: ${reason}\n\nRemarks: ${remarks}`,
                }
            );
            setShowRejectModal(false);
            await fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
        } finally {
            setRejectLoading(false);
        }
    };

    const handleStartDelivery = async () => {
        try {
            setStartDeliveryLoading(true);
            const response = await startDelivery(
                purchaseOrder.id
            );
            alert(response.message);
            setShowStartDeliveryModal(false);
            await fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ??
                "Unable to start delivery."
            );
        } finally {
            setStartDeliveryLoading(false);
        }
    };

    const handleDeliverItems = async ({ referenceNumber, file, remarks }) => {
        try {
            setDeliverLoading(true);
            const fileUrl = await uploadFile(file, "delivery_receipts");
            await deliverPurchaseOrder(
                purchaseOrder.id,
                {
                    delivery_receipt_number: referenceNumber,
                    delivery_receipt_url: fileUrl,
                    remarks,
                }
            );
            alert("Delivery completed successfully.");
            setShowDeliverModal(false);
            await fetchPurchaseOrder();

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to complete delivery."
            );
        } finally {
            setDeliverLoading(false);
        }
    };

    const handleUploadDocument = async ({
        documentType,
        referenceNumber,
        file,
        remarks,
    }) => {

        try {
            const fileUrl = await uploadFile(
                file,
                "purchase_order_documents"
            );

            await uploadPurchaseOrderDocument(
                purchaseOrder.id,
                {
                    document_type: documentType,
                    reference_number: referenceNumber,
                    file_url: fileUrl,
                    remarks,
                }
            );

            alert("Document uploaded successfully.");
            setShowUploadDocumentModal(false);
            await fetchPurchaseOrder();

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to upload document."
            );
        }
    };

    return (
        <SupplierLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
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
                        <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329" }}>Purchase Order Details</h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem" }}>Review and respond to this purchase order.</p>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <h4 className="mb-0 fw-bold">{purchaseOrder.po_number}</h4>
                        <span
                            className="badge rounded-pill px-3 py-2"
                            style={{ backgroundColor: badge.bg, color: badge.color, fontWeight: 600, fontSize: "0.75rem" }}
                        >
                            {purchaseOrder.status}
                        </span>
                    </div>
                    <div className="fw-bold" style={{ color: "#8B0000", fontSize: "0.85rem" }}>RFQ: {purchaseOrder.rfq_number}</div>
                </div>



                <div className="d-flex gap-2">
                    <button
                        className="btn d-flex align-items-center gap-2"
                        style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                    // onClick={handleDownloadPDF}
                    >
                        <i className="bi bi-download"></i> Download PDF
                    </button>
                    <button
                        className="btn d-flex align-items-center gap-2"
                        style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                        onClick={handlePrint}
                    >
                        <i className="bi bi-printer"></i> Print
                    </button>
                </div>
            </div>



            {/* Items + Total */}
            <div className="row g-3 mb-4">
                <div className="col-md-8">
                    <div className="border rounded h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Items</span>
                        </div>
                        <table className="table mb-0">
                            <thead>
                                <tr>
                                    <th className="text-uppercase small fw-semibold ps-3" style={{ width: "15%", color: "#fff", backgroundColor: "#8B0000" }}>Qty</th>
                                    <th className="text-uppercase small fw-semibold" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Item</th>
                                    <th className="text-uppercase small fw-semibold text-end pe-3" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {purchaseOrder.items.map((item, index) => (
                                    <tr key={index}>
                                        <td className="ps-3 align-top">
                                            {item.quantity} {item.unit}
                                        </td>

                                        <td className="align-top">

                                            <div className="fw-bold">

                                                {item.item_name}

                                            </div>

                                            <div className="small text-muted">

                                                {item.specification}

                                            </div>

                                            <div className="small text-muted">

                                                {formatCurrency(item.unit_cost)} each

                                            </div>

                                        </td>

                                        <td className="text-end pe-3 align-top fw-semibold">

                                            {formatCurrency(item.estimated_total)}

                                        </td>
                                    </tr>
                                ))}
                                <tr>
                                    <td colSpan="2" className="ps-3 fw-bold border-top">Total</td>
                                    <td className="text-end pe-3 fw-bold border-top">{formatCurrency(purchaseOrder.amount)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="col-md-4">
                    <div
                        className="rounded p-4 mb-3 shadow-sm"
                        style={{ background: "linear-gradient(135deg, #8B0000 0%, #A10D0D 100%)", color: "#fff" }}
                    >
                        <div className="text-uppercase small fw-semibold mb-2" style={{ letterSpacing: "0.8px", opacity: 0.9 }}>Total Amount</div>
                        <div className="fw-bold" style={{ fontSize: "1.8rem", lineHeight: 1.2 }}>{formatCurrency(purchaseOrder.amount)}</div>
                    </div>
                    <div
                        className="rounded p-3 d-flex gap-2 shadow-sm"
                        style={{ backgroundColor: "#FFF8F8", border: "1px solid #f0d6d6" }}
                    >
                        <i className="bi bi-exclamation-circle mt-1" style={{ color: "#8B0000", fontSize: "1rem" }}></i>
                        <div>
                            <div className="fw-bold small mb-1" style={{ color: "#8B0000" }}>Standard Terms</div>
                            <div className="small text-muted" style={{ lineHeight: 1.5 }}>
                                By accepting this Purchase Order, you agree to the procurement terms and conditions as
                                established by the Institutional Procurement Authority.
                            </div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    {purchaseOrder.status === "ISSUED" && (

                        <div className="card shadow-sm mt-4">

                            <div className="card-body">

                                <h5 className="fw-bold mb-2">
                                    Purchase Order Action
                                </h5>

                                <p className="text-muted mb-4">
                                    Please review this Purchase Order before accepting or rejecting it.
                                </p>

                                <div className="d-flex justify-content-end gap-2">

                                    <button
                                        className="btn btn-outline-secondary"
                                        onClick={() => setShowRejectModal(true)}
                                    >
                                        Reject PO
                                    </button>

                                    <button
                                        className="btn"
                                        style={{
                                            backgroundColor: "#8B0000",
                                            color: "#fff",
                                        }}
                                        onClick={() => setShowAcceptModal(true)}
                                    >
                                        Accept PO
                                    </button>

                                </div>

                            </div>

                        </div>

                    )}
                    {purchaseOrder.status === "ACCEPTED" && (

                        <div className="card shadow-sm mt-4">

                            <div className="card-body">

                                <h5 className="fw-bold">
                                    Delivery Required
                                </h5>

                                <p className="text-muted">

                                    Prepare the items and upload the Delivery Receipt once the shipment has been dispatched.

                                </p>

                                <div className="text-end">

                                    <button
                                        className="btn"
                                        style={{
                                            backgroundColor: "#8B0000",
                                            color: "#fff",
                                        }}
                                        onClick={() => setShowStartDeliveryModal(true)}
                                    >
                                        Start Delivery
                                    </button>

                                </div>

                            </div>

                        </div>

                    )}
                    {purchaseOrder.status === "DELIVERY_IN_PROGRESS" && (
                        <div className="card shadow-sm mt-4">
                            <div className="card-body">
                                <h5 className="fw-bold">
                                    Delivery In Progress
                                </h5>

                                <p className="text-muted">
                                    Your delivery is currently in progress.
                                    Once the items have been successfully delivered,
                                    upload the Delivery Receipt to notify the procurement office.
                                </p>
                                <div className="d-flex justify-content-end gap-2">

                                    <button
                                        className="btn"
                                        style={{
                                            backgroundColor: "#8B0000",
                                            color: "#fff",
                                        }}
                                        onClick={() => setShowDeliverModal(true)}
                                    >
                                        Deliver Items
                                    </button>

                                </div>
                            </div>
                        </div>
                    )}
                    {purchaseOrder.status === "DELIVERED" && (
                        <div className="alert alert-success mt-4">
                            <h6 className="fw-bold mb-1">
                                Delivery Completed
                            </h6>

                            <p className="mb-0">
                                Your Delivery Receipt has been submitted successfully.
                                The procurement office and requesting department have been notified.
                                Please wait for the department to receive and inspect the delivered items.
                            </p>
                        </div>
                    )}
                    {purchaseOrder.status === "RECEIVED" && (

                        <div className="alert alert-info mt-4">

                            <h6 className="fw-bold mb-1">

                                Items Received

                            </h6>

                            <p className="mb-0">

                                The department has confirmed receipt of your delivery.
                                The procurement office is now completing the procurement process.

                            </p>

                        </div>

                    )}
                    {purchaseOrder.status === "COMPLETED" && (

                        <div className="alert alert-success mt-4">

                            <h6 className="fw-bold mb-1">

                                Procurement Completed

                            </h6>

                            <p className="mb-0">

                                This Purchase Order has been successfully completed.
                                Thank you for your participation.

                            </p>

                        </div>

                    )}
                    {purchaseOrder.status === "CANCELLED" && (

                        <div className="alert alert-danger mt-4">

                            <h6 className="fw-bold mb-1">

                                Purchase Order Cancelled

                            </h6>

                            <p className="mb-0">

                                This Purchase Order has been cancelled and no further action is required.

                            </p>

                        </div>

                    )}

                </div>
            </div>

            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">Documents</span>
                </div>

                {purchaseOrder.documents?.length > 0 ? (

                    <table className="table mb-0">

                        <thead>

                            <tr>

                                <th className="text-uppercase small fw-semibold ps-3" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Document</th>
                                <th className="text-uppercase small fw-semibold" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Reference No.</th>
                                <th className="text-uppercase small fw-semibold" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Uploaded Date</th>
                                <th className="text-uppercase small fw-semibold text-end pe-3" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Action</th>

                            </tr>

                        </thead>

                        <tbody>

                            {purchaseOrder.documents.map((doc) => (

                                <tr key={doc.id}>
                                    <td className="ps-3 align-top">
                                        {doc.document_type_display}
                                    </td>
                                    <td className="align-top">
                                        {doc.reference_number || "-"}
                                    </td>
                                    <td className="align-top">
                                        {new Date(doc.uploaded_at).toLocaleDateString()}
                                    </td>
                                    <td className="text-end pe-3 align-top">
                                        <a
                                            href={doc.file_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-sm"
                                            style={{ backgroundColor: "#8B0000", color: "#fff" }}
                                        >
                                            View
                                        </a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                ) : (

                    <div className="text-center text-muted py-4">

                        <i
                            className="bi bi-folder2-open"
                            style={{
                                fontSize: "2rem",
                            }}
                        ></i>

                        <p className="mt-2 mb-0">

                            No supplier documents uploaded yet.

                        </p>

                    </div>

                )}

                <div className="text-end p-3">
                    <button
                        className="btn d-flex align-items-center gap-2 ms-auto"
                        style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                        onClick={() => setShowUploadDocumentModal(true)}
                    >
                        <i className="bi bi-upload"></i> Upload Additional Document
                    </button>
                </div>

            </div>


            <AcceptPOModal
                show={showAcceptModal}
                purchaseOrder={purchaseOrder}
                loading={acceptLoading}
                onClose={() => setShowAcceptModal(false)}
                onConfirm={handleAcceptPO}
            />

            <RejectPOModal
                show={showRejectModal}
                purchaseOrder={purchaseOrder}
                loading={rejectLoading}
                onClose={() => setShowRejectModal(false)}
                onConfirm={handleRejectPO}
            />

            <StartDeliveryModal
                show={showStartDeliveryModal}
                purchaseOrder={purchaseOrder}
                loading={startDeliveryLoading}
                onClose={() => setShowStartDeliveryModal(false)}
                onConfirm={handleStartDelivery}
            />

            <DeliverItemsModal
                show={showDeliverModal}
                purchaseOrder={purchaseOrder}
                loading={deliverLoading}
                onClose={() => setShowDeliverModal(false)}
                onConfirm={handleDeliverItems}
            />

            <UploadDocumentModal
                show={showUploadDocumentModal}
                purchaseOrder={purchaseOrder}
                loading={documentLoading}
                onClose={() => setShowUploadDocumentModal(false)}
                onConfirm={handleUploadDocument}
            />

        </SupplierLayout>
    );
};

export default PurchaseOrderDetails;
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import AcceptPOModal from "../../components/supplier/modals/AcceptPOModal";
import RejectPOModal from "../../components/supplier/modals/RejectPOModal";

import UploadDocumentModal from "../../components/purchaseorders/modals/UploadDocumentModal";

import { uploadFile } from "../../services/uploadService";

import { useAlert } from "../../contexts/useAlert";

import {
    getPurchaseOrderDetails,
    acceptPurchaseOrder,
    rejectPurchaseOrder,
    uploadPurchaseOrderDocument,

} from "../../services/purchaseOrderService";

const statusStyles = {
    ISSUED: { bg: "#E7F1FF", color: "#0D6EFD" },
    ACCEPTED: { bg: "#E3F0FF", color: "#15bd82" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
    CANCELLED: { bg: "#FBE7E7", color: "#8B0000" },
};

const responsiveStyles = `
    /* ---- Header: title + status badge + action buttons share one row ---- */
    .po-title-row {
        row-gap: 0.5rem;
        justify-content: space-between;
        align-items: center;
    }

    .po-title-left {
        display: flex;
        align-items: center;
        gap: 0.6rem;
    }

    .po-header-actions {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .po-rfq {
        order: 2;
        width: 100%;
        margin-top: 0.25rem;
    }

    .po-header-actions .btn {
        white-space: nowrap;
        flex-shrink: 0;
        padding: 0.375rem 0.75rem;
        font-size: 0.875rem;
    }

    @media (max-width: 575.98px) {
        .po-header-actions .btn {
            padding: 0.3rem 0.55rem;
            font-size: 0.78rem;
            gap: 0.35rem !important;
        }
    }

    @media (max-width: 600px) {
        .po-header-actions .btn {
            padding: 0.25rem 0.45rem;
            font-size: 0.72rem;
        }
        /* move the actions below the RFQ when the row is too narrow */
        .po-rfq { order: 2; }
        .po-header-actions { order: 3; width: 100%; justify-content: flex-start; }
    }

    /* ---- Items/summary column order (summary drops below the table) ---- */
    .po-summary-col {
        order: 2;
    }

    .po-items-col {
        order: 1;
    }

    @media (min-width: 992px) {
        .po-summary-col {
            order: initial;
        }
        .po-items-col {
            order: initial;
        }
    }

    .po-total-amount-value {
        font-size: clamp(1.3rem, 4vw, 1.8rem);
        word-break: break-word;
    }

    /* ---- Tables: fixed layout + wrapping text so they shrink to fit  ---- */
    /* instead of ever needing a horizontal scrollbar.                   ---- */
    .po-items-table {
        table-layout: fixed;
        width: 100%;
    }

    .po-items-table th,
    .po-items-table td {
        padding: 0.75rem;
        word-break: break-word;
        overflow-wrap: break-word;
    }

    @media (max-width: 767.98px) {
        .po-items-table th,
        .po-items-table td {
            padding: 0.5rem 0.5rem;
            font-size: 0.8rem;
        }
    }

    @media (max-width: 575.98px) {
        .po-items-table th,
        .po-items-table td {
            padding: 0.4rem 0.35rem;
            font-size: 0.72rem;
        }
    }

    @media (max-width: 400px) {
        .po-items-table th,
        .po-items-table td {
            padding: 0.3rem 0.25rem;
            font-size: 0.66rem;
        }

        .po-items-table .bi {
            font-size: 0.66rem;
        }
    }
`;

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showAlert } = useAlert(); d

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    // Accept flow
    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [acceptLoading, setAcceptLoading] = useState(false);

    // Reject flow
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectLoading, setRejectLoading] = useState(false);

    const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);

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
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to fetch data. Please try again."
            })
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

    const formatCurrency = (value) => `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

    const badge = statusStyles[purchaseOrder.status] || statusStyles.ISSUED;

    const handlePrint = () => window.print();

    const handleAcceptPO = async () => {
        try {
            setAcceptLoading(true);
            await acceptPurchaseOrder(purchaseOrder.id);
            setShowAcceptModal(false);
            showAlert({
                type: "success",
                title: "Success",
                message: "PO accepted successfully"
            })
            fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to accept PO. Please try again."
            })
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
            showAlert({
                type: "success",
                title: "Success",
                message: "PO rejected successfully"
            })
        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to reject PO. Please try again."
            })
        } finally {
            setRejectLoading(false);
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

            showAlert({
                type: "success",
                title: "Success",
                message: "Document uploaded successfully"
            })
            setShowUploadDocumentModal(false);
            await fetchPurchaseOrder();

        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to upload document. Please try again."
            })
        }
    };

    return (
        <SupplierLayout>
            <style>{responsiveStyles}</style>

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

            <div className="mb-3">
                <div className="d-flex flex-wrap align-items-center gap-2 po-title-row">
                    <div className="po-title-left">
                        <h4 className="mb-0 fw-bold">{purchaseOrder.po_number}</h4>
                        <span
                            className="badge rounded-pill px-3 py-2"
                            style={{ backgroundColor: badge.bg, color: badge.color, fontWeight: 600, fontSize: "0.75rem" }}
                        >
                            {purchaseOrder.status}
                        </span>
                    </div>

                    <div className="d-flex gap-2 po-header-actions">
                        <button
                            className="btn d-flex align-items-center gap-2"
                            style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                        // onClick={handleDownloadPDF}
                        >
                            <i className="bi bi-download"></i> PDF
                        </button>
                        <button
                            className="btn d-flex align-items-center gap-2"
                            style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                            onClick={handlePrint}
                        >
                            <i className="bi bi-printer"></i> Print
                        </button>
                    </div>

                    <div className="fw-bold mt-1 po-rfq" style={{ color: "#8B0000", fontSize: "0.85rem" }}>RFQ: {purchaseOrder.rfq_number}</div>
                </div>
            </div>



            {/* Items + Total */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-lg-8 po-items-col">
                    <div className="border rounded h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Items</span>
                        </div>
                        <table className="table mb-0 po-items-table">
                            <thead>
                                <tr>
                                    <th className="text-uppercase small fw-semibold ps-3" style={{ width: "18%", color: "#fff", backgroundColor: "#8B0000" }}>Qty</th>
                                    <th className="text-uppercase small fw-semibold" style={{ width: "52%", color: "#fff", backgroundColor: "#8B0000" }}>Item</th>
                                    <th className="text-uppercase small fw-semibold text-end pe-3" style={{ width: "30%", color: "#fff", backgroundColor: "#8B0000" }}>Total</th>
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

                <div className="col-12 col-lg-4 po-summary-col">
                    <div
                        className="rounded p-4 mb-3 shadow-sm"
                        style={{ background: "linear-gradient(135deg, #8B0000 0%, #A10D0D 100%)", color: "#fff" }}
                    >
                        <div className="text-uppercase small fw-semibold mb-2" style={{ letterSpacing: "0.8px", opacity: 0.9 }}>Total Amount</div>
                        <div className="fw-bold po-total-amount-value" style={{ lineHeight: 1.2 }}>{formatCurrency(purchaseOrder.amount)}</div>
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
                                    Purchase Order
                                </h5>

                                <p className="text-muted mb-4">
                                    Please review this Purchase Order before accepting or rejecting it.
                                </p>

                                <div className="d-flex flex-wrap justify-content-end gap-2">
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
                        <div className="alert alert-success mt-4">
                            <h6 className="fw-bold mb-1">
                                Purchase Order Accepted
                            </h6>
                            <p className="mb-0">
                                Purchase order accepted successfully. The procurement process is now complete.
                            </p>
                        </div>

                    )}
                    {purchaseOrder.status === "REJECTED" && (
                        <div className="alert alert-danger mt-4">
                            <h6 className="fw-bold mb-1">
                                Purchase Order Rejected
                            </h6>
                            <p className="mb-0">
                                This Purchase Order has been rejected.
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

                    <table className="table mb-0 po-items-table">

                        <thead>
                            <tr>
                                <th className="text-uppercase small fw-semibold ps-3" style={{ width: "30%", color: "#fff", backgroundColor: "#8B0000" }}>Document</th>
                                <th className="text-uppercase small fw-semibold" style={{ width: "25%", color: "#fff", backgroundColor: "#8B0000" }}>Reference No.</th>
                                <th className="text-uppercase small fw-semibold" style={{ width: "25%", color: "#fff", backgroundColor: "#8B0000" }}>Uploaded Date</th>
                                <th className="text-uppercase small fw-semibold text-end pe-3" style={{ width: "20%", color: "#fff", backgroundColor: "#8B0000" }}>Action</th>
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

            <UploadDocumentModal
                show={showUploadDocumentModal}
                purchaseOrder={purchaseOrder}
                loading={false}
                onClose={() => setShowUploadDocumentModal(false)}
                onConfirm={handleUploadDocument}
            />

        </SupplierLayout >
    );
};

export default PurchaseOrderDetails;
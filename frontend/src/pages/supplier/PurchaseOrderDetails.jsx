import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import AcceptPOModal from "../../components/supplier/modals/AcceptPOModal";
import ConfirmationRejectPOModal from "../../components/supplier/modals/ConfirmationRejectPOModal";
import RejectPOModal from "../../components/supplier/modals/RejectPOModal";

const statusStyles = {
    ISSUED: { bg: "#E6F4EA", color: "#1E7E34" },
    ACCEPTED: { bg: "#E6F4EA", color: "#1E7E34" },
    "IN TRANSIT": { bg: "#FFF3CD", color: "#8A6D00" },
    "IN PROGRESS": { bg: "#E7F1FF", color: "#0D6EFD" },
    COMPLETED: { bg: "#EAEAEA", color: "#555555" },
};

// Hardcoded for now — swap with shared data source / API later
const purchaseOrderDetails = {
    "PO-2026-001": {
        id: "PO-2026-001",
        status: "ISSUED",
        rfq: "RFQ-2026-002",
        category: "IT Equipment",
        issuedDate: "Jun 23, 2026",
        deliveryDeadline: "Jul 7, 2026",
        daysRemaining: 15,
        deliveryAddress: {
            name: "Procurement Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            {
                qty: 5,
                unit: "pcs",
                name: "Laptop Computer",
                description: "Dell Inspiron 15",
                unitPrice: 25000,
                total: 125000,
            },
            {
                qty: 2,
                unit: "pcs",
                name: "Aircon",
                description: "Dell Inspiron 15",
                unitPrice: 50000,
                total: 100000,
            },
        ],
        itemsSubtotal: 225000,
        totalAmount: 242000,
    },
};

const formatCurrency = (value) =>
    `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const PurchaseOrderDetails = () => {
    const { poId } = useParams();
    const navigate = useNavigate();
    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showReasonRejectModal, setShowReasonRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState("");

    const po = useMemo(() => purchaseOrderDetails[poId], [poId]);

    if (!po) {
        return (
            <SupplierLayout>
                <PageHeader title="Purchase Order" subtitle="Order not found." />
                <div className="text-center py-5 text-muted">
                    No purchase order found for "{poId}".
                </div>
            </SupplierLayout>
        );
    }

    const badge = statusStyles[po.status] || statusStyles.ISSUED;

    const handlePrint = () => {
        window.print();
    };

    const handleRejectContinue = () => {
        setShowRejectModal(false);
        setShowReasonRejectModal(true);
    };

    const handleReasonSubmit = () => {
        setShowReasonRejectModal(false);
        setRejectReason("");
    };

    const handleDownloadPDF = () => {
        if (!po) return;

        const printWindow = window.open("", "_blank", "width=900,height=700");
        if (!printWindow) return;

        const itemsRows = po.items
            .map(
                (item) => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.qty} ${item.unit}</td>
                        <td>${formatCurrency(item.unitPrice)}</td>
                        <td>${formatCurrency(item.total)}</td>
                    </tr>
                `
            )
            .join("");

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>${po.id} - Purchase Order</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
                        h1 { margin-bottom: 4px; }
                        .meta { margin-bottom: 16px; color: #555; }
                        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background: #8B0000; color: white; }
                        .summary { margin-top: 16px; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>${po.id}</h1>
                    <div class="meta">Status: ${po.status} | RFQ: ${po.rfq}</div>
                    <p><strong>Category:</strong> ${po.category}</p>
                    <p><strong>Issued Date:</strong> ${po.issuedDate}</p>
                    <p><strong>Delivery Deadline:</strong> ${po.deliveryDeadline}</p>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Unit Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>${itemsRows}</tbody>
                    </table>
                    <div class="summary">Subtotal: ${formatCurrency(po.itemsSubtotal)}</div>
                    <div class="summary">Total Amount: ${formatCurrency(po.totalAmount)}</div>
                </body>
            </html>
        `);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 250);
    };

    return (
        <SupplierLayout>
            <button
                type="button"
                className="btn btn-link p-0 mb-3 d-flex align-items-center gap-2"
                style={{ color: "#8B0000", textDecoration: "none", fontWeight: 1200, fontSize: "1rem" }}
                onClick={() => navigate(-1)}
            >
                <span aria-hidden="true" style={{ fontSize: "1.1rem", lineHeight: 2 }}>
                    ←
                </span>
                <span>Back to Purchase Order</span>
            </button>

            <PageHeader title="Purchase Order Details" subtitle="Review and respond to this purchase order." />

            <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <h4 className="mb-0 fw-bold">{po.id}</h4>
                        <span
                            className="badge rounded-pill px-3 py-2"
                            style={{
                                backgroundColor: badge.bg,
                                color: badge.color,
                                fontWeight: 600,
                                fontSize: "0.75rem",
                            }}
                        >
                            {po.status}
                        </span>
                    </div>
                    <div className="fw-bold" style={{ color: "#8B0000", fontSize: "0.85rem" }}>
                        RFQ: {po.rfq}
                    </div>
                    <div className="text-muted small">{po.category}</div>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn d-flex align-items-center gap-2"
                        style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                        onClick={handleDownloadPDF}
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

            {/* Issued / Delivery info card */}
            <div className="border rounded p-4 mb-4">
                <div className="row mb-3">
                    <div className="col-md-6">
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                            Issued Date
                        </div>
                        <div className="fw-semibold">{po.issuedDate}</div>
                    </div>
                    <div className="col-md-6">
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                            Delivery Deadline
                        </div>
                        <div className="fw-semibold">{po.deliveryDeadline}</div>
                        <div className="small fw-bold" style={{ color: "#8B0000" }}>
                            ({po.daysRemaining} DAYS REMAINING)
                        </div>
                    </div>
                </div>

                <hr />

                <div className="mb-3">
                    <div
                        className="text-uppercase small fw-bold text-muted mb-2 d-flex align-items-center gap-1"
                        style={{ letterSpacing: "0.5px" }}
                    >
                        <i className="bi bi-geo-alt" style={{ color: "#8B0000" }}></i> Delivery Address
                    </div>
                    <div className="fw-bold">{po.deliveryAddress.name}</div>
                    <div className="text-muted">{po.deliveryAddress.line1}</div>
                    <div className="text-muted">{po.deliveryAddress.line2}</div>
                </div>

                <hr />

                <div>
                    <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                        Payment Terms
                    </div>
                    <div className="fw-semibold">{po.paymentTerms}</div>
                </div>
            </div>

            {/* Items + Total */}
            <div className="row g-3 mb-4">
                <div className="col-md-8">
                    <div className="border rounded h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#8B0000", color: "#fff", borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Items</span>
                        </div>
                        <table className="table mb-0">
                            <thead>
                                <tr style={{ backgroundColor: "#fafafa" }}>
                                    <th className="text-uppercase small text-muted fw-semibold ps-3" style={{ width: "15%" }}>Qty</th>
                                    <th className="text-uppercase small text-muted fw-semibold">Item</th>
                                    <th className="text-uppercase small text-muted fw-semibold text-end pe-3">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {po.items.map((item, index) => (
                                    <tr key={index}>
                                        <td className="ps-3 align-top">
                                            {item.qty} {item.unit}
                                        </td>
                                        <td className="align-top">
                                            <div className="fw-bold">{item.name}</div>
                                            <div className="small text-muted">{item.description}</div>
                                            <div className="small text-muted">
                                                {formatCurrency(item.unitPrice)} each
                                            </div>
                                        </td>
                                        <td className="text-end pe-3 align-top fw-semibold">
                                            {formatCurrency(item.total)}
                                        </td>
                                    </tr>
                                ))}
                                <tr>
                                    <td colSpan="2" className="ps-3 fw-bold border-top">
                                        Total
                                    </td>
                                    <td className="text-end pe-3 fw-bold border-top">
                                        {formatCurrency(po.itemsSubtotal)}
                                    </td>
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
                        <div className="text-uppercase small fw-semibold mb-2" style={{ letterSpacing: "0.8px", opacity: 0.9 }}>
                            Total Amount
                        </div>
                        <div className="fw-bold" style={{ fontSize: "1.8rem", lineHeight: 1.2 }}>
                            {formatCurrency(po.totalAmount)}
                        </div>
                    </div>

                    <div
                        className="rounded p-3 d-flex gap-2 shadow-sm"
                        style={{ backgroundColor: "#FFF8F8", border: "1px solid #f0d6d6" }}
                    >
                        <i className="bi bi-exclamation-circle mt-1" style={{ color: "#8B0000", fontSize: "1rem" }}></i>
                        <div>
                            <div className="fw-bold small mb-1" style={{ color: "#8B0000" }}>
                                Standard Terms
                            </div>
                            <div className="small text-muted" style={{ lineHeight: 1.5 }}>
                                By accepting this PO, you agree to the procurement terms and conditions as
                                established by the Institutional Procurement Authority.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action buttons */}
            <div className="d-flex justify-content-end gap-2">
                <button
                    className="btn btn-outline-secondary px-4"
                    onClick={() => setShowRejectModal(true)}
                >
                    Decline PO
                </button>
                <button
                    className="btn px-4"
                    style={{ backgroundColor: "#8B0000", color: "#fff" }}
                    onClick={() => setShowAcceptModal(true)}
                >
                    Accept PO
                </button>
            </div>

            {/* Modals */}
            <AcceptPOModal
                show={showAcceptModal}
                onClose={() => setShowAcceptModal(false)}
                po={po}
                onConfirm={() => {
                    setShowAcceptModal(false);
                    // navigate or update status after confirming, depende sa flow niyo
                }}
            />

            <ConfirmationRejectPOModal
                show={showRejectModal}
                onClose={() => setShowRejectModal(false)}
                po={po}
                onContinue={handleRejectContinue}
            />

            <RejectPOModal
                show={showReasonRejectModal}
                onClose={() => {
                    setShowReasonRejectModal(false);
                    setRejectReason("");
                }}
                po={po}
                reason={rejectReason}
                setReason={setRejectReason}
                onConfirm={handleReasonSubmit}
            />
        </SupplierLayout>
    );
};

export default PurchaseOrderDetails;
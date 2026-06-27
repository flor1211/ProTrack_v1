import { useNavigate } from "react-router-dom";

const formatCurrency = (value) =>
    `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const AcceptPOModal = ({ show, onClose, po, onConfirm }) => {
    const navigate = useNavigate();

    if (!show) return null;
    if (!po) return null;

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{ position: "fixed", inset: 0, zIndex: 1050, backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
        >
            <div className="modal-dialog modal-dialog-centered my-4" style={{ maxWidth: "480px" }}>
                <div
                    className="modal-content position-relative"
                    style={{ borderRadius: "12px", border: "none", overflow: "hidden" }}
                >
                    {/* Header */}
                    <div
                        className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2"
                        style={{ backgroundColor: "#fff", color: "#8B0000" }}
                    >
                        <h5 className="mb-0 fw-bold">Accept Purchase Order</h5>
                        <button
                            type="button"
                            className="btn-close"
                            style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                            onClick={onClose}
                        />
                    </div>

                    <div className="px-4 py-4">
                        {/* PO ID + status row */}
                        <div className="border rounded mb-3 overflow-hidden">
                            <div
                                className="d-flex justify-content-between align-items-center px-3 py-3"
                                style={{ backgroundColor: "#F0F6FF" }}
                            >
                                <div className="d-flex align-items-center gap-2">
                                    <i className="bi bi-file-earmark-text" style={{ color: "#555" }}></i>
                                    <span className="fw-bold">{po.id}</span>
                                </div>
                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{ backgroundColor: "#E6F4EA", color: "#1E7E34", fontWeight: 600, fontSize: "0.7rem" }}
                                >
                                    ACCEPTED
                                </span>
                            </div>
                        </div>

                        {/* Issue date / Delivery deadline */}
                        <div className="row mb-3">
                            <div className="col-6">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Issue Date</div>
                                <div className="fw-semibold">{po.issuedDate}</div>
                            </div>
                            <div className="col-6 text-end">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Delivery Deadline</div>
                                <div className="fw-semibold">{po.deliveryDeadline}</div>
                            </div>
                        </div>

                        {/* Delivery address */}
                        <div className="mb-3">
                            <div
                                className="text-uppercase small text-muted mb-1 d-flex align-items-center gap-1"
                                style={{ letterSpacing: "0.5px" }}
                            >
                                <i className="bi bi-geo-alt"></i> Delivery Address
                            </div>
                            <div className="fw-semibold">{po.deliveryAddress?.name}</div>
                            <div className="small text-muted">{po.deliveryAddress?.line1}</div>
                            <div className="small text-muted">{po.deliveryAddress?.line2}</div>
                        </div>

                        {/* Payment terms / Total amount */}
                        <div className="row mb-3">
                            <div className="col-6">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Payment Terms</div>
                                <div className="fw-semibold">{po.paymentTerms}</div>
                            </div>
                            <div className="col-6 text-end">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Total Amount</div>
                                <div className="fw-bold" style={{ color: "#8B0000" }}>
                                    {formatCurrency(po.totalAmount)}
                                </div>
                            </div>
                        </div>

                        {/* Items table */}
                        {po.items && po.items.length > 0 && (
                            <div className="border rounded mb-4 overflow-hidden">
                                <div
                                    className="px-3 py-2 fw-bold small"
                                    style={{ backgroundColor: "#8B0000", color: "#fff", letterSpacing: "0.5px" }}
                                >
                                    Items
                                </div>
                                <table className="table table-sm mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: "#fafafa" }}>
                                            <th className="text-uppercase small text-muted fw-semibold ps-3" style={{ fontSize: "0.7rem" }}>Qty</th>
                                            <th className="text-uppercase small text-muted fw-semibold" style={{ fontSize: "0.7rem" }}>Item</th>
                                            <th className="text-uppercase small text-muted fw-semibold text-end pe-3" style={{ fontSize: "0.7rem" }}>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {po.items.map((item, index) => (
                                            <tr key={index}>
                                                <td className="ps-3 align-top small">{item.qty} {item.unit}</td>
                                                <td className="align-top">
                                                    <div className="fw-semibold small">{item.name}</div>
                                                    <div className="text-muted" style={{ fontSize: "0.72rem" }}>{item.description}</div>
                                                    <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                                                        {formatCurrency(item.unitPrice)} each
                                                    </div>
                                                </td>
                                                <td className="text-end pe-3 align-top fw-semibold small">
                                                    {formatCurrency(item.total)}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr style={{ backgroundColor: "#fafafa" }}>
                                            <td colSpan="2" className="ps-3 fw-bold small border-top">Subtotal</td>
                                            <td className="text-end pe-3 fw-bold small border-top">
                                                {formatCurrency(po.itemsSubtotal)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Success message */}
                        <div
                            className="rounded p-3 mb-4 d-flex gap-2"
                            style={{ backgroundColor: "#F0FAF2", border: "1px solid #C3E6CB" }}
                        >
                            <i className="bi bi-check-circle-fill mt-1" style={{ color: "#1E7E34", fontSize: "0.95rem", flexShrink: 0 }}></i>
                            <p className="small mb-0" style={{ color: "#155724", lineHeight: 1.5 }}>
                                You have successfully accepted <strong>{po.id}</strong>. The procurement process is now
                                underway, and all stakeholders have been notified of your confirmation.
                            </p>
                        </div>

                        {/* Buttons */}
                        <button
                            type="button"
                            className="btn w-100 fw-semibold mb-2"
                            style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.7rem" }}
                            onClick={() => navigate("/supplier/delivery-management")}
                        >
                            <i className="bi bi-truck me-2"></i>Update Delivery Status
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100 fw-semibold"
                            style={{ padding: "0.7rem" }}
                            onClick={() => navigate("/supplier/purchase-orders")}
                        >
                            Back to Purchase Orders
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AcceptPOModal;
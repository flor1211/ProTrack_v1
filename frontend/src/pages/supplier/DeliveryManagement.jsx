import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import DeliveryStatusModal from "../../components/supplier/modals/DeliveryStatusModal";

const deliveryData = {
    poNumber: "PO-2026-001",
    vendor: "Global Supply Logistics Corp",
    lastUpdate: "Jun 27, 2026 • 02:15 PM",
    estDelivery: "Jun 30, 2026",
    currentStatus: "IN TRANSIT",
    timeline: [
        {
            key: "accepted",
            label: "PO Accepted",
            date: "Jun 25, 2026 • 10:45 AM",
            description: "Order verified and processed by the vendor.",
            done: true,
            active: false,
        },
        {
            key: "preparing",
            label: "Preparing Shipment",
            date: "Jun 26, 2026 • 09:30 AM",
            description: "Items picked, packed and ready for carrier pickup.",
            done: true,
            active: false,
        },
        {
            key: "in_transit",
            label: "In Transit",
            date: "Jun 27, 2026 • 02:15 PM",
            description: "Currently en route to local distribution hub.",
            done: true,
            active: true,
        },
        {
            key: "delivered",
            label: "Delivered",
            date: null,
            description: "Pending",
            done: false,
            active: false,
        },
        {
            key: "completed",
            label: "Completed",
            date: null,
            description: "Pending",
            done: false,
            active: false,
        },
    ],
};

const statusOptions = [
    "PO Accepted",
    "Preparing Shipment",
    "In Transit",
    "Delivered",
    "Completed",
];

const statusBadgeStyle = {
    "IN TRANSIT": { bg: "#FFF3CD", color: "#8A6D00" },
    ACCEPTED: { bg: "#E6F4EA", color: "#1E7E34" },
    "IN PROGRESS": { bg: "#E7F1FF", color: "#0D6EFD" },
    COMPLETED: { bg: "#EAEAEA", color: "#555555" },
    DELIVERED: { bg: "#E6F4EA", color: "#1E7E34" },
};

const StepIcon = ({ stepKey }) => {
    const color = "#fff";
    const icons = {
        accepted: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4L19 7" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        preparing: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="8" width="18" height="13" rx="2" stroke={color} strokeWidth="2" />
                <path d="M8 8V6a4 4 0 018 0v2" stroke={color} strokeWidth="2" strokeLinecap="round" />
                <path d="M12 13v3M10.5 14.5h3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
            </svg>
        ),
        in_transit: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M1 8h13v9H1z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 11h4l3 3v3h-7V11z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="5.5" cy="18.5" r="1.5" stroke={color} strokeWidth="1.5" />
                <circle cx="18.5" cy="18.5" r="1.5" stroke={color} strokeWidth="1.5" />
            </svg>
        ),
        delivered: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 22V12h6v10" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        completed: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
                <path d="M8 12l3 3 5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    };
    return icons[stepKey] || null;
};

const DeliveryManagement = () => {
    const navigate = useNavigate();

    const [nextStatus, setNextStatus] = useState("In Transit");
    const [trackingNumber, setTrackingNumber] = useState("TRK123456789PH");
    const [remarks, setRemarks] = useState("Items are on the way to delivery location.");
    const [notifyStakeholders, setNotifyStakeholders] = useState(true);
    const [showStatusModal, setShowStatusModal] = useState(false);

    const badge = statusBadgeStyle[deliveryData.currentStatus] || { bg: "#FFF3CD", color: "#8A6D00" };

    const handleSubmit = () => {
        if (!nextStatus) return;
        setShowStatusModal(true);
    };

    const handleCancel = () => {
        navigate(-1);
    };

    return (
        <SupplierLayout>

            {/* Page header + badge */}
            <div className="d-flex align-items-center gap-3 mb-1">
                <h4 className="mb-0 fw-bold">Delivery Management</h4>
                <span
                    className="badge rounded-pill px-3 py-2"
                    style={{ backgroundColor: badge.bg, color: badge.color, fontWeight: 700, fontSize: "0.78rem" }}
                >
                    {deliveryData.currentStatus}
                </span>
            </div>
            <p className="text-muted small mb-4">Track and update the delivery status of your accepted purchase orders.</p>

            {/* Info card */}
            <div className="border rounded p-4 mb-4">
                <div className="row g-3">
                    <div className="col-6 col-md-3">
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                            Purchase Order
                        </div>
                        <div className="fw-bold">{deliveryData.poNumber}</div>
                    </div>
                    <div className="col-6 col-md-3" style={{ borderLeft: "1px solid #eee", paddingLeft: "1.5rem" }}>
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                            Vendor
                        </div>
                        <div className="fw-semibold">{deliveryData.vendor}</div>
                    </div>
                    <div className="col-6 col-md-3" style={{ borderLeft: "1px solid #eee", paddingLeft: "1.5rem" }}>
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                            Last Update
                        </div>
                        <div className="fw-semibold">{deliveryData.lastUpdate}</div>
                    </div>
                    <div className="col-6 col-md-3"></div>
                </div>

                <hr className="my-3" />

                <div>
                    <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>
                        Est. Delivery
                    </div>
                    <div className="fw-bold" style={{ fontSize: "1.05rem" }}>{deliveryData.estDelivery}</div>
                </div>
            </div>

            {/* Two-column body */}
            <div className="row g-4">
                {/* LEFT — Tracking Timeline */}
                <div className="col-md-5">
                    <div className="border rounded p-4 h-100" style={{ backgroundColor: "#F7F8FA" }}>
                        <div
                            className="text-uppercase small fw-bold mb-4"
                            style={{ letterSpacing: "1px", color: "#555" }}
                        >
                            Tracking Timeline
                        </div>

                        <div className="d-flex flex-column">
                            {deliveryData.timeline.map((step, index) => {
                                const isLast = index === deliveryData.timeline.length - 1;
                                return (
                                    <div key={step.key} className="d-flex gap-3">
                                        <div
                                            className="d-flex flex-column align-items-center"
                                            style={{ width: "36px", flexShrink: 0 }}
                                        >
                                            <div
                                                className="d-flex align-items-center justify-content-center rounded-circle"
                                                style={{
                                                    width: "36px",
                                                    height: "36px",
                                                    backgroundColor: step.done ? "#8B0000" : "#E0E0E0",
                                                    flexShrink: 0,
                                                    zIndex: 1,
                                                }}
                                            >
                                                <StepIcon stepKey={step.key} />
                                            </div>
                                            {!isLast && (
                                                <div
                                                    style={{
                                                        width: "2px",
                                                        flexGrow: 1,
                                                        minHeight: "36px",
                                                        backgroundColor: step.done ? "#8B0000" : "#E0E0E0",
                                                        margin: "4px 0",
                                                    }}
                                                />
                                            )}
                                        </div>

                                        <div className="pb-4" style={{ paddingTop: "6px" }}>
                                            <div
                                                className="fw-bold"
                                                style={{
                                                    color: step.active ? "#8B0000" : step.done ? "#222" : "#AAA",
                                                    fontSize: "0.92rem",
                                                }}
                                            >
                                                {step.label}
                                            </div>
                                            {step.date && (
                                                <div
                                                    className="small mb-1"
                                                    style={{
                                                        color: step.active ? "#8B0000" : "#777",
                                                        fontWeight: step.active ? 600 : 400,
                                                    }}
                                                >
                                                    {step.date}
                                                </div>
                                            )}
                                            <div className="small" style={{ color: step.done ? "#555" : "#BBB" }}>
                                                {step.description}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* RIGHT — Update Delivery Status form */}
                <div className="col-md-7">
                    <div className="border rounded p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div
                                className="text-uppercase small fw-bold"
                                style={{ letterSpacing: "1px", color: "#555" }}
                            >
                                Update Delivery Status
                            </div>
                            <span className="small" style={{ color: "#8B0000" }}>* Required field</span>
                        </div>

                        <div className="row g-3 mb-3">
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold mb-1">
                                    Next Status <span style={{ color: "#D92D20" }}>*</span>
                                </label>
                                <select
                                    className="form-select"
                                    value={nextStatus}
                                    onChange={(e) => setNextStatus(e.target.value)}
                                >
                                    <option value="">Select status</option>
                                    {statusOptions.map((opt) => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label small fw-semibold mb-1">
                                    Tracking Number{" "}
                                    <span className="text-muted fw-normal">(Optional)</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="e.g. TRK123456789PH"
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label small fw-semibold mb-1">
                                Remarks{" "}
                                <span className="text-muted fw-normal">(Optional)</span>
                            </label>
                            <textarea
                                className="form-control"
                                rows="5"
                                placeholder="Add any notes about the delivery update..."
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                style={{ resize: "none" }}
                            />
                        </div>

                        <div className="form-check mb-4">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="notifyCheck"
                                checked={notifyStakeholders}
                                onChange={(e) => setNotifyStakeholders(e.target.checked)}
                                style={{ accentColor: "#8B0000" }}
                            />
                            <label className="form-check-label small" htmlFor="notifyCheck">
                                Notify stakeholders and vendor upon submission
                            </label>
                        </div>

                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn fw-semibold d-flex align-items-center gap-2"
                                style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.7rem 1.25rem" }}
                                disabled={!nextStatus}
                                onClick={handleSubmit}
                            >
                                <i className="bi bi-arrow-repeat"></i>
                                Update Delivery Status
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-secondary fw-semibold px-4"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div
                className="d-flex justify-content-between align-items-center mt-5 pt-3"
                style={{ borderTop: "1px solid #eee", fontSize: "0.78rem", color: "#999" }}
            >
                <span>© 2026 ProTrack Institutional Procurement Systems. All Rights Reserved.</span>
                <div className="d-flex gap-3">
                    <span style={{ cursor: "pointer" }}>System Status</span>
                    <span style={{ cursor: "pointer" }}>Compliance Protocol</span>
                    <span style={{ cursor: "pointer" }}>Privacy Policy</span>
                </div>
            </div>

            {/* Delivery Status Modal */}
            <DeliveryStatusModal
                show={showStatusModal}
                onClose={() => setShowStatusModal(false)}
                poNumber={deliveryData.poNumber}
                updatedStatus={nextStatus}
                timestamp={deliveryData.lastUpdate}
                onReturn={() => setShowStatusModal(false)}
                onViewHistory={() => setShowStatusModal(false)}
            />
        </SupplierLayout>
    );
};

export default DeliveryManagement;
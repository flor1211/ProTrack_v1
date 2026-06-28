import { useNavigate } from "react-router-dom";

const DeliveryStatusModal = ({ show, onClose, poNumber, updatedStatus, timestamp, onReturn, onViewHistory }) => {
    const navigate = useNavigate();
    
    if (!show) return null;

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{ position: "fixed", inset: 0, zIndex: 1050, backgroundColor: "rgba(0,0,0,0.5)" }}
        >
            <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: "480px" }}>
                <div
                    className="modal-content"
                    style={{
                        borderRadius: "12px",
                        border: "none",
                        overflow: "hidden",
                        borderBottom: "4px solid #8B0000",
                    }}
                >
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2" style={{ backgroundColor: "#fff", color: "#8B0000" }}>
                        <h5 className="mb-0 fw-bold">Delivery Status</h5>
                        <button
                            type="button"
                            className="btn-close"
                            style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="px-4 pt-3 pb-4 text-center">
                        {/* Success icon */}
                        <div
                            className="d-flex align-items-center justify-content-center mx-auto mb-4"
                            style={{
                                width: "64px",
                                height: "64px",
                                backgroundColor: "#8B0000",
                                borderRadius: "16px",
                            }}
                        >
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M5 13l4 4L19 7"
                                    stroke="#fff"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>

                        {/* Title */}
                        <h5 className="fw-bold mb-2">Delivery Status Updated</h5>

                        {/* Description */}
                        <p className="small text-muted mb-4 px-2" style={{ lineHeight: 1.6 }}>
                            The status for Purchase Order{" "}
                            <strong>{poNumber}</strong> has been successfully updated to{" "}
                            <strong style={{ color: "#8B0000" }}>"{updatedStatus}"</strong>. All relevant
                            stakeholders have been notified.
                        </p>

                        {/* Info card */}
                        <div className="border rounded mb-4 text-start overflow-hidden">
                            {/* PO ID row */}
                            <div
                                className="d-flex justify-content-between align-items-center px-3 py-3"
                                style={{ backgroundColor: "#F7F8FA" }}
                            >
                                <div>
                                    <div
                                        className="text-uppercase small text-muted mb-1"
                                        style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}
                                    >
                                        Purchase Order ID
                                    </div>
                                    <div className="fw-bold">{poNumber}</div>
                                </div>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M4 6h16M4 10h16M4 14h10"
                                        stroke="#AAA"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                    <rect x="3" y="3" width="18" height="18" rx="2" stroke="#AAA" strokeWidth="1.5" />
                                </svg>
                            </div>

                            <hr className="m-0" />

                            {/* Updated Status row */}
                            <div
                                className="d-flex justify-content-between align-items-center px-3 py-3"
                                style={{ backgroundColor: "#F7F8FA" }}
                            >
                                <div>
                                    <div
                                        className="text-uppercase small text-muted mb-1"
                                        style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}
                                    >
                                        Updated Status
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <span
                                            style={{
                                                width: "8px",
                                                height: "8px",
                                                borderRadius: "50%",
                                                backgroundColor: "#8B0000",
                                                display: "inline-block",
                                                flexShrink: 0,
                                            }}
                                        />
                                        <span className="fw-bold" style={{ color: "#8B0000" }}>
                                            {updatedStatus}
                                        </span>
                                    </div>
                                </div>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M1 8h13v9H1z"
                                        stroke="#AAA"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M14 11h4l3 3v3h-7V11z"
                                        stroke="#AAA"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <circle cx="5.5" cy="18.5" r="1.5" stroke="#AAA" strokeWidth="1.5" />
                                    <circle cx="18.5" cy="18.5" r="1.5" stroke="#AAA" strokeWidth="1.5" />
                                </svg>
                            </div>

                            <hr className="m-0" />

                            {/* Timestamp row */}
                            <div
                                className="d-flex justify-content-between align-items-center px-3 py-3"
                                style={{ backgroundColor: "#F7F8FA" }}
                            >
                                <div>
                                    <div
                                        className="text-uppercase small text-muted mb-1"
                                        style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}
                                    >
                                        Timestamp
                                    </div>
                                    <div className="fw-semibold">{timestamp}</div>
                                </div>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="9" stroke="#AAA" strokeWidth="1.8" />
                                    <path
                                        d="M12 7v5l3 3"
                                        stroke="#AAA"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Buttons */}
                        <button
                            type="button"
                            className="btn w-100 mb-2 fw-semibold"
                            style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.65rem" }}
                            onClick={() => navigate("/supplier/purchase-orders")}
                        >
                            Return to Purchase Order
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
                            style={{ padding: "0.65rem" }}
                            onClick={onViewHistory}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M3 3v5h5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M12 7v5l4 2"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            View Tracking History
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeliveryStatusModal;
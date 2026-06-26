import { useState } from "react";
import ConfirmationReasonRejectPOModal from "./ConfirmationReasonRejectPOModal";

const rejectionReasons = [
    "Unable to meet delivery deadline",
    "Pricing discrepancy",
    "Insufficient stock / inventory",
    "Incorrect item specifications",
    "Payment terms not acceptable",
    "Other",
];

const ReasonRejectPOModal = ({ show, onClose, onConfirm, po }) => {
    const [reason, setReason] = useState("");
    const [remarks, setRemarks] = useState("");
    const [showConfirmation, setShowConfirmation] = useState(false);

    if (!show) return null;

    const handleSubmit = () => {
        if (!reason.trim() || !remarks.trim()) {
            return;
        }
        setShowConfirmation(true);
    };

    const handleConfirm = () => {
        onConfirm?.({ reason, remarks });
        setShowConfirmation(false);
    };

    const handleCloseConfirmation = () => {
        setShowConfirmation(false);
        onClose?.();
    };

    return (
        <>
            {!showConfirmation && (
            <div
                className="modal d-block"
                tabIndex="-1"
                style={{ position: "fixed", inset: 0, zIndex: 1040, backgroundColor: "rgba(0,0,0,0.5)" }}
            >
            <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: "380px" }}>
                <div
                    className="modal-content position-relative"
                    style={{
                        borderRadius: "12px",
                        border: "none",
                        overflow: "hidden",
                        borderBottom: "4px solid #8B0000",
                    }}
                >
                    {/* Close button */}
                    <button
                        type="button"
                        className="btn-close position-absolute"
                        style={{ top: "16px", right: "16px", zIndex: 1 }}
                        onClick={onClose}
                    ></button>

                    <div className="px-4 pt-5 pb-4">
                        {/* Icon */}
                        <div
                            className="d-flex align-items-center justify-content-center mx-auto mb-4 position-relative"
                            style={{
                                width: "64px",
                                height: "64px",
                                backgroundColor: "#E7EAEE",
                                borderRadius: "16px",
                            }}
                        >
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M6 2C5.45 2 5 2.45 5 3V21C5 21.55 5.45 22 6 22H18C18.55 22 19 21.55 19 21V8L13 2H6Z"
                                    fill="#8A93A3"
                                />
                                <path d="M13 2V8H19L13 2Z" fill="#707A8C" />
                                <rect x="7.5" y="11" width="9" height="1.4" rx="0.7" fill="#fff" />
                                <rect x="7.5" y="14" width="9" height="1.4" rx="0.7" fill="#fff" />
                                <rect x="7.5" y="17" width="6" height="1.4" rx="0.7" fill="#fff" />
                            </svg>

                            {/* X badge */}
                            <div
                                className="d-flex align-items-center justify-content-center position-absolute"
                                style={{
                                    width: "26px",
                                    height: "26px",
                                    backgroundColor: "#D92D20",
                                    borderRadius: "8px",
                                    bottom: "-4px",
                                    right: "-4px",
                                    border: "2px solid #fff",
                                }}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M6 6L18 18M18 6L6 18"
                                        stroke="#fff"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Title */}
                        <h5 className="fw-bold text-center mb-4 px-2">
                            Are you sure you want to reject this Purchase Order?
                        </h5>

                        {/* Select Reason */}
                        <label className="form-label small mb-1">
                            Select Reason <span style={{ color: "#D92D20" }}>*</span>
                        </label>
                        <select
                            className="form-select mb-3"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        >
                            <option value="">Select a reason</option>
                            {rejectionReasons.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>

                        {/* Remarks */}
                        <label className="form-label small mb-1">
                            Remarks / Additional Details <span style={{ color: "#D92D20" }}>*</span>
                        </label>
                        <textarea
                            className="form-control mb-1"
                            rows="3"
                            maxLength={500}
                            placeholder="Please provide more details about why you are rejecting this order."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                        />
                        <div className="text-end small text-muted mb-3">
                            {remarks.length}/500
                        </div>

                        {/* Warning notice */}
                        <div
                            className="d-flex gap-2 text-start rounded p-3 mb-4"
                            style={{ backgroundColor: "#FCE9E9" }}
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                style={{ flexShrink: 0, marginTop: "2px" }}
                            >
                                <circle cx="12" cy="12" r="9" stroke="#D92D20" strokeWidth="2" />
                                <rect x="11" y="7" width="2" height="6" rx="1" fill="#D92D20" />
                                <rect x="11" y="15" width="2" height="2" rx="1" fill="#D92D20" />
                            </svg>
                            <span className="small" style={{ color: "#8A1F1F" }}>
                                Rejection will notify the Procurement Office. You may be invited to discuss
                                or clarify if needed.
                            </span>
                        </div>

                        {/* Buttons */}
                        <button
                            type="button"
                            className="btn w-100 mb-2 fw-semibold"
                            style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.65rem" }}
                            disabled={!reason || !remarks}
                            onClick={handleSubmit}
                        >
                            Submit Rejection
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100 fw-semibold"
                            style={{ padding: "0.65rem" }}
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
            )}

        <ConfirmationReasonRejectPOModal
            show={showConfirmation}
            onClose={handleCloseConfirmation}
            onConfirm={handleConfirm}
            po={po}
            reason={reason}
            remarks={remarks}
        />
        </>
    );
};

export default ReasonRejectPOModal;
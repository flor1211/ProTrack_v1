import { useEffect, useState } from "react";

const rejectionReasons = [
    "Pricing discrepancy",
    "Insufficient stock / inventory",
    "Incorrect item specifications",
    "Payment terms not acceptable",
    "Other",
];

const formatCurrency = (value) =>
    `₱${Number(value).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const RejectPOModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
    loading = false,
}) => {

    const [reason, setReason] = useState("");
    const [remarks, setRemarks] = useState("");

    useEffect(() => {

        if (show) {

            setReason("");
            setRemarks("");

        }

    }, [show]);

    if (!show || !purchaseOrder) return null;

    const handleSubmit = () => {

        if (!reason) {

            alert("Please select a reason.");

            return;

        }

        if (!remarks.trim()) {

            alert("Please provide remarks.");

            return;

        }

        onConfirm({
            reason,
            remarks,
        });

    };

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 1050,
                backgroundColor: "rgba(0,0,0,0.5)",
            }}
        >
            <div
                className="modal-dialog modal-dialog-centered"
                style={{ maxWidth: "420px" }}
            >
                <div
                    className="modal-content"
                    style={{
                        borderRadius: "12px",
                        border: "none",
                        overflow: "hidden",
                        borderBottom: "4px solid var(--brand-primary)",
                    }}
                >
                    {/* Header */}
                    <div
                        className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2"
                        style={{
                            backgroundColor: "#fff",
                            color: "#8B0000",
                        }}
                    >
                        <h5 className="mb-0 fw-bold">
                            Reject Purchase Order
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="px-4 pt-4 pb-4">

                        {/* Icon */}

                        <div
                            className="d-flex align-items-center justify-content-center mx-auto mb-4 position-relative"
                            style={{
                                width: "64px",
                                height: "64px",
                                backgroundColor: "#FFF5F5",
                                borderRadius: "16px",
                            }}
                        >
                            <svg
                                width="28"
                                height="28"
                                viewBox="0 0 24 24"
                                fill="none"
                            >
                                <path
                                    d="M6 2C5.45 2 5 2.45 5 3V21C5 21.55 5.45 22 6 22H18C18.55 22 19 21.55 19 21V8L13 2H6Z"
                                    fill="#8B0000"
                                />

                                <path
                                    d="M13 2V8H19L13 2Z"
                                    fill="#8B0000"
                                />

                                <rect
                                    x="7.5"
                                    y="11"
                                    width="9"
                                    height="1.4"
                                    rx="0.7"
                                    fill="#fff"
                                />

                                <rect
                                    x="7.5"
                                    y="14"
                                    width="9"
                                    height="1.4"
                                    rx="0.7"
                                    fill="#fff"
                                />

                                <rect
                                    x="7.5"
                                    y="17"
                                    width="6"
                                    height="1.4"
                                    rx="0.7"
                                    fill="#fff"
                                />
                            </svg>

                            <div
                                className="d-flex align-items-center justify-content-center position-absolute"
                                style={{
                                    width: "26px",
                                    height: "26px",
                                    backgroundColor: "#8B0000",
                                    borderRadius: "50%",
                                    bottom: "-4px",
                                    right: "-4px",
                                    border: "2px solid #fff",
                                }}
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <path
                                        d="M6 6L18 18M18 6L6 18"
                                        stroke="#fff"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* PO Information */}

                        <div className="border rounded mb-4">

                            <div className="row p-3">

                                <div className="col-5 text-muted">
                                    PO Number
                                </div>

                                <div className="col-7 fw-bold">
                                    {purchaseOrder.po_number}
                                </div>

                            </div>

                            <hr className="my-0" />


                            <div className="row p-3">

                                <div className="col-5 text-muted">
                                    Amount
                                </div>

                                <div className="col-7 fw-bold text-danger">
                                    {formatCurrency(
                                        purchaseOrder.amount
                                    )}
                                </div>

                            </div>

                        </div>

                        {/* Reason */}

                        <label className="form-label small fw-semibold">
                            Reason
                            <span className="text-danger"> *</span>
                        </label>

                        <select
                            className="form-select mb-3"
                            value={reason}
                            onChange={(e) =>
                                setReason(e.target.value)
                            }
                        >
                            <option value="">
                                Select a reason
                            </option>

                            {rejectionReasons.map((item) => (

                                <option
                                    key={item}
                                    value={item}
                                >
                                    {item}
                                </option>

                            ))}
                        </select>

                        {/* Remarks */}

                        <label className="form-label small fw-semibold">
                            Remarks
                            <span className="text-danger"> *</span>
                        </label>

                        <textarea
                            className="form-control"
                            rows={4}
                            maxLength={500}
                            placeholder="Please provide additional details."
                            value={remarks}
                            onChange={(e) =>
                                setRemarks(e.target.value)
                            }
                        />

                        <div className="text-end small text-muted mt-1 mb-3">
                            {remarks.length}/500
                        </div>

                        {/* Warning */}

                        <div
                            className="rounded p-3 mb-4"
                            style={{
                                backgroundColor: "#FCE9E9",
                            }}
                        >
                            <div
                                className="small"
                                style={{
                                    color: "#8A1F1F",
                                }}
                            >
                                Rejecting this Purchase Order will
                                immediately notify the Procurement
                                Office. This action cannot be undone.
                            </div>
                        </div>

                        {/* Buttons */}

                        <button
                            type="button"
                            className="btn w-100 mb-2 fw-semibold"
                            style={{
                                backgroundColor: "#8B0000",
                                color: "#fff",
                            }}
                            disabled={loading}
                            onClick={handleSubmit}
                        >
                            {loading
                                ? "Rejecting..."
                                : "Reject Purchase Order"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default RejectPOModal;

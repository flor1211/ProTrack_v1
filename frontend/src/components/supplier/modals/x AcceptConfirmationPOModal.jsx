import { useNavigate } from "react-router-dom";

const formatCurrency = (value) =>
    `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const AcceptConfirmationPOModal = ({
    show,
    onClose,
    purchaseOrder,
    onViewDetails,
}) => {

    const navigate = useNavigate();

    if (!show) return null;
    if (!purchaseOrder) return null;

    const handleBackToPurchaseOrder = () => {
        onClose();
        navigate("/supplier/purchase-orders");
    };

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{ position: "fixed", inset: 0, zIndex: 1050, backgroundColor: "rgba(0,0,0,0.5)" }}
        >
            <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: "380px" }}>
                <div
                    className="modal-content"
                    style={{ borderRadius: "12px", border: "none", overflow: "hidden", borderBottom: "4px solid #8B0000" }}
                >
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2" style={{ backgroundColor: "#fff", color: "#8B0000" }}>
                        <h5 className="mb-0 fw-bold">Accept Purchase Order</h5>
                        <button
                            type="button"
                            className="btn-close"
                            style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="px-4 pt-3 pb-4 text-center">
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
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M6 2C5.45 2 5 2.45 5 3V21C5 21.55 5.45 22 6 22H18C18.55 22 19 21.55 19 21V8L13 2H6Z"
                                    fill="#8B0000"
                                />
                                <path d="M13 2V8H19L13 2Z" fill="#8B0000" />
                                <rect x="7.5" y="11" width="9" height="1.4" rx="0.7" fill="#fff" />
                                <rect x="7.5" y="14" width="9" height="1.4" rx="0.7" fill="#fff" />
                                <rect x="7.5" y="17" width="6" height="1.4" rx="0.7" fill="#fff" />
                            </svg>

                            {/* Checkmark badge */}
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
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M5 13L9 17L19 7"
                                        stroke="#fff"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                        </div>

                        <h5 className="fw-bold mb-2">Congratulations!</h5>
                        <p className="small text-muted mb-4 px-2" style={{ lineHeight: 1.6 }}>
                            You have successfully accepted <strong>{purchaseOrder.po_number}</strong>. The procurement process is now
                            underway, and all stakeholders have been notified of your confirmation.
                        </p>

                        {/* Info card */}
                        <div className="border rounded mb-4 text-start overflow-hidden">
                            <div className="d-flex justify-content-between align-items-center px-3 py-3" style={{ backgroundColor: "#F7F8FA" }}>
                                <div>
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Purchase Order
                                    </div>
                                    <div className="fw-bold">{purchaseOrder.po_number}</div>
                                </div>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <path d="M4 6h16M4 10h16M4 14h10" stroke="#AAA" strokeWidth="2" strokeLinecap="round" />
                                    <rect x="3" y="3" width="18" height="18" rx="2" stroke="#AAA" strokeWidth="1.5" />
                                </svg>
                            </div>
                            <hr className="m-0" />
                            <div className="d-flex justify-content-between align-items-center px-3 py-3" style={{ backgroundColor: "#F7F8FA" }}>
                                <div>
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Total Amount
                                    </div>
                                    <div className="fw-bold">{formatCurrency(purchaseOrder.amount)}</div>
                                </div>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="9" stroke="#AAA" strokeWidth="1.8" />
                                    <path d="M12 7v5l3 3" stroke="#AAA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>

                        <p className="small text-muted mb-4 px-2" style={{ lineHeight: 1.6 }}>
                            By accepting, you confirm that you will comply with all terms and conditions
                            specified in the procurement guidelines.
                        </p>

                        {/* Buttons */}
                        <button
                            type="button"
                            className="btn w-100 mb-2 fw-semibold"
                            style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.65rem" }}
                            onClick={onViewDetails}
                        >
                            VIEW THE DETAILS
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100 fw-semibold"
                            style={{ padding: "0.65rem" }}
                            onClick={handleBackToPurchaseOrder}
                        >
                            BACK TO THE PURCHASE ORDER
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AcceptConfirmationPOModal;
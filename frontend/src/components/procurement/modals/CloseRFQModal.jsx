const CloseRFQModal = ({
    show,
    onClose,
    onConfirm,
    loading,
    rfqNumber,
}) => {

    if (!show) return null;

    return (
        <div
            className="modal fade show d-block"
            style={{ backgroundColor: "rgba(0,0,0,.5)" }}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">

                    <div className="modal-header">
                        <h5 className="modal-title">
                            Close Request for Quotation
                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="modal-body text-center">

                        <i className="bi bi-lock-fill display-4 text-warning"></i>

                        <h5 className="mt-3">
                            Close this RFQ?
                        </h5>

                        <p className="text-muted">
                            <strong>{rfqNumber}</strong>
                        </p>

                        <div className="alert alert-warning text-start">

                            <strong>Once closed:</strong>

                            <ul className="mb-0 mt-2">
                                <li>No additional quotations can be submitted.</li>
                                <li>The RFQ becomes read-only for suppliers.</li>
                                <li>The BAC may begin evaluating submitted quotations.</li>
                            </ul>

                        </div>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-warning"
                            onClick={onConfirm}
                            disabled={loading}
                        >
                            {loading ? "Closing..." : "Close RFQ"}
                        </button>

                    </div>

                </div>
            </div>
        </div>
    );
};

export default CloseRFQModal;
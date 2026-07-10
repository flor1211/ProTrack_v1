const PublishRFQModal = ({
    show,
    onClose,
    onConfirm,
    loading = false,
    rfqNumber,
}) => {

    if (!show) return null;

    return (
        <>
            <div
                className="modal fade show d-block"
                tabIndex="-1"
                style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            >
                <div className="modal-dialog modal-dialog-centered">

                    <div className="modal-content border-0 shadow">

                        <div className="modal-header">
                            <h5 className="modal-title">
                                Publish Request for Quotation
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                disabled={loading}
                            ></button>
                        </div>

                        <div className="modal-body">

                            <div className="text-center">

                                <i className="bi bi-send-check-fill text-primary display-4"></i>

                                <h5 className="mt-3">
                                    Publish RFQ?
                                </h5>

                                <p className="text-muted mb-3">
                                    You are about to publish
                                    <br />
                                    <strong>{rfqNumber}</strong>
                                </p>

                                <div className="alert alert-warning text-start">

                                    <strong>Once published:</strong>

                                    <ul className="mb-0 mt-2">

                                        <li>
                                            The RFQ status will change to <strong>Published</strong>.
                                        </li>

                                        <li>
                                            You may now invite verified suppliers.
                                        </li>

                                        <li>
                                            Invited suppliers can view the RFQ and submit quotations.
                                        </li>

                                    </ul>

                                </div>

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
                                className="btn btn-primary"
                                onClick={onConfirm}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Publishing...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-send-check me-2"></i>
                                        Publish RFQ
                                    </>
                                )}
                            </button>

                        </div>

                    </div>

                </div>
            </div>
        </>
    );
};

export default PublishRFQModal;
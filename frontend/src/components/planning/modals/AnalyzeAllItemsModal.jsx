import { Modal } from "react-bootstrap";

const AnalyzeAllItemsModal = ({
    show,
    onClose,
    onConfirm,
    loading,
    pendingCount,
}) => {

    const getEstimatedTime = () => {
        if (pendingCount === 0)
            return "No analysis required";

        const totalSeconds = Math.ceil(pendingCount * 2); // avg 2secs

        if (totalSeconds < 60) {
            return `~${totalSeconds} seconds`;
        }

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        if (seconds === 0) {
            return `~${minutes} minute${minutes > 1 ? "s" : ""}`;
        }

        return `~${minutes} min ${seconds} sec`;
    };

    <style>
        {`
            @keyframes aiAnimation {

                0% {
                    transform: translateY(0px) scale(1);
                }

                50% {
                    transform: translateY(-6px) scale(1.05);
                }

                100% {
                    transform: translateY(0px) scale(1);
                }

            }
        `}
    </style>

    return (
        <Modal
            show={show}
            centered
            backdrop={loading ? "static" : true}
            keyboard={!loading}
            onHide={loading ? undefined : onClose}


        >
            <Modal.Header closeButton={!loading}>
                <Modal.Title>
                    🤖 Analyze All PPMP Items
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <div className="text-center">
                    <div
                        style={{
                            fontSize: "60px",
                            animation: loading
                                ? "aiAnimation 2s ease-in-out infinite"
                                : "none",
                        }}
                    >
                        🤖
                    </div>

                    <h5 className="mt-3 fw-bold">
                        {
                            loading ? "AI Analysis in Progress" : "AI Bulk Analysis"
                        }
                    </h5>
                    <p className="text-muted">
                        {
                            loading ?
                                <>
                                    ProTrack AI is currently analyzing your PPMP items.
                                    <br />
                                    Please keep this window open until the analysis is complete.
                                </>
                                :
                                <>
                                    The AI will analyze all pending PPMP items.
                                    <br /><br />
                                    Already analyzed items will automatically be skipped.
                                </>
                        }
                    </p>

                    {
                        loading && (
                            <div className="text-center mb-3">
                                <div
                                    className="spinner-border text-danger"
                                    role="status"
                                />
                            </div>
                        )
                    }
                </div>

                <div className="border rounded p-3 mt-3 bg-light">

                    <div className="d-flex justify-content-between mb-2">
                        <span>Pending Items</span>
                        <strong>{pendingCount}</strong>
                    </div>

                    <div className="d-flex justify-content-between mb-2">
                        <span><i className="bi bi-clock me-2"></i> Estimated Time</span>
                        <strong className="text-danger">{getEstimatedTime()}</strong>
                    </div>

                    <small className="text-muted">
                        Based on approximately <strong>2 seconds</strong> per AI analysis.
                        Actual processing time may vary depending on server load and AI response time.
                    </small>

                </div>

            </Modal.Body>

            <Modal.Footer>
                <button
                    className="btn btn-secondary"
                    onClick={onClose}
                    disabled={loading || pendingCount === 0}
                >
                    Cancel
                </button>

                <button
                    className="btn btn-danger"
                    onClick={onConfirm}
                    disabled={loading || pendingCount === 0}
                >
                    {
                        loading ?
                            <>
                                <span className="spinner-border spinner-border-sm me-2" />
                                Analyzing...
                            </>
                            :
                            <>{
                                pendingCount === 0
                                    ? "Everything is already analyzed"
                                    : "🤖 Start AI Analysis"
                            }</>
                    }
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default AnalyzeAllItemsModal;
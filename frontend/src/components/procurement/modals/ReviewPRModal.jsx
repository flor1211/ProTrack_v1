import { useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { reviewPurchaseRequest } from "../../../services/procurementService";

const ReviewPRModal = ({
    show,
    handleClose,
    purchaseRequestId,
}) => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleReview = async () => {
        try {
            setLoading(true);
            setError("");

            await reviewPurchaseRequest(purchaseRequestId);

            handleClose();

            navigate("/staff/pr", {
                state: {
                    success: "Purchase Request has been successfully reviewed.",
                },
            });

        } catch (error) {

            console.error(error);

            setError(
                error.response?.data?.message ||
                "Unable to review Purchase Request."
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
            backdrop="static"
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    Review Purchase Request
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                <p className="mb-3">
                    Are you sure you want to review this Purchase Request?
                </p>

                <div className="alert alert-warning mb-0">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>

                    Once reviewed, this Purchase Request will be forwarded to the
                    Procurement Head for approval.
                </div>

                {error && (
                    <div className="alert alert-danger mt-3 mb-0">
                        {error}
                    </div>
                )}

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="secondary"
                    onClick={handleClose}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    variant="primary"
                    onClick={handleReview}
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                            />
                            Reviewing...
                        </>
                    ) : (
                        <>
                            <i className="bi bi-search me-2"></i>
                            Review Purchase Request
                        </>
                    )}
                </Button>

            </Modal.Footer>
        </Modal>
    );
};

export default ReviewPRModal;
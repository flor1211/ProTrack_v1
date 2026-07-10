import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, Button } from "react-bootstrap";

import { forwardPurchaseRequest } from "../../../services/procurementService";

const ForwardPRToBACModal = ({
    show,
    onHide,
    purchaseRequestId,
}) => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const handleForward = async () => {

        try {

            setLoading(true);

            await forwardPurchaseRequest(purchaseRequestId);

            onHide();

            navigate("/head/pr");

        } catch (error) {

            console.error("Error forwarding Purchase Request:", error);

            alert(
                error.response?.data?.message ??
                "Failed to forward Purchase Request."
            );

        } finally {

            setLoading(false);

        }

    };

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    Forward Purchase Request to BAC
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                <div className="text-center">

                    <i
                        className="bi bi-send-fill text-primary"
                        style={{ fontSize: "3rem" }}
                    />

                    <h5 className="mt-3">
                        Forward this Purchase Request?
                    </h5>

                    <p className="text-muted mb-0">
                        This Purchase Request has already been approved.
                    </p>

                    <p className="text-muted">
                        Once forwarded, the BAC will be able to process this
                        Purchase Request.
                    </p>

                </div>

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="secondary"
                    onClick={onHide}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    variant="primary"
                    onClick={handleForward}
                    disabled={loading}
                >
                    {loading
                        ? "Forwarding..."
                        : "Forward to BAC"}
                </Button>

            </Modal.Footer>

        </Modal>
    );
};

export default ForwardPRToBACModal;
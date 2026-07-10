import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, Button, Form } from "react-bootstrap";

import { rejectPurchaseRequest } from "../../../services/procurementService";

const RejectPRModal = ({
    show,
    onHide,
    purchaseRequestId,
}) => {
    const navigate = useNavigate();

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReject = async () => {
        if (!remarks.trim()) {
            alert("Remarks are required.");
            return;
        }

        try {
            setLoading(true);

            await rejectPurchaseRequest(purchaseRequestId, {
                remarks,
            });

            onHide();

            navigate("/head/pr");
        } catch (error) {
            console.error("Error rejecting Purchase Request:", error);
            alert("Failed to reject Purchase Request.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setRemarks("");
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>
                    Reject Purchase Request
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <Form.Group>
                    <Form.Label>
                        Remarks
                    </Form.Label>

                    <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Enter rejection remarks..."
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                    />
                </Form.Group>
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
                    variant="danger"
                    onClick={handleReject}
                    disabled={loading}
                >
                    {loading
                        ? "Rejecting..."
                        : "Reject Purchase Request"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default RejectPRModal;
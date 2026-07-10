import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, Button } from "react-bootstrap";

import { approvePurchaseRequest } from "../../../services/procurementService";

const ApprovePRModal = ({
    show,
    onHide,
    purchaseRequestId,
}) => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const handleApprove = async () => {
        try {
            setLoading(true);

            await approvePurchaseRequest(purchaseRequestId);

            onHide();

            navigate("/head/pr");
        } catch (error) {
            console.error("Error approving Purchase Request:", error);
            alert("Failed to approve Purchase Request.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>
                    Approve Purchase Request
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <p className="mb-0">
                    Are you sure you want to approve this Purchase Request?
                </p>

                <small className="text-muted">
                    Once approved, this Purchase Request will proceed to the BAC
                    process.
                </small>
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
                    variant="success"
                    onClick={handleApprove}
                    disabled={loading}
                >
                    {loading ? "Approving..." : "Approve Purchase Request"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ApprovePRModal;
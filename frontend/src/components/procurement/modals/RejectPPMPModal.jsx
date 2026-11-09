import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

import { rejectPPMP } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const RejectPPMPModal = ({
    show,
    ppmpId,
    onClose,
    onSuccess,
}) => {

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    const handleReject = async () => {
        if (!remarks.trim()) {
            alert("Please enter remarks.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to reject this PPMP?"
        );

        if (!confirmed) return;

        try {
            setLoading(true);

            await rejectPPMP(ppmpId, {
                remarks,
            });

            showAlert({ type: "success", message: "PPMP rejected successfully." });

            setRemarks("");

            if (onSuccess) {
                onSuccess();
            } else {
                onClose();
            }
        } catch (err) {
            console.error(err);

            showAlert({
                type: "error",
                message: err.response?.data?.message ?? "Unable to reject PPMP.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setRemarks("");
        onClose();
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    Reject PPMP
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <Form.Group>
                    <Form.Label>
                        Remarks
                    </Form.Label>

                    <Form.Control
                        as="textarea"
                        rows={5}
                        placeholder="Enter reason for rejection..."
                        value={remarks}
                        onChange={(e) =>
                            setRemarks(e.target.value)
                        }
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
                        : "Reject PPMP"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default RejectPPMPModal;

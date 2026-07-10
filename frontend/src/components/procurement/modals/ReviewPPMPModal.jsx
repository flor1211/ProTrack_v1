import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { reviewPPMP } from "../../../services/planningService";

const ReviewPPMPModal = ({
    show,
    ppmpId,
    onClose,
    onSuccess,
}) => {

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {

        if (!remarks.trim()) {
            alert("Please provide review remarks.");
            return;
        }

        try {

            setLoading(true);

            await reviewPPMP(ppmpId, {
                remarks,
            });

            alert("PPMP successfully reviewed.");

            setRemarks("");

            onSuccess();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to review PPMP."
            );

        } finally {

            setLoading(false);

        }

    };

    const handleClose = () => {

        setRemarks("");

        onClose();

    };

    return (

        <Modal show={show} onHide={handleClose} centered>

            <Modal.Header closeButton>

                <Modal.Title>

                    Review PPMP

                </Modal.Title>

            </Modal.Header>

            <Modal.Body>

                <Form.Group>

                    <Form.Label>

                        Review Remarks

                    </Form.Label>

                    <Form.Control
                        as="textarea"
                        rows={5}
                        value={remarks}
                        onChange={(e) =>
                            setRemarks(e.target.value)
                        }
                        placeholder="Enter your review remarks..."
                    />

                </Form.Group>

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="secondary"
                    onClick={handleClose}
                >
                    Cancel
                </Button>

                <Button
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {
                        loading
                            ? "Saving..."
                            : "Mark as Reviewed"
                    }
                </Button>

            </Modal.Footer>

        </Modal>

    );

};

export default ReviewPPMPModal;
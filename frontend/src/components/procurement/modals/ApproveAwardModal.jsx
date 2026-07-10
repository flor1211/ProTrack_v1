import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";

const ApproveAwardModal = ({
    show,
    quotation,
    onClose,
    onSubmit,
    loading,
}) => {

    const [remarks, setRemarks] = useState("");

    useEffect(() => {
        if (show) {
            setRemarks("");
        }
    }, [show]);

    const handleSubmit = () => {
        onSubmit({
            approval_remarks: remarks,
        });
    };

    if (!quotation) return null;

    return (
        <Modal
            show={show}
            onHide={onClose}
            size="lg"
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    Approve Award Recommendation
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                <div className="alert alert-info">

                    <i className="bi bi-info-circle me-2"></i>

                    Please review the BAC recommendation before awarding this procurement.

                </div>

                <div className="row g-4">

                    <div className="col-md-6">

                        <label className="text-muted">
                            Supplier
                        </label>

                        <div className="fw-bold fs-5">
                            {quotation.company_name}
                        </div>

                    </div>

                    <div className="col-md-6">

                        <label className="text-muted">
                            Award Amount
                        </label>

                        <div className="fw-bold fs-5 text-success">
                            {new Intl.NumberFormat("en-PH", {
                                style: "currency",
                                currency: "PHP",
                            }).format(quotation.total_amount)}
                        </div>

                    </div>

                    <div className="col-md-6">

                        <label className="text-muted">
                            Contact Person
                        </label>

                        <div>
                            {quotation.contact_person}
                        </div>

                    </div>

                    <div className="col-md-6">

                        <label className="text-muted">
                            Email Address
                        </label>

                        <div>
                            {quotation.email}
                        </div>

                    </div>

                </div>

                <hr />

                <Form.Group>

                    <Form.Label>
                        Approval Remarks
                    </Form.Label>

                    <Form.Control
                        as="textarea"
                        rows={4}
                        value={remarks}
                        onChange={(e) =>
                            setRemarks(e.target.value)
                        }
                        placeholder="Enter approval remarks..."
                    />

                </Form.Group>

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="secondary"
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    variant="success"
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading
                        ? "Approving..."
                        : "Approve & Award"}
                </Button>

            </Modal.Footer>

        </Modal>
    );
};

export default ApproveAwardModal;
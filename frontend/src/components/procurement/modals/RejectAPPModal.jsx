import { useState } from "react";
import { Modal } from "react-bootstrap";

import { rejectAPP } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const RejectAPPModal = ({
    show,
    handleClose,
    appId,
    onSuccess,
}) => {

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    const resetForm = () => {
        setRemarks("");
    };

    const closeModal = () => {
        resetForm();
        handleClose();
    };

    const handleReject = async () => {

        if (!remarks.trim()) {
            alert("Remarks are required.");
            return;
        }

        try {
            setLoading(true);

            await rejectAPP(appId, {
                remarks,
            });

            showAlert({ type: "success", message: "APP rejected successfully." });

            resetForm();

            if (onSuccess) {
                onSuccess();
            }

        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: "Unable to reject APP." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={closeModal}
            centered
        >

            <Modal.Header closeButton>
                <Modal.Title>
                    Reject Annual Procurement Plan
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                <div className="mb-3">

                    <label className="form-label fw-semibold">
                        Remarks
                    </label>

                    <textarea
                        className="form-control"
                        rows={5}
                        placeholder="Enter the reason for rejecting this APP..."
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                    />

                    <div className="form-text">
                        These remarks will be visible to the Procurement Staff.
                    </div>

                </div>

            </Modal.Body>

            <Modal.Footer>

                <button
                    className="btn btn-secondary"
                    onClick={closeModal}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button
                    className="btn btn-danger"
                    onClick={handleReject}
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Rejecting...
                        </>
                    ) : (
                        "Reject APP"
                    )}
                </button>

            </Modal.Footer>

        </Modal>
    );
};

export default RejectAPPModal;

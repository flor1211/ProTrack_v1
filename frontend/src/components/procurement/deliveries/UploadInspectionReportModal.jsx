import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

const UploadInspectionReportModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
    loading = false,
}) => {

    const [referenceNumber, setReferenceNumber] = useState("");
    const [file, setFile] = useState(null);
    const [remarks, setRemarks] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (show) {
            setReferenceNumber("");
            setFile(null);
            setRemarks("");
            setErrors({});
        }
    }, [show]);

    if (!purchaseOrder) return null;

    const validate = () => {

        const newErrors = {};

        if (!file) {
            newErrors.file =
                "Please select an Inspection Report.";

        } else {
            const allowedTypes = [
                "application/pdf",
                "image/jpeg",
                "image/png",
            ];

            if (!allowedTypes.includes(file.type)) {
                newErrors.file =
                    "Only PDF, JPG, JPEG and PNG files are allowed.";
            }

            if (file.size > 10 * 1024 * 1024) {
                newErrors.file =
                    "Maximum file size is 10 MB.";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;

    };

    const handleSubmit = async () => {
        if (!validate()) return;
        await onConfirm({
            referenceNumber,
            file,
            remarks,
        });
    };

    return (

        <Modal
            show={show}
            onHide={onClose}
            centered
            backdrop="static"
            size="lg"
        >

            <Modal.Header closeButton>

                <Modal.Title className="fw-bold">

                    Upload Inspection Report

                </Modal.Title>

            </Modal.Header>

            <Modal.Body>

                <div
                    className="alert alert-warning mb-4"
                    style={{
                        borderLeft: "4px solid #FFC107",
                    }}
                >

                    <strong>

                        Inspection Report

                    </strong>

                    <p className="mt-2 mb-2">

                        Inspect the delivered items before receiving the
                        delivery.

                    </p>

                    <p className="mb-0">

                        Upload the Inspection Report. This document will be
                        reviewed by the Department Head before confirming the
                        delivery.

                    </p>

                </div>

                <div className="mb-3">

                    <label className="form-label fw-semibold">

                        Inspection Report Number
                        <span className="text-muted">
                            {" "} (Optional)
                        </span>

                    </label>

                    <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. IR-2026-001"
                        value={referenceNumber}
                        disabled={loading}
                        onChange={(e) =>
                            setReferenceNumber(
                                e.target.value
                            )
                        }
                    />

                </div>

                <div className="mb-3">

                    <label className="form-label fw-semibold">
                        Inspection Report
                    </label>

                    <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className={`form-control ${errors.file
                            ? "is-invalid"
                            : ""
                            }`}
                        disabled={loading}
                        onChange={(e) =>
                            setFile(
                                e.target.files[0]
                            )
                        }
                    />

                    {errors.file && (
                        <div className="invalid-feedback">
                            {errors.file}
                        </div>

                    )}

                    <div className="form-text">
                        Accepted:
                        PDF, JPG, JPEG, PNG

                        <br />

                        Maximum file size:
                        10 MB

                    </div>

                </div>

                {file && (

                    <div className="card bg-light mb-3">

                        <div className="card-body py-2">

                            <div className="fw-semibold">

                                {file.name}

                            </div>

                            <small className="text-muted">

                                {(file.size / 1024 / 1024).toFixed(2)} MB

                            </small>

                        </div>

                    </div>

                )}

                <div>

                    <label className="form-label fw-semibold">

                        Inspection Remarks

                    </label>

                    <textarea
                        rows="4"
                        className="form-control"
                        placeholder="Add optional inspection remarks..."
                        value={remarks}
                        disabled={loading}
                        onChange={(e) =>
                            setRemarks(
                                e.target.value
                            )
                        }
                    />

                </div>

            </Modal.Body>

            <Modal.Footer>

                <button
                    className="btn btn-outline-secondary"
                    onClick={onClose}
                    disabled={loading}
                >

                    Cancel

                </button>

                <button
                    className="btn btn-primary"
                    disabled={loading}
                    onClick={handleSubmit}
                >

                    {loading
                        ? "Uploading..."
                        : "Upload Inspection Report"}

                </button>

            </Modal.Footer>

        </Modal>

    );

};

export default UploadInspectionReportModal;
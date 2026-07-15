import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

const DeliverItemsModal = ({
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

        if (!referenceNumber.trim()) {
            newErrors.referenceNumber =
                "Delivery Receipt Number is required.";
        }

        if (!file) {

            newErrors.file =
                "Please select a Delivery Receipt.";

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

                    Deliver Items

                </Modal.Title>

            </Modal.Header>

            <Modal.Body>

                <div
                    className="alert alert-info mb-4"
                    style={{
                        borderLeft: "4px solid #0D6EFD",
                    }}
                >

                    <strong>

                        Delivery Confirmation

                    </strong>

                    <p className="mt-2 mb-2">

                        Confirm that the requested items have been delivered.

                    </p>

                    <p className="mb-0">

                        Upload the Delivery Receipt to update the Purchase
                        Order status to
                        <strong> Delivered</strong>.

                    </p>

                </div>

                <div className="mb-3">

                    <label className="form-label fw-semibold">

                        Delivery Receipt Number

                    </label>

                    <input
                        type="text"
                        className={`form-control ${errors.referenceNumber
                            ? "is-invalid"
                            : ""
                            }`}
                        value={referenceNumber}
                        disabled={loading}
                        onChange={(e) =>
                            setReferenceNumber(
                                e.target.value
                            )
                        }
                    />

                    {errors.referenceNumber && (

                        <div className="invalid-feedback">

                            {errors.referenceNumber}

                        </div>

                    )}

                </div>

                <div className="mb-3">

                    <label className="form-label fw-semibold">

                        Delivery Receipt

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

                        Remarks

                    </label>

                    <textarea
                        rows="4"
                        className="form-control"
                        placeholder="Add optional remarks regarding this delivery..."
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
                    className="btn"
                    style={{
                        backgroundColor: "#8B0000",
                        color: "#fff",
                    }}
                    disabled={loading}
                    onClick={handleSubmit}
                >

                    {loading
                        ? "Submitting..."
                        : "Confirm Delivery"}

                </button>

            </Modal.Footer>

        </Modal>

    );

};

export default DeliverItemsModal;
import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

const UploadDocumentModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
    loading = false,
}) => {

    const [documentType, setDocumentType] = useState("INVOICE");
    const [referenceNumber, setReferenceNumber] = useState("");
    const [file, setFile] = useState(null);
    const [remarks, setRemarks] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {

        if (show) {

            setDocumentType("INVOICE");
            setReferenceNumber("");
            setFile(null);
            setRemarks("");
            setErrors({});

        }

    }, [show]);

    if (!purchaseOrder) return null;

    const validate = () => {

        const newErrors = {};

        if (
            documentType === "INVOICE" &&
            !referenceNumber.trim()
        ) {

            newErrors.referenceNumber =
                "Invoice Number is required.";

        }

        if (!file) {

            newErrors.file =
                "Please select a document.";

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

            documentType,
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

                    Upload Additional Document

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
                        Supplier Document
                    </strong>

                    <p className="mt-2 mb-2">
                        Upload supporting procurement documents.
                    </p>

                    <p className="mb-0">
                        These documents will be available for the Procurement
                        Staff and Department Head during delivery verification.
                    </p>

                </div>

                <div className="mb-3">

                    <label className="form-label fw-semibold">
                        Document Type
                    </label>

                    <select
                        className="form-select"
                        value={documentType}
                        disabled={loading}
                        onChange={(e) =>
                            setDocumentType(e.target.value)
                        }
                    >
                        <option value="DELIVERY_RECEIPT">
                            Delivery Receipt
                        </option>

                        <option value="INVOICE">
                            Invoice
                        </option>

                        <option value="OFFICIAL_RECEIPT">
                            Official Receipt
                        </option>

                        <option value="WARRANTY">
                            Warranty
                        </option>

                        <option value="OTHER">
                            Other Document
                        </option>

                    </select>

                </div>

                <div className="mb-3">

                    <label className="form-label fw-semibold">

                        Reference Number

                        {documentType === "INVOICE" && (
                            <span className="text-danger">
                                {" "}*
                            </span>
                        )}

                    </label>

                    <input
                        type="text"
                        className={`form-control ${errors.referenceNumber
                            ? "is-invalid"
                            : ""
                            }`}
                        value={referenceNumber}
                        disabled={loading}
                        placeholder={
                            documentType === "INVOICE"
                                ? "Enter Invoice Number"
                                : "Optional"
                        }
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

                        Document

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
                        placeholder="Add optional remarks..."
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
                        ? "Uploading..."
                        : "Upload Document"}

                </button>

            </Modal.Footer>

        </Modal>

    );

};

export default UploadDocumentModal;
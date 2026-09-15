import { useState } from 'react'

import { rejectDocument } from '../../../services/procurementSupplierService'

const RejectDocumentModal = ({
    show,
    document,
    onClose,
    onUpdated

}) => {

    const [remarks, setRemarks] = useState("")
    const [loading, setLoading] = useState(false)

    if (!show || !document) return null

    const handleReject = async () => {

        if (!remarks.trim()) {
            alert("Remarks are required")
            return;
        }

        try {
            setLoading(true);
            console.log(remarks);

            await rejectDocument(document.id, remarks);

            alert("Document rejected successfully");

            onClose()
            onUpdated()

        } catch (error) {

            console.error(error)
            alert(error.response?.data?.message || "Failed to reject document")

        } finally {

            setLoading(false)

        }

    };

    return (

        <div
            className="modal fade show"
            style={{
                display: "block",
                backgroundColor: "rgba(0,0,0,.5)",
                zIndex: 10001
            }}
        >

            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">

                        <div>

                            <h5 className="mb-1">

                                Reject document?

                            </h5>

                            <small className="text-muted">

                                {document.requirement_name}

                                {" - "}

                                {document.supplier_name}

                            </small>

                        </div>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body">

                        <label className="form-label">

                            Remarks

                            <span className="text-danger">

                                {" *"}

                            </span>

                        </label>

                        <textarea

                            className="form-control"

                            rows="5"

                            value={remarks}

                            onChange={(e) =>
                                setRemarks(
                                    e.target.value
                                )
                            }

                            placeholder="Enter rejection remarks..."

                        />

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button

                            className="btn btn-danger"

                            disabled={loading}

                            onClick={handleReject}

                        >

                            {

                                loading

                                    ? "Rejecting..."

                                    : "Confirm Rejection"

                            }

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default RejectDocumentModal;
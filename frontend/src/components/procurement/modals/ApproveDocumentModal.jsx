import { useState } from 'react'
import { useAlert } from '../../../contexts/useAlert'

import { approvedDocument } from '../../../services/procurementSupplierService'

const ApproveDocumentModal = ({
    show,
    document,
    onClose,
    onUpdated
}) => {

    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    if (!show || !document) return null

    const handleApprove = async () => {

        try {

            setLoading(true)

            await approvedDocument(document.id)

            showAlert({ type: "success", message: "Document approved successfully" })

            onClose()
            onUpdated()

        } catch (error) {
            console.error(error)
            showAlert({ type: "error", message: error.response?.data?.message || "Failed to approve document" })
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

                                Verify document?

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

                        <div className="alert alert-success">

                            Verifying this document will update the supplier's
                            compliance status automatically once all required
                            documents are approved.

                        </div>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-success"
                            disabled={loading}
                            onClick={handleApprove}
                        >

                            {
                                loading
                                    ? "Verifying..."
                                    : "Confirm Verified"
                            }

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default ApproveDocumentModal;

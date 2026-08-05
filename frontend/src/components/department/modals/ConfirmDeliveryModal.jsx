import { useState } from "react";
import { confirmDelivery } from "../../../services/deliveryService";

const ConfirmDeliveryModal = ({
    show,
    onClose,
    purchaseOrderId,
    onSuccess,
}) => {

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleSubmit = async () => {

        try {

            setLoading(true);

            await confirmDelivery(
                purchaseOrderId,
                {
                    remarks,
                }
            );

            alert("Delivery confirmed successfully.");
            setRemarks("");
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Failed to confirm delivery."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div
                className="modal fade show"
                style={{ display: "block" }}
                tabIndex="-1"
            >
                <div className="modal-dialog">

                    <div className="modal-content">

                        <div className="modal-header">

                            <h5 className="modal-title">
                                Confirm Delivery
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                            ></button>

                        </div>

                        <div className="modal-body">

                            <p className="text-muted mb-3">
                                Please confirm that the delivered items have been
                                accepted by your department. You may also add confirmation remarks.
                            </p>

                            <div className="mb-3">

                                <label className="form-label">
                                    Confirmation Remarks
                                </label>

                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={remarks}
                                    onChange={(e) =>
                                        setRemarks(e.target.value)
                                    }
                                    placeholder="Enter confirmation remarks (optional)"
                                />

                            </div>

                        </div>

                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={handleSubmit}
                                disabled={loading}
                            >
                                {loading
                                    ? "Confirming..."
                                    : "Confirm Delivery"}
                            </button>

                        </div>

                    </div>

                </div>
            </div>

            <div
                className="modal-backdrop fade show"
            ></div>
        </>

    );

};

export default ConfirmDeliveryModal;
import { useState } from "react";
import { receiveDelivery } from "../../../services/deliveryService";

const ReceiveDeliveryModal = ({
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

            await receiveDelivery(
                purchaseOrderId,
                {
                    remarks,
                }
            );

            alert("Delivery received successfully.");
            setRemarks("");
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Failed to receive delivery."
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
                                Receive Delivery
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                            ></button>

                        </div>

                        <div className="modal-body">

                            <p className="text-muted mb-3">
                                Please confirm that the supplier's delivery has
                                been received. You may also add receiving remarks.
                            </p>

                            <div className="mb-3">

                                <label className="form-label">
                                    Receiving Remarks
                                </label>

                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={remarks}
                                    onChange={(e) =>
                                        setRemarks(e.target.value)
                                    }
                                    placeholder="Enter receiving remarks (optional)"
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
                                    ? "Receiving..."
                                    : "Receive Delivery"}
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

export default ReceiveDeliveryModal;
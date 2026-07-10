import { useState } from "react";

import {
    rejectPurchaseRequestBAC
} from "../../../services/procurementService";

export default function RejectPRModal({
    show,
    prId,
    onClose,
    onSuccess
}) {

    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleReject = async () => {

        if (!remarks.trim()) {

            alert("Remarks are required.");

            return;

        }

        try {

            setLoading(true);

            await rejectPurchaseRequestBAC(
                prId,
                {
                    remarks
                }
            );

            onSuccess();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to reject Purchase Request."
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div
            className="modal fade show"
            style={{
                display: "block",
                background: "rgba(0,0,0,.5)"
            }}
        >

            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">

                            Reject Purchase Request

                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body">

                        <label className="form-label">

                            Reason for Rejection

                        </label>

                        <textarea
                            rows="4"
                            className="form-control"
                            value={remarks}
                            onChange={(e) =>
                                setRemarks(e.target.value)
                            }
                        />

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-light"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={handleReject}
                            disabled={loading}
                        >

                            {
                                loading
                                    ? "Rejecting..."
                                    : "Reject"
                            }

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}
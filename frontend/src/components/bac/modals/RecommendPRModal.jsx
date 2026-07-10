import { useState } from "react";

import {
    recommendPurchaseRequest
} from "../../../services/procurementService";

export default function RecommendPRModal({
    show,
    prId,
    onClose,
    onSuccess
}) {

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleRecommend = async () => {

        try {

            setLoading(true);

            await recommendPurchaseRequest(prId);

            onSuccess();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to recommend Purchase Request."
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

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">

                            Recommend Purchase Request

                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body">

                        <p>

                            Are you sure you want to
                            <strong> recommend </strong>
                            this Purchase Request for RFQ creation?

                        </p>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-light"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-success"
                            onClick={handleRecommend}
                            disabled={loading}
                        >

                            {
                                loading
                                    ? "Processing..."
                                    : "Recommend"
                            }

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}
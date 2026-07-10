import { useState } from "react";

import {
    submitPPMP
} from "../../../services/planningService";

export default function SubmitPPMPModal({

    show,
    onClose,
    onSuccess,
    ppmpId

}) {

    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {

        setLoading(true);

        try {

            await submitPPMP(ppmpId);

            onSuccess();

            onClose();

        } catch (err) {

            console.error(err);

            alert("Unable to submit PPMP.");

        } finally {

            setLoading(false);

        }

    };

    if (!show) return null;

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

                        <h5>

                            Submit PPMP

                        </h5>

                    </div>

                    <div className="modal-body">

                        <p>

                            Are you sure you want to submit this PPMP?

                        </p>

                        <p className="text-muted">

                            After submission, you can no longer edit the PPMP until it is returned or rejected.

                        </p>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-secondary"
                            onClick={onClose}
                        >

                            Cancel

                        </button>

                        <button
                            className="btn btn-success"
                            disabled={loading}
                            onClick={handleSubmit}
                        >

                            {loading ? "Submitting..." : "Submit"}

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}
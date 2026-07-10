import { useState } from "react";

import {
    closeFiscalYear
} from "../../../services/planningService";

export default function CloseFiscalYearModal({
    show,
    fiscalYear,
    onClose,
    onSuccess
}) {

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleCloseFiscalYear = async () => {

        setLoading(true);

        try {

            await closeFiscalYear(
                fiscalYear.id
            );

            onSuccess();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to close Fiscal Year."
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
                background: "rgba(0,0,0,.45)"
            }}
        >

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">

                            Close Fiscal Year

                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body">

                        <div className="alert alert-warning">

                            <strong>

                                Fiscal Year {fiscalYear.year}

                            </strong>

                            <hr />

                            Closing this Fiscal Year will:

                            <ul className="mt-2 mb-0">

                                <li>No new PPMP can be created.</li>

                                <li>No new APP can be created.</li>

                                <li>No new Purchase Requests can be created.</li>

                                <li>Existing records will remain available.</li>

                            </ul>

                        </div>

                        <p className="mb-0">

                            Are you sure you want to continue?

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
                            className="btn btn-danger"
                            disabled={loading}
                            onClick={handleCloseFiscalYear}
                        >

                            {
                                loading
                                    ? "Closing..."
                                    : "Close Fiscal Year"
                            }

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}
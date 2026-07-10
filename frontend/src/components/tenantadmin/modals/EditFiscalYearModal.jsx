import { useEffect, useState } from "react";

import {
    updateFiscalYear
} from "../../../services/planningService";

export default function EditFiscalYearModal({
    show,
    fiscalYear,
    onClose,
    onSuccess
}) {

    const [year, setYear] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isActive, setIsActive] = useState(false);

    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (show && fiscalYear) {

            setYear(fiscalYear.year);
            setStartDate(fiscalYear.start_date);
            setEndDate(fiscalYear.end_date);
            setIsActive(fiscalYear.is_active);

        }

    }, [show, fiscalYear]);

    if (!show) return null;

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);

        try {

            await updateFiscalYear(fiscalYear.id, {

                year,
                start_date: startDate,
                end_date: endDate,
                is_active: isActive

            });

            onSuccess();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to update Fiscal Year."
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

                    <form onSubmit={handleSubmit}>

                        <div className="modal-header">

                            <h5 className="modal-title">

                                Edit Fiscal Year

                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                            />

                        </div>

                        <div className="modal-body">

                            <div className="mb-3">

                                <label className="form-label">

                                    Fiscal Year

                                </label>

                                <input
                                    type="number"
                                    className="form-control"
                                    value={year}
                                    onChange={(e) =>
                                        setYear(e.target.value)
                                    }
                                />

                            </div>

                            <div className="row">

                                <div className="col-md-6">

                                    <label className="form-label">

                                        Start Date

                                    </label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        value={startDate}
                                        onChange={(e) =>
                                            setStartDate(e.target.value)
                                        }
                                    />

                                </div>

                                <div className="col-md-6">

                                    <label className="form-label">

                                        End Date

                                    </label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        value={endDate}
                                        onChange={(e) =>
                                            setEndDate(e.target.value)
                                        }
                                    />

                                </div>

                            </div>

                            <div className="form-check mt-3">

                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={isActive}
                                    onChange={(e) =>
                                        setIsActive(e.target.checked)
                                    }
                                    id="activeFiscalYear"
                                />

                                <label
                                    className="form-check-label"
                                    htmlFor="activeFiscalYear"
                                >

                                    Set as Active Fiscal Year

                                </label>

                            </div>

                        </div>

                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={onClose}
                            >

                                Cancel

                            </button>

                            <button
                                className="btn btn-danger"
                                disabled={loading}
                            >

                                {
                                    loading
                                        ? "Saving..."
                                        : "Save Changes"
                                }

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}
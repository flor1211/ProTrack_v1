import { useState } from "react";

import {
    createFiscalYear
} from "../../../services/planningService";

export default function CreateFiscalYearModal({
    show,
    onClose,
    onSuccess
}) {

    const currentYear = new Date().getFullYear();

    const [year, setYear] = useState(currentYear + 1);

    const [startDate, setStartDate] = useState(
        `${currentYear + 1}-01-01`
    );

    const [endDate, setEndDate] = useState(
        `${currentYear + 1}-12-31`
    );

    const [isActive, setIsActive] = useState(false);

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleYearChange = (value) => {

        setYear(value);

        setStartDate(`${value}-01-01`);

        setEndDate(`${value}-12-31`);

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            await createFiscalYear({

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

                "Unable to create Fiscal Year."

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

                                Create Fiscal Year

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
                                        handleYearChange(e.target.value)
                                    }
                                    required
                                />

                            </div>

                            <div className="row">

                                <div className="col-md-6">

                                    <div className="mb-3">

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
                                            required
                                        />

                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <div className="mb-3">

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
                                            required
                                        />

                                    </div>

                                </div>

                            </div>

                            <div className="form-check">

                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={(e) =>
                                        setIsActive(e.target.checked)
                                    }
                                    id="isActive"
                                />

                                <label
                                    className="form-check-label"
                                    htmlFor="isActive"
                                >

                                    Set as Active Fiscal Year

                                </label>

                            </div>

                            <div className="alert alert-info mt-3 mb-0">

                                If selected, the current active Fiscal Year
                                will automatically become inactive.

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
                                type="submit"
                                className="btn btn-danger"
                                disabled={loading}
                            >

                                {

                                    loading

                                        ? "Creating..."

                                        : "Create Fiscal Year"

                                }

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}
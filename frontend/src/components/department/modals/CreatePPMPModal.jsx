import { useEffect, useState } from "react";
import {
    getDepartmentBudget,
    getPPMPs,
    createPPMP
} from "../../../services/planningService";

export default function CreatePPMPModal({
    show,
    onClose,
    onSuccess
}) {

    const [budget, setBudget] = useState(null);
    const [loading, setLoading] = useState(false);
    const [hasPPMP, setHasPPMP] = useState(false);

    useEffect(() => {

        if (show) {
            loadBudget();
        }

    }, [show]);

    const loadBudget = async () => {

        try {

            const [budgetRes, ppmpRes] = await Promise.all([
                getDepartmentBudget(),
                getPPMPs()
            ]);

            const budgetData = budgetRes.data.data;
            const ppmps = ppmpRes.data.data;

            setBudget(budgetData);

            const existingPPMP = ppmps.some(
                (ppmp) => ppmp.department_budget === budgetData.id
            );

            setHasPPMP(existingPPMP);

        } catch (err) {

            console.error(err);

            setBudget(null);

        }

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!budget) return;

        setLoading(true);

        try {

            const response = await createPPMP({
                department_budget: budget.id
            });

            onSuccess(response.data.data);

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to create PPMP."
            );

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
                background: "rgba(0,0,0,.45)"
            }}
        >

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content">

                    <form onSubmit={handleSubmit}>

                        <div className="modal-header">

                            <h5 className="modal-title">
                                Create PPMP
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                            />

                        </div>

                        <div className="modal-body">

                            {!budget ? (

                                <div className="alert alert-info mb-0">

                                    <strong>No department budget found.</strong>

                                    <hr />

                                    Please contact the Tenant Administrator to
                                    allocate a budget for your department.

                                </div>

                            ) : hasPPMP ? (

                                <div className="alert alert-warning mb-0">

                                    <strong>PPMP already exists.</strong>

                                    <hr />

                                    Your department already has a PPMP for
                                    Fiscal Year {budget.fiscal_year.year}.

                                </div>

                            ) : (

                                <div className="card bg-light">

                                    <div className="card-body">

                                        <h5 className="fw-bold mb-3">
                                            {budget.department_name}
                                        </h5>

                                        <div className="row">

                                            <div className="col-md-6 mb-3">

                                                <small className="text-muted">
                                                    Fiscal Year
                                                </small>

                                                <h6>
                                                    FY {budget.fiscal_year.year}
                                                </h6>

                                            </div>

                                            <div className="col-md-6 mb-3">

                                                <small className="text-muted">
                                                    Allocated Budget
                                                </small>

                                                <h6>
                                                    ₱
                                                    {Number(
                                                        budget.allocated_budget
                                                    ).toLocaleString()}
                                                </h6>

                                            </div>

                                            <div className="col-md-12">

                                                <small className="text-muted">
                                                    Remaining Budget
                                                </small>

                                                <h5 className="text-success mb-0">
                                                    ₱
                                                    {Number(
                                                        budget.remaining_budget
                                                    ).toLocaleString()}
                                                </h5>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            )}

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
                                disabled={
                                    loading ||
                                    !budget ||
                                    hasPPMP
                                }
                            >

                                {loading
                                    ? "Creating..."
                                    : "Create PPMP"}

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}
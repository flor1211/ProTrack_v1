import { useEffect, useState } from "react";
import {
    getDepartmentBudget,
    getPPMPs,
    createPPMP
} from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

export default function CreatePPMPModal({
    show,
    onClose,
    onSuccess
}) {

    const { showAlert } = useAlert();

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

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load budget. Please try again."
            })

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

            showAlert({
                type: "success",
                title: "Success",
                message: "PPMP created successfully."
            })

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to create PPMP."
            );

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to create data. Please try again."
            })

        } finally {

            setLoading(false);

        }

    };

    if (!show) return null;

    return (

        <div
            className="modal d-block"
            tabIndex="-1"
            style={{ position: "fixed", inset: 0, zIndex: 1050, backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
            onClick={onClose}
        >

            <div
                className="modal-dialog modal-dialog-centered my-4"
                style={{ maxWidth: "540px" }}
                onClick={(e) => e.stopPropagation()}
            >

                <div
                    className="modal-content position-relative"
                    style={{ borderRadius: "12px", border: "none", overflow: "hidden" }}
                >

                    <form onSubmit={handleSubmit}>

                        {/* Header */}
                        <div
                            className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2"
                            style={{ backgroundColor: "#fff", color: "#8B0000" }}
                        >
                            <div>
                                <h5 className="mb-1 fw-bold">Create PPMP</h5>
                                <span className="small" style={{ color: "#777" }}>
                                    Create a new Project Procurement Management Plan for your department
                                </span>
                            </div>
                            <button
                                type="button"
                                className="btn-close"
                                style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                                onClick={onClose}
                            ></button>
                        </div>

                        <div className="px-4 py-4">

                            {!budget ? (

                                <div
                                    className="d-flex align-items-start gap-2"
                                    style={{ borderLeft: "3px solid #0D6EFD", paddingLeft: "12px", backgroundColor: "#E7F1FF", borderRadius: "8px", padding: "12px 12px 12px 12px" }}
                                >
                                    <i className="bi bi-info-circle-fill" style={{ color: "#0D6EFD", fontSize: "0.9rem", marginTop: "2px" }}></i>
                                    <div style={{ color: "#0D6EFD" }}>
                                        <div className="fw-bold small mb-1">No department budget found.</div>
                                        <div className="small">
                                            Please contact the Tenant Administrator to allocate a budget for your department.
                                        </div>
                                    </div>
                                </div>

                            ) : hasPPMP ? (

                                <div
                                    className="d-flex align-items-start gap-2"
                                    style={{ backgroundColor: "#FFF3CD", borderRadius: "8px", padding: "12px" }}
                                >
                                    <i className="bi bi-exclamation-circle-fill" style={{ color: "#8A6D00", fontSize: "0.9rem", marginTop: "2px" }}></i>
                                    <div style={{ color: "#8A6D00" }}>
                                        <div className="fw-bold small mb-1">PPMP already exists.</div>
                                        <div className="small">
                                            Your department already has a PPMP for Fiscal Year {budget.fiscal_year.year}.
                                        </div>
                                    </div>
                                </div>

                            ) : (

                                <div
                                    className="rounded"
                                    style={{ backgroundColor: "#FAFAFA", border: "1px solid #EFEFEF", padding: "1.25rem" }}
                                >

                                    <h6 className="fw-bold mb-3" style={{ color: "#1F2329" }}>
                                        {budget.department_name}
                                    </h6>

                                    <div className="row g-3">

                                        <div className="col-md-6">
                                            <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                                Fiscal Year
                                            </div>
                                            <div className="fw-semibold">
                                                FY {budget.fiscal_year.year}
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                                Allocated Budget
                                            </div>
                                            <div className="fw-semibold">
                                                ₱{Number(budget.allocated_budget).toLocaleString()}
                                            </div>
                                        </div>

                                        <div className="col-md-12">
                                            <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                                Remaining Budget
                                            </div>
                                            <div className="fw-bold" style={{ fontSize: "1.15rem", color: "#1E7E34" }}>
                                                ₱{Number(budget.remaining_budget).toLocaleString()}
                                            </div>
                                        </div>

                                    </div>

                                </div>

                            )}

                            {/* Footer actions */}
                            <div className="d-flex justify-content-end align-items-center gap-2 mt-4">

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary fw-semibold"
                                    style={{ padding: "0.6rem 1.5rem", borderRadius: "8px" }}
                                    onClick={onClose}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn fw-semibold d-flex align-items-center justify-content-center gap-1"
                                    style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.6rem 1.5rem", borderRadius: "8px" }}
                                    disabled={
                                        loading ||
                                        !budget ||
                                        hasPPMP
                                    }
                                >

                                    {loading ? "Creating..." : "Create PPMP"}

                                </button>

                            </div>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}
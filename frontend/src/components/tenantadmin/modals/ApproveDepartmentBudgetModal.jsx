import { useState } from "react";
import { CheckCircle, X } from "lucide-react";
import { approveDepartmentBudget } from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const BORDER = "#E5E1DC";
const MUTED = "#6B7280";

const ApproveDepartmentBudgetModal = ({
    show,
    handleClose,
    budget,
    refreshData,
}) => {
    const [loading, setLoading] = useState(false);

    if (!show || !budget) return null;

    const handleApprove = async () => {
        try {
            setLoading(true);

            await approveDepartmentBudget(budget.id);

            await refreshData();
            handleClose();

        } catch (error) {
            console.error("Failed to approve department budget:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div
                className="modal fade show d-block"
                tabIndex="-1"
                style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
            >
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0 shadow">

                        {/* Header */}
                        <div className="modal-header">
                            <div>
                                <h5
                                    className="modal-title fw-bold"
                                    style={{ color: CRIMSON }}
                                >
                                    Approve Department Budget
                                </h5>

                                <p
                                    className="mb-0 mt-1"
                                    style={{
                                        fontSize: "13px",
                                        color: MUTED,
                                    }}
                                >
                                    Review the budget details before approval.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={handleClose}
                                disabled={loading}
                            />
                        </div>

                        {/* Body */}
                        <div className="modal-body">

                            <div
                                className="rounded p-3"
                                style={{
                                    backgroundColor: "#FAFAFA",
                                    border: `1px solid ${BORDER}`,
                                }}
                            >
                                <div className="mb-3">
                                    <small
                                        className="text-uppercase fw-semibold"
                                        style={{
                                            color: MUTED,
                                            fontSize: "10px",
                                        }}
                                    >
                                        Department
                                    </small>

                                    <div className="fw-semibold mt-1">
                                        {budget.department_name}
                                    </div>
                                </div>

                                <div className="row g-3">

                                    <div className="col-6">
                                        <small
                                            className="text-uppercase fw-semibold"
                                            style={{
                                                color: MUTED,
                                                fontSize: "10px",
                                            }}
                                        >
                                            Fiscal Year
                                        </small>

                                        <div className="mt-1">
                                            {budget.fiscal_year?.year}
                                        </div>
                                    </div>

                                    <div className="col-6">
                                        <small
                                            className="text-uppercase fw-semibold"
                                            style={{
                                                color: MUTED,
                                                fontSize: "10px",
                                            }}
                                        >
                                            Source of Funds
                                        </small>

                                        <div className="mt-1">
                                            {budget.source_of_funds || "—"}
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <small
                                            className="text-uppercase fw-semibold"
                                            style={{
                                                color: MUTED,
                                                fontSize: "10px",
                                            }}
                                        >
                                            Allocated Budget
                                        </small>

                                        <div
                                            className="fw-bold mt-1"
                                            style={{
                                                color: CRIMSON,
                                                fontSize: "20px",
                                            }}
                                        >
                                            ₱
                                            {Number(
                                                budget.allocated_budget || 0
                                            ).toLocaleString("en-PH", {
                                                minimumFractionDigits: 2,
                                            })}
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <div
                                className="mt-3 p-3 rounded"
                                style={{
                                    backgroundColor: "#FFF8E6",
                                    border: "1px solid #F3E4B3",
                                }}
                            >
                                <div className="d-flex gap-2">

                                    <CheckCircle
                                        size={18}
                                        style={{
                                            color: "#8A6D00",
                                            flexShrink: 0,
                                        }}
                                    />

                                    <div
                                        style={{
                                            fontSize: "13px",
                                            color: "#6B5700",
                                            lineHeight: 1.5,
                                        }}
                                    >
                                        Once approved, this department budget
                                        can be used for PPMP planning and can
                                        no longer be edited.
                                    </div>

                                </div>
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={handleClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="btn"
                                style={{
                                    backgroundColor: CRIMSON,
                                    color: "var(--brand-primary-foreground)",
                                }}
                                onClick={handleApprove}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                        />
                                        Approving...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle size={15} className="me-1" />
                                        Approve Budget
                                    </>
                                )}
                            </button>

                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default ApproveDepartmentBudgetModal;

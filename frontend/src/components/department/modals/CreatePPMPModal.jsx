import { useEffect, useState } from "react";
import {
    getDepartmentBudget,
    createPPMP
} from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

export default function CreatePPMPModal({
    show,
    onClose,
    onSuccess
}) {
    const { showAlert } = useAlert();

    const [budgets, setBudgets] = useState([]);
    const [selectedBudgetId, setSelectedBudgetId] = useState("");
    const [ppmpType, setPpmpType] = useState("REGULAR");
    const [projectDescription, setProjectDescription] = useState("");

    const [loading, setLoading] = useState(false);
    const [loadingBudget, setLoadingBudget] = useState(false);

    useEffect(() => {
        if (show) {
            loadBudget();
        } else {
            resetForm();
        }
    }, [show]);

    const resetForm = () => {
        setBudgets([]);
        setSelectedBudgetId("");
        setPpmpType("REGULAR");
        setLoading(false);
        setLoadingBudget(false);
        setProjectDescription("");
    };

    const loadBudget = async () => {
        setLoadingBudget(true);

        try {
            const response = await getDepartmentBudget();
            const budgetData = response.data.data || [];

            // Only allocations that can still be used for PPMP planning
            const availableBudgets = budgetData.filter(
                (budget) =>
                    budget.status === "APPROVED" &&
                    Number(budget.remaining_budget || 0) > 0
            );

            setBudgets(availableBudgets);

            if (availableBudgets.length === 1) {
                setSelectedBudgetId(availableBudgets[0].id);
            }
        } catch (err) {
            console.error(err);
            showAlert({
                type: "failed",
                title: "An error occurred",
                message: "Failed to load department budget. Please try again."
            });
            setBudgets([]);
        } finally {
            setLoadingBudget(false);
        }
    };

    const selectedBudget = budgets.find(
        (budget) => budget.id === selectedBudgetId
    );

    const remainingBudget = Number(
        selectedBudget?.remaining_budget || 0
    );

    const handleBudgetChange = (e) => {
        setSelectedBudgetId(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedBudget) {
            showAlert({
                type: "failed",
                title: "Missing Budget",
                message: "Please select a source of funds."
            });
            return;
        }

        if (!projectDescription.trim()) {
            showAlert({
                type: "failed",
                title: "Missing Project Description",
                message: "Please provide a project description."
            });
            return;
        }

        setLoading(true);

        try {
            const response = await createPPMP({
                department_budget: selectedBudget.id,
                ppmp_type: ppmpType,
                project_description: projectDescription.trim()
            });

            onSuccess(response.data.data);

            showAlert({
                type: "success",
                title: "Success",
                message: "PPMP created successfully."
            });

            resetForm();

        } catch (err) {
            console.error(err);

            showAlert({
                type: "failed",
                title: "An error occurred",
                message:
                    err.response?.data?.message ||
                    "Failed to create PPMP. Please try again."
            });
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 1050,
                backgroundColor: "rgba(0,0,0,0.5)",
                overflowY: "auto"
            }}
            onClick={onClose}
        >
            <div
                className="modal-dialog modal-dialog-centered my-4"
                style={{ maxWidth: "560px" }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="modal-content position-relative"
                    style={{
                        borderRadius: "12px",
                        border: "none",
                        overflow: "hidden"
                    }}
                >
                    <form onSubmit={handleSubmit}>

                        {/* Header */}
                        <div
                            className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2"
                            style={{
                                backgroundColor: "#fff",
                                color: "#8B0000"
                            }}
                        >
                            <div>
                                <h5 className="mb-1 fw-bold">
                                    Create PPMP
                                </h5>

                                <span
                                    className="small"
                                    style={{ color: "#777" }}
                                >
                                    Create a new Project Procurement Management
                                    Plan for your department
                                </span>
                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                style={{
                                    filter:
                                        "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)"
                                }}
                                onClick={onClose}
                            ></button>
                        </div>

                        <div className="px-4 py-4">

                            {loadingBudget ? (

                                <div className="text-center py-5">
                                    <div
                                        className="spinner-border spinner-border-sm"
                                        style={{ color: "#8B0000" }}
                                    ></div>

                                    <div className="small text-muted mt-2">
                                        Loading department budget...
                                    </div>
                                </div>

                            ) : budgets.length === 0 ? (

                                <div
                                    className="d-flex align-items-start gap-2"
                                    style={{
                                        borderLeft: "3px solid #0D6EFD",
                                        backgroundColor: "#E7F1FF",
                                        borderRadius: "8px",
                                        padding: "12px"
                                    }}
                                >
                                    <i
                                        className="bi bi-info-circle-fill"
                                        style={{
                                            color: "#0D6EFD",
                                            fontSize: "0.9rem",
                                            marginTop: "2px"
                                        }}
                                    ></i>

                                    <div style={{ color: "#0D6EFD" }}>
                                        <div className="fw-bold small mb-1">
                                            No available department budget.
                                        </div>

                                        <div className="small">
                                            There is currently no approved
                                            department budget with remaining
                                            funds available for PPMP planning.
                                        </div>
                                    </div>
                                </div>

                            ) : (

                                <>
                                    {/* Department & Fiscal Year */}
                                    <div
                                        className="rounded mb-3"
                                        style={{
                                            backgroundColor: "#FAFAFA",
                                            border: "1px solid #EFEFEF",
                                            padding: "1.25rem"
                                        }}
                                    >
                                        <div className="row g-3">

                                            <div className="col-md-6">
                                                <div
                                                    className="text-uppercase small text-muted mb-1"
                                                    style={{
                                                        letterSpacing: "0.5px",
                                                        fontSize: "0.7rem"
                                                    }}
                                                >
                                                    Department
                                                </div>

                                                <div className="fw-semibold">
                                                    {selectedBudget?.department_name || "—"}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <div
                                                    className="text-uppercase small text-muted mb-1"
                                                    style={{
                                                        letterSpacing: "0.5px",
                                                        fontSize: "0.7rem"
                                                    }}
                                                >
                                                    Fiscal Year
                                                </div>

                                                <div className="fw-semibold">
                                                    FY{" "}
                                                    {selectedBudget?.fiscal_year?.year ||
                                                        "—"}
                                                </div>
                                            </div>

                                        </div>
                                    </div>

                                    {/* PPMP Type */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            PPMP Type
                                        </label>

                                        <select
                                            className="form-select"
                                            value={ppmpType}
                                            onChange={(e) =>
                                                setPpmpType(e.target.value)
                                            }
                                            disabled={loading}
                                        >
                                            <option value="REGULAR">
                                                Regular
                                            </option>

                                            <option value="SUPPLEMENTAL">
                                                Supplemental
                                            </option>
                                        </select>

                                        <div className="form-text">
                                            Select Supplemental only when the
                                            PPMP is for an additional authorized
                                            procurement plan.
                                        </div>
                                    </div>

                                    {/* Project Description */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Project Description{" "}
                                            <span style={{ color: "#8B0000" }}>
                                                *
                                            </span>
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows={4}
                                            value={projectDescription}
                                            onChange={(e) =>
                                                setProjectDescription(e.target.value)
                                            }
                                            placeholder="Describe the procurement project and its intended purpose."
                                            disabled={loading}
                                        />

                                        <div className="form-text">
                                            Provide a concise description of the procurement
                                            project and its intended purpose.
                                        </div>
                                    </div>

                                    {/* Source of Funds */}
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Source of Funds
                                        </label>

                                        <select
                                            className="form-select"
                                            value={selectedBudgetId}
                                            onChange={handleBudgetChange}
                                            disabled={loading}
                                        >
                                            <option value="">
                                                Select source of funds
                                            </option>

                                            {budgets.map((budget) => (
                                                <option
                                                    key={budget.id}
                                                    value={budget.id}
                                                >
                                                    {budget.source_of_funds}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Budget Overview */}
                                    {selectedBudget && (
                                        <div
                                            className="rounded mb-3"
                                            style={{
                                                backgroundColor: "#FAFAFA",
                                                border: "1px solid #EFEFEF",
                                                padding: "1rem"
                                            }}
                                        >
                                            <div className="row g-3">

                                                <div className="col-4">
                                                    <div
                                                        className="text-uppercase small text-muted mb-1"
                                                        style={{
                                                            fontSize: "0.65rem"
                                                        }}
                                                    >
                                                        Allocated
                                                    </div>

                                                    <div className="fw-semibold">
                                                        ₱
                                                        {Number(
                                                            selectedBudget.allocated_budget ||
                                                            0
                                                        ).toLocaleString()}
                                                    </div>
                                                </div>

                                                <div className="col-4">
                                                    <div
                                                        className="text-uppercase small text-muted mb-1"
                                                        style={{
                                                            fontSize: "0.65rem"
                                                        }}
                                                    >
                                                        PPMP Planned
                                                    </div>

                                                    <div className="fw-semibold">
                                                        ₱
                                                        {Number(
                                                            selectedBudget.total_ppmp_planned_budget ||
                                                            0
                                                        ).toLocaleString()}
                                                    </div>
                                                </div>

                                                <div className="col-4">
                                                    <div
                                                        className="text-uppercase small text-muted mb-1"
                                                        style={{
                                                            fontSize: "0.65rem"
                                                        }}
                                                    >
                                                        Remaining
                                                    </div>

                                                    <div
                                                        className="fw-bold"
                                                        style={{
                                                            color: "#1E7E34"
                                                        }}
                                                    >
                                                        ₱
                                                        {remainingBudget.toLocaleString()}
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    )}

                                    {/* Information */}
                                    <div
                                        className="d-flex align-items-start gap-2"
                                        style={{
                                            backgroundColor: "#FFF8E1",
                                            borderRadius: "8px",
                                            padding: "12px"
                                        }}
                                    >
                                        <i
                                            className="bi bi-info-circle-fill"
                                            style={{
                                                color: "#8A6D00",
                                                fontSize: "0.9rem",
                                                marginTop: "2px"
                                            }}
                                        ></i>

                                        <div
                                            className="small"
                                            style={{ color: "#6B5700" }}
                                        >
                                            The PPMP budget will be included in
                                            the planned amount of the selected
                                            department fund allocation.
                                            Multiple PPMPs may be created for
                                            the same fiscal year.
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Footer */}
                            <div className="d-flex justify-content-end align-items-center gap-2 mt-4">

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary fw-semibold"
                                    style={{
                                        padding: "0.6rem 1.5rem",
                                        borderRadius: "8px"
                                    }}
                                    onClick={onClose}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn fw-semibold d-flex align-items-center justify-content-center gap-1"
                                    style={{
                                        backgroundColor: "#8B0000",
                                        color: "#fff",
                                        padding: "0.6rem 1.5rem",
                                        borderRadius: "8px"
                                    }}
                                    disabled={
                                        loading ||
                                        loadingBudget ||
                                        budgets.length === 0 ||
                                        !selectedBudget
                                    }
                                >
                                    {loading ? (
                                        <>
                                            <span
                                                className="spinner-border spinner-border-sm"
                                                role="status"
                                            ></span>
                                            Creating...
                                        </>
                                    ) : (
                                        "Create PPMP"
                                    )}
                                </button>

                            </div>

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
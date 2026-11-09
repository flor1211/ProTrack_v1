import { useEffect, useState } from "react";
import { X, FilePlus2, Plus } from "lucide-react";

import {
    getDepartmentBudget,
    createPPMP
} from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens (same as EditProfileModal) ---------- */
const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const SEMANTIC_RED = "#C0392B";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const SUBTLE_BG = "#f6f5f2";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* ---------- Shared building blocks (same as EditProfileModal) ---------- */
const HoverButton = ({
    style,
    variant = "outline",
    children,
    type = "button",
    ...props
}) => {
    const [hover, setHover] = useState(false);

    const active = hover && !props.disabled;

    const hoverStyle =
        variant === "solid"
            ? {
                backgroundColor: active
                    ? CRIMSON_DARK
                    : style.backgroundColor,
            }
            : {
                backgroundColor: active ? "#f4f4f4" : style.backgroundColor,
                border: style.border,
            };

    return (
        <button
            type={type}
            style={{
                ...style,
                ...hoverStyle,
            }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

const FormGroup = ({ label, children, hint }) => (
    <div
        style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
        }}
    >
        <label
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: MUTED,
                textTransform: "uppercase",
            }}
        >
            {label}
        </label>

        {children}

        {hint && (
            <div
                style={{
                    fontSize: "12px",
                    color: MUTED,
                    lineHeight: 1.5,
                }}
            >
                {hint}
            </div>
        )}
    </div>
);

const StatBlock = ({ label, value, color = INK }) => (
    <div>
        <div
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: MUTED,
                textTransform: "uppercase",
                marginBottom: "4px",
            }}
        >
            {label}
        </div>

        <div
            style={{
                fontSize: "14px",
                fontWeight: 700,
                color,
            }}
        >
            {value}
        </div>
    </div>
);

const inputStyle = {
    height: "38px",
    borderRadius: "8px",
    border: `1px solid ${BORDER}`,
    padding: "0 10px",
    fontSize: "14px",
    color: INK,
    backgroundColor: "#fff",
    outline: "none",
    fontFamily,
    width: "100%",
    boxSizing: "border-box",
};

const panelStyle = {
    backgroundColor: SUBTLE_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: "10px",
    padding: "14px 16px",
};

const formatPeso = (amount) => `₱${Number(amount || 0).toLocaleString()}`;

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

    const submitDisabled =
        loading ||
        loadingBudget ||
        budgets.length === 0 ||
        !selectedBudget;

    return (
        <div
            className="modal d-block department-create-ppmp-modal"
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
            <style>{`
                .department-create-ppmp-modal input:focus:not(.is-invalid):not(.is-valid),
                .department-create-ppmp-modal select:focus:not(.is-invalid):not(.is-valid),
                .department-create-ppmp-modal textarea:focus:not(.is-invalid):not(.is-valid) {
                    border-color: var(--brand-primary) !important;
                    box-shadow: 0 0 0 3px var(--brand-primary-soft) !important;
                }
            `}</style>
            <div
                className="modal-dialog modal-dialog-centered my-4"
                style={{ maxWidth: "560px" }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="modal-content"
                    style={{
                        fontFamily,
                        borderRadius: "16px",
                        border: "none",
                        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                        maxHeight: "90vh",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    <form
                        onSubmit={handleSubmit}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            minHeight: 0,
                            flex: 1,
                        }}
                    >

                        {/* Header */}

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                padding: "24px 28px 0",
                                flexShrink: 0,
                            }}
                        >
                            <div>
                                <h2
                                    style={{
                                        margin: 0,
                                        fontSize: "17px",
                                        fontWeight: 700,
                                        color: CRIMSON,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                    }}
                                >

                                    Create PPMP
                                </h2>

                                <div
                                    style={{
                                        marginTop: "4px",
                                        fontSize: "13px",
                                        color: MUTED,
                                    }}
                                >
                                    Create a new Project Procurement Management
                                    Plan for your department
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                style={{
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: MUTED,
                                    padding: "4px",
                                    borderRadius: "6px",
                                    display: "flex",
                                }}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div
                            style={{
                                height: "0.5px",
                                backgroundColor: BORDER,
                                margin: "18px 28px 0",
                                flexShrink: 0,
                            }}
                        />

                        {/* Body */}

                        <div
                            className="modal-body"
                            style={{
                                padding: "18px 28px 0",
                                overflowY: "auto",
                                flex: 1,
                                scrollbarWidth: "none",
                                msOverflowStyle: "none",
                            }}
                        >

                            {loadingBudget ? (

                                <div
                                    style={{
                                        textAlign: "center",
                                        padding: "48px 0",
                                    }}
                                >
                                    <div
                                        className="spinner-border spinner-border-sm"
                                        style={{ color: CRIMSON }}
                                    ></div>

                                    <div
                                        style={{
                                            marginTop: "8px",
                                            fontSize: "13px",
                                            color: MUTED,
                                        }}
                                    >
                                        Loading department budget...
                                    </div>
                                </div>

                            ) : budgets.length === 0 ? (

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: "8px",
                                        borderLeft: "3px solid #0D6EFD",
                                        backgroundColor: "#E7F1FF",
                                        borderRadius: "8px",
                                        padding: "12px",
                                    }}
                                >
                                    <i
                                        className="bi bi-info-circle-fill"
                                        style={{
                                            color: "#0D6EFD",
                                            fontSize: "14px",
                                            marginTop: "1px",
                                        }}
                                    ></i>

                                    <div style={{ color: "#0D6EFD" }}>
                                        <div
                                            style={{
                                                fontSize: "13px",
                                                fontWeight: 700,
                                                marginBottom: "2px",
                                            }}
                                        >
                                            No available department budget.
                                        </div>

                                        <div style={{ fontSize: "13px" }}>
                                            There is currently no approved
                                            department budget with remaining
                                            funds available for PPMP planning.
                                        </div>
                                    </div>
                                </div>

                            ) : (

                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "14px",
                                    }}
                                >
                                    {/* Department & Fiscal Year */}

                                    <div
                                        style={{
                                            ...panelStyle,
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gap: "12px 14px",
                                        }}
                                    >
                                        <StatBlock
                                            label="Department"
                                            value={
                                                selectedBudget?.department_name ||
                                                "—"
                                            }
                                        />

                                        <StatBlock
                                            label="Fiscal Year"
                                            value={
                                                selectedBudget?.fiscal_year?.year
                                                    ? `FY ${selectedBudget.fiscal_year.year}`
                                                    : "—"
                                            }
                                        />
                                    </div>

                                    {/* PPMP Type */}

                                    <FormGroup
                                        label="PPMP Type"
                                        hint="Select Supplemental only when the PPMP is for an additional authorized procurement plan."
                                    >
                                        <select
                                            value={ppmpType}
                                            onChange={(e) =>
                                                setPpmpType(e.target.value)
                                            }
                                            disabled={loading}
                                            style={{
                                                ...inputStyle,
                                                cursor: "pointer",
                                            }}
                                        >
                                            <option value="REGULAR">
                                                Regular
                                            </option>

                                            <option value="SUPPLEMENTAL">
                                                Supplemental
                                            </option>
                                        </select>
                                    </FormGroup>

                                    {/* Project Description */}

                                    <FormGroup
                                        label={
                                            <>
                                                Project Description{" "}
                                                <span style={{ color: SEMANTIC_RED }}>
                                                    *
                                                </span>
                                            </>
                                        }
                                        hint="Provide a concise description of the procurement project and its intended purpose."
                                    >
                                        <textarea
                                            rows="4"
                                            value={projectDescription}
                                            onChange={(e) =>
                                                setProjectDescription(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Describe the procurement project and its intended purpose."
                                            disabled={loading}
                                            style={{
                                                ...inputStyle,
                                                height: "auto",
                                                padding: "8px 10px",
                                                resize: "vertical",
                                            }}
                                        />
                                    </FormGroup>

                                    {/* Source of Funds */}

                                    <FormGroup label="Source of Funds">
                                        <select
                                            value={selectedBudgetId}
                                            onChange={handleBudgetChange}
                                            disabled={loading}
                                            style={{
                                                ...inputStyle,
                                                cursor: "pointer",
                                            }}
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
                                    </FormGroup>

                                    {/* Budget Overview */}

                                    {selectedBudget && (
                                        <div
                                            style={{
                                                ...panelStyle,
                                                display: "grid",
                                                gridTemplateColumns:
                                                    "1fr 1fr 1fr",
                                                gap: "12px",
                                            }}
                                        >
                                            <StatBlock
                                                label="Allocated"
                                                value={formatPeso(
                                                    selectedBudget.allocated_budget
                                                )}
                                            />

                                            <StatBlock
                                                label="PPMP Planned"
                                                value={formatPeso(
                                                    selectedBudget.total_ppmp_planned_budget
                                                )}
                                            />

                                            <StatBlock
                                                label="Remaining"
                                                value={formatPeso(
                                                    remainingBudget
                                                )}
                                                color="#1E7E34"
                                            />
                                        </div>
                                    )}

                                    {/* Information */}

                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "flex-start",
                                            gap: "8px",
                                            backgroundColor: "#FFF8E1",
                                            border: "1px solid #F1E3A8",
                                            borderRadius: "8px",
                                            padding: "10px 12px",
                                        }}
                                    >
                                        <i
                                            className="bi bi-info-circle-fill"
                                            style={{
                                                color: "#8A6D00",
                                                fontSize: "14px",
                                                marginTop: "1px",
                                            }}
                                        ></i>

                                        <div
                                            style={{
                                                fontSize: "13px",
                                                color: "#6B5700",
                                                lineHeight: 1.5,
                                            }}
                                        >
                                            The PPMP budget will be included in
                                            the planned amount of the selected
                                            department fund allocation.
                                            Multiple PPMPs may be created for
                                            the same fiscal year.
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}

                        <div
                            className="modal-footer"
                            style={{
                                display: "flex",
                                gap: "10px",
                                justifyContent: "flex-end",
                                alignItems: "center",
                                margin: "20px 28px 24px",
                                paddingTop: "16px",
                                borderTop: `0.5px solid ${BORDER}`,
                                flexShrink: 0,
                            }}
                        >
                            <HoverButton
                                style={{
                                    minWidth: "110px",
                                    height: "40px",
                                    borderRadius: "8px",
                                    border: `1px solid ${BORDER}`,
                                    backgroundColor: "#fff",
                                    fontSize: "14px",
                                    fontWeight: 600,
                                    color: INK,
                                    cursor: loading
                                        ? "not-allowed"
                                        : "pointer",
                                    fontFamily,
                                    padding: "0 16px",
                                }}
                                variant="outline"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </HoverButton>

                            <HoverButton
                                type="submit"
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "8px",
                                    minWidth: "140px",
                                    height: "40px",
                                    borderRadius: "8px",
                                    border: "none",
                                    backgroundColor: submitDisabled
                                        ? "var(--brand-primary-border)"
                                        : CRIMSON,
                                    fontSize: "14px",
                                    fontWeight: 600,
                                    color: "var(--brand-primary-foreground)",
                                    cursor: submitDisabled
                                        ? "not-allowed"
                                        : "pointer",
                                    fontFamily,
                                    transition: "background 0.15s",
                                    padding: "0 16px",
                                }}
                                variant="solid"
                                disabled={submitDisabled}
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
                                    <>
                                        <Plus size={15} />
                                        Create PPMP
                                    </>
                                )}
                            </HoverButton>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}

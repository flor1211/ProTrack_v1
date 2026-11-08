import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { getDepartmentBudgetDetails } from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens (same as CreatePPMPModal) ---------- */
const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* ---------- Shared building blocks (same as CreatePPMPModal) ---------- */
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

const StatBlock = ({ label, value, color = INK, children }) => (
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

        {children ?? (
            <div
                style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    color,
                }}
            >
                {value}
            </div>
        )}
    </div>
);

const panelStyle = {
    backgroundColor: "#ffffff",
    border: `1px solid ${BORDER}`,
    borderRadius: "10px",
    padding: "14px 16px",
};

const sectionLabelStyle = {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.05em",
    color: MUTED,
    textTransform: "uppercase",
    marginBottom: "8px",
};

const statusBadge = (status) => {
    if (status === "APPROVED") {
        return { label: "Approved", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (status === "CLOSED") {
        return { label: "Closed", bg: "#EAEAEA", color: "#555555" };
    }
    return { label: status || "—", bg: "#FFF3CD", color: "#8A6D00" };
};

const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const toPercent = (part, total) => {
    const whole = Number(total || 0);
    if (whole <= 0) return 0;

    return Math.min(100, Math.max(0, (Number(part || 0) / whole) * 100));
};

const ProgressRow = ({ label, amount, percent, barColor }) => (
    <div>
        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: "5px",
                fontSize: "13px",
            }}
        >
            <span style={{ color: INK, fontWeight: 600 }}>{label}</span>
            <span style={{ color: MUTED }}>
                {formatCurrency(amount)}{" "}
                <span style={{ fontWeight: 700, color: INK }}>
                    ({percent.toFixed(1)}%)
                </span>
            </span>
        </div>

        <div
            style={{
                height: "8px",
                borderRadius: "999px",
                backgroundColor: "#e9e6e1",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    width: `${percent}%`,
                    height: "100%",
                    borderRadius: "999px",
                    backgroundColor: barColor,
                    transition: "width 0.3s",
                }}
            />
        </div>
    </div>
);

export default function ViewBudgetDetails({ show, onClose, budgetId }) {
    const { showAlert } = useAlert();

    const [budget, setBudget] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!show || !budgetId) {
            setBudget(null);
            setLoading(false);
            return;
        }

        let cancelled = false;

        const loadBudget = async () => {
            setLoading(true);

            try {
                const response = await getDepartmentBudgetDetails(budgetId);

                if (!cancelled) {
                    setBudget(response.data.data);
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setBudget(null);
                    showAlert({
                        type: "failed",
                        title: "An error occurred",
                        message: "Failed to load department budget details. Please try again."
                    });
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadBudget();

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, budgetId]);

    if (!show) return null;

    const badge = budget ? statusBadge(budget.status) : null;

    const committedPercent = budget
        ? toPercent(budget.committed_budget, budget.allocated_budget)
        : 0;

    const utilizedPercent = budget
        ? toPercent(budget.utilized_budget, budget.allocated_budget)
        : 0;

    const hasPlanned =
        budget &&
        budget.total_ppmp_planned_budget !== undefined &&
        budget.total_ppmp_planned_budget !== null;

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
                                Department Budget Details
                            </h2>

                            <div
                                style={{
                                    marginTop: "4px",
                                    fontSize: "13px",
                                    color: MUTED,
                                }}
                            >
                                View department budget information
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

                        {loading ? (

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

                        ) : !budget ? (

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
                                        Department budget not found.
                                    </div>

                                    <div style={{ fontSize: "13px" }}>
                                        The selected department budget could
                                        not be loaded.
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
                                {/* Department Information */}

                                <div>
                                    <div style={sectionLabelStyle}>
                                        Department Information
                                    </div>

                                    <div
                                        style={{
                                            ...panelStyle,
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gap: "14px",
                                        }}
                                    >
                                        <StatBlock
                                            label="Department"
                                            value={budget.department_name || "—"}
                                        />

                                        <StatBlock
                                            label="Fiscal Year"
                                            value={
                                                budget.fiscal_year?.year
                                                    ? `FY ${budget.fiscal_year.year}`
                                                    : "—"
                                            }
                                        />

                                        <StatBlock
                                            label="Source of Funds"
                                            value={budget.source_of_funds || "—"}
                                        />

                                        <StatBlock label="Status">
                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    backgroundColor: badge.bg,
                                                    color: badge.color,
                                                    fontWeight: 600,
                                                    fontSize: "0.75rem",
                                                }}
                                            >
                                                {badge.label}
                                            </span>
                                        </StatBlock>

                                        <StatBlock
                                            label="Created At"
                                            value={formatDate(budget.created_at)}
                                        />
                                    </div>
                                </div>

                                {/* Budget Overview */}

                                <div>
                                    <div style={sectionLabelStyle}>
                                        Budget Overview
                                    </div>

                                    <div
                                        style={{
                                            ...panelStyle,
                                            display: "grid",
                                            gridTemplateColumns: "1fr 1fr",
                                            gap: "14px",
                                        }}
                                    >
                                        <StatBlock
                                            label="Allocated"
                                            value={formatCurrency(
                                                budget.allocated_budget
                                            )}
                                        />

                                        <StatBlock
                                            label="Committed"
                                            value={formatCurrency(
                                                budget.committed_budget
                                            )}
                                        />

                                        <StatBlock
                                            label="Utilized"
                                            value={formatCurrency(
                                                budget.utilized_budget
                                            )}
                                        />

                                        <StatBlock
                                            label="Remaining"
                                            value={formatCurrency(
                                                budget.remaining_budget
                                            )}
                                            color="#1E7E34"
                                        />

                                        {hasPlanned && (
                                            <StatBlock
                                                label="PPMP Planned"
                                                value={formatCurrency(
                                                    budget.total_ppmp_planned_budget
                                                )}
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Budget Usage */}

                                <div>
                                    <div style={sectionLabelStyle}>
                                        Budget Usage
                                    </div>

                                    <div
                                        style={{
                                            ...panelStyle,
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "14px",
                                        }}
                                    >
                                        <ProgressRow
                                            label="Committed"
                                            amount={budget.committed_budget}
                                            percent={committedPercent}
                                            barColor="#8A6D00"
                                        />

                                        <ProgressRow
                                            label="Utilized"
                                            amount={budget.utilized_budget}
                                            percent={utilizedPercent}
                                            barColor={CRIMSON}
                                        />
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
                                cursor: "pointer",
                                fontFamily,
                                padding: "0 16px",
                            }}
                            variant="outline"
                            onClick={onClose}
                        >
                            Close
                        </HoverButton>
                    </div>

                </div>
            </div>
        </div>
    );
}
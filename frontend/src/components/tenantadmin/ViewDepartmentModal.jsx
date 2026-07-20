import { formatCurrency } from "../../pages/tenantadmin/Departments";

const ViewDepartmentModal = ({ show, department, onClose, onEdit, onDeactivate }) => {
    if (!show || !department) return null;

    const statusColor =
        department.status === "Active"
            ? { bg: "#E6F4EA", color: "#1E7E34" }
            : { bg: "#F8D7DA", color: "#B02A37" };

    const budgetRemaining = department.budgetAllocation - department.budgetUsed;
    const budgetUsedPercent = department.budgetAllocation
        ? Math.round((department.budgetUsed / department.budgetAllocation) * 100)
        : 0;

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{ position: "fixed", inset: 0, zIndex: 1050, backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
            onClick={onClose}
        >
            <div
                className="modal-dialog modal-dialog-centered my-4"
                style={{ maxWidth: "480px" }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="modal-content position-relative"
                    style={{ borderRadius: "12px", border: "none", overflow: "hidden" }}
                >
                    {/* Header */}
                    <div
                        className="d-flex justify-content-between align-items-start px-4 pt-4 pb-2"
                        style={{ backgroundColor: "#fff", color: "#8B0000" }}
                    >
                        <div>
                            <h5 className="mb-1 fw-bold">{department.name}</h5>
                            <span className="small" style={{ color: "#777" }}>
                                {department.status} department · {department.activeUsers} users
                            </span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{ backgroundColor: "#FFF3CD", color: "#8A6D00", fontWeight: 700 }}
                            >
                                {department.code}
                            </span>
                            <button
                                type="button"
                                className="btn-close"
                                style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                                onClick={onClose}
                            ></button>
                        </div>
                    </div>

                    <div className="px-4 py-4">
                        <div className="border rounded mb-4 overflow-hidden">
                            {[
                                ["Department head", department.head],
                                ["Budget allocation", formatCurrency(department.budgetAllocation)],
                                ["Budget used", `${formatCurrency(department.budgetUsed)} (${budgetUsedPercent}%)`],
                                ["Budget remaining", <span style={{ color: "#1E7E34", fontWeight: 700 }}>{formatCurrency(budgetRemaining)}</span>],
                                ["Active users", `${department.activeUsers} users`],
                                ["Total PRs submitted", `${department.totalPRs} requests`],
                            ].map(([label, value], index, arr) => (
                                <div
                                    key={label}
                                    className="d-flex justify-content-between align-items-center px-3 py-2"
                                    style={{
                                        backgroundColor: index % 2 === 0 ? "#fafafa" : "#fff",
                                        borderBottom: index !== arr.length - 1 ? "1px solid #f1f1f1" : "none",
                                    }}
                                >
                                    <span className="text-uppercase small text-muted" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        {label}
                                    </span>
                                    <span className="fw-semibold small text-end">{value}</span>
                                </div>
                            ))}
                            <div
                                className="d-flex justify-content-between align-items-center px-3 py-2"
                                style={{ backgroundColor: "#fff" }}
                            >
                                <span className="text-uppercase small text-muted" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                    Status
                                </span>
                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{ backgroundColor: statusColor.bg, color: statusColor.color, fontWeight: 600 }}
                                >
                                    {department.status}
                                </span>
                            </div>
                        </div>

                        {/* Footer actions: right-aligned, spaced above, no full-width stretch */}
                        <div
                            className="d-flex justify-content-end align-items-center gap-2 mt-4 pt-3"
                            style={{ borderTop: "1px solid #f1f1f1" }}
                        >
                            <button
                                type="button"
                                className="btn btn-outline-secondary fw-semibold"
                                style={{ padding: "0.55rem 1.25rem", borderRadius: "8px" }}
                                onClick={onClose}
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                className="btn fw-semibold d-flex align-items-center justify-content-center gap-1"
                                style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.55rem 1.25rem", borderRadius: "8px" }}
                                onClick={() => onEdit(department)}
                            >
                                <i className="bi bi-pencil"></i> Edit
                            </button>
                            {department.status === "Active" && (
                                <button
                                    type="button"
                                    className="btn fw-semibold d-flex align-items-center justify-content-center gap-1"
                                    style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.55rem 1.25rem", borderRadius: "8px" }}
                                    onClick={() => onDeactivate(department)}
                                >
                                    <i className="bi bi-building-dash"></i> Deactivate
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewDepartmentModal;
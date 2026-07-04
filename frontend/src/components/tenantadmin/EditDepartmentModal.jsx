import { useEffect, useState } from "react";

const EditDepartmentModal = ({ show, department, onClose, onSave }) => {
    const [form, setForm] = useState({
        name: "",
        code: "",
        head: "",
        budgetAllocation: "",
        status: "Active",
    });

    useEffect(() => {
        if (department) {
            setForm({
                name: department.name,
                code: department.code,
                head: department.head,
                budgetAllocation: department.budgetAllocation,
                status: department.status,
            });
        }
    }, [department]);

    if (!show || !department) return null;

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSave = () => {
        onSave({
            ...department,
            ...form,
            budgetAllocation: Number(form.budgetAllocation) || 0,
        });
    };

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{ position: "fixed", inset: 0, zIndex: 1050, backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
            onClick={onClose}
        >
            <div
                className="modal-dialog modal-dialog-centered my-4"
                style={{ maxWidth: "620px" }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="modal-content position-relative"
                    style={{ borderRadius: "12px", border: "none", overflow: "hidden" }}
                >
                    {/* Header */}
                    <div
                        className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2"
                        style={{ backgroundColor: "#fff", color: "#8B0000" }}
                    >
                        <div>
                            <h5 className="mb-1 fw-bold">Edit Department</h5>
                            <span className="small" style={{ color: "#777" }}>
                                {department.name}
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
                        <div className="row g-3 mb-3">
                            <div className="col-md-8">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                    Department name *
                                </div>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={form.name}
                                    onChange={handleChange("name")}
                                />
                            </div>
                            <div className="col-md-4">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                    Short code *
                                </div>
                                <input
                                    type="text"
                                    className="form-control text-uppercase"
                                    value={form.code}
                                    onChange={handleChange("code")}
                                />
                            </div>
                            <div className="col-md-6">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                    Department head *
                                </div>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={form.head}
                                    onChange={handleChange("head")}
                                />
                            </div>
                            <div className="col-md-6">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                    Annual budget allocation *
                                </div>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={form.budgetAllocation}
                                    onChange={handleChange("budgetAllocation")}
                                />
                            </div>
                            <div className="col-md-6">
                                <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                    Status
                                </div>
                                <select className="form-select" value={form.status} onChange={handleChange("status")}>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div
                            className="d-flex align-items-start gap-2 mb-4"
                            style={{ borderLeft: "3px solid #8A6D00", paddingLeft: "12px" }}
                        >
                            <i className="bi bi-exclamation-triangle-fill" style={{ color: "#8A6D00", fontSize: "0.85rem", marginTop: "2px" }}></i>
                            <span className="small" style={{ color: "#8A6D00" }}>
                                Budget changes will take effect immediately for new procurement requests.
                            </span>
                        </div>

                        {/* Footer actions: right-aligned, no full-width stretch */}
                        <div className="d-flex justify-content-end align-items-center gap-2 mt-4 pt-3" style={{ borderTop: "1px solid #f1f1f1" }}>
                            <button
                                type="button"
                                className="btn btn-outline-secondary fw-semibold"
                                style={{ padding: "0.6rem 1.5rem", borderRadius: "8px" }}
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn fw-semibold d-flex align-items-center justify-content-center gap-1"
                                style={{ backgroundColor: "#8B0000", color: "#fff", padding: "0.6rem 1.5rem", borderRadius: "8px" }}
                                onClick={handleSave}
                            >
                                <i className="bi bi-check-lg"></i> Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditDepartmentModal;
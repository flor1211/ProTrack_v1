import { useState } from "react";

const emptyForm = {
    name: "",
    code: "",
    head: "",
    budgetAllocation: "",
    fiscalYear: new Date().getFullYear().toString(),
    status: "Active",
};

const CreateDepartmentModal = ({ show, onClose, onCreate }) => {
    const [form, setForm] = useState(emptyForm);

    if (!show) return null;

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleCreate = () => {
        onCreate({
            name: form.name,
            code: form.code.toUpperCase(),
            head: form.head,
            budgetAllocation: Number(form.budgetAllocation) || 0,
            fiscalYear: form.fiscalYear,
            status: form.status,
        });
        setForm(emptyForm);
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
                            <h5 className="mb-1 fw-bold">Create Department</h5>
                            <span className="small" style={{ color: "#777" }}>
                                Register a new requesting department
                            </span>
                        </div>
                        <button
                            type="button"
                            className="btn-close"
                            style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                            onClick={onClose}
                        ></button>
                    </div>

                    <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
                        <div className="px-4 py-4">
                            <div className="row g-3 mb-3">
                                <div className="col-md-8">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Department name *
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. College of Informatics and Computing Sciences"
                                        autoComplete="off"
                                        name="new-department-name"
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
                                        placeholder="e.g. CICS"
                                        autoComplete="off"
                                        name="new-department-code"
                                        value={form.code}
                                        onChange={handleChange("code")}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Department head *
                                    </div>
                                    <select
                                        className="form-select"
                                        autoComplete="off"
                                        name="new-department-head"
                                        value={form.head}
                                        onChange={handleChange("head")}
                                    >
                                        <option value="">— Select user —</option>
                                        <option value="Mr. Florencio Jr. Rosales">Mr. Florencio Jr. Rosales</option>
                                        <option value="Ms. John Pauleen Delas Alas">Ms. John Pauleen Delas Alas</option>
                                        <option value="Mr. Ryan Paul Palas">Mr. Ryan Paul Palas</option>
                                        <option value="Ms. Colleen Mhearl Perez">Ms. Colleen Mhearl Perez</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Annual budget allocation *
                                    </div>
                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="₱0.00"
                                        autoComplete="off"
                                        name="new-department-budget"
                                        value={form.budgetAllocation}
                                        onChange={handleChange("budgetAllocation")}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Fiscal year
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        autoComplete="off"
                                        name="new-department-fiscal-year"
                                        value={form.fiscalYear}
                                        onChange={handleChange("fiscalYear")}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Status
                                    </div>
                                    <select
                                        className="form-select"
                                        autoComplete="off"
                                        name="new-department-status"
                                        value={form.status}
                                        onChange={handleChange("status")}
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div
                                className="d-flex align-items-start gap-2 mb-4"
                                style={{ borderLeft: "3px solid #8A6D00", paddingLeft: "12px" }}
                            >
                                <i className="bi bi-info-circle-fill" style={{ color: "#8A6D00", fontSize: "0.85rem", marginTop: "2px" }}></i>
                                <span className="small" style={{ color: "#8A6D00" }}>
                                    The department will be able to submit procurement requests once created.
                                </span>
                            </div>

                            {/* Footer actions: right-aligned, no full-width stretch */}
                            <div className="d-flex justify-content-end align-items-center gap-2">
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
                                    onClick={handleCreate}
                                >
                                    <i className="bi bi-building-add"></i> Create Department
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateDepartmentModal;
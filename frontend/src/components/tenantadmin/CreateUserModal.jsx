import { useState } from "react";

const emptyForm = {
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    department: "",
    password: "",
};

const CreateUserModal = ({ show, onClose, onCreate }) => {
    const [form, setForm] = useState(emptyForm);
    const [showPassword, setShowPassword] = useState(false);

    if (!show) return null;

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleCreate = () => {
        onCreate({
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            role: form.role,
            roleFull: form.role === "Proc Staff" ? "Procurement Staff" : "Department User",
            department: form.department || "-",
            departmentFull: form.department || "-",
        });
        setForm(emptyForm);
        setShowPassword(false);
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
                style={{ maxWidth: "540px" }}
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
                            <h5 className="mb-1 fw-bold">Create User Account</h5>
                            <span className="small" style={{ color: "#777" }}>
                                Add a new system user and assign their role and department
                            </span>
                        </div>
                        <button
                            type="button"
                            className="btn-close"
                            style={{ filter: "brightness(0) saturate(100%) invert(11%) sepia(89%) saturate(7064%) hue-rotate(352deg) brightness(95%) contrast(102%)" }}
                            onClick={onClose}
                        ></button>
                    </div>

                    {/*
                        autoComplete="off" on the form + each field stops the browser from
                        treating this as a login form and autofilling saved credentials
                        (e.g. a saved username) into the nearest text input on the page,
                        such as an unrelated search bar behind the modal.
                    */}
                    <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
                        <div className="px-4 py-4">
                            <div className="row g-3 mb-3">
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        First name *
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Juan"
                                        autoComplete="off"
                                        name="new-first-name"
                                        value={form.firstName}
                                        onChange={handleChange("firstName")}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Last name *
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Dela Cruz"
                                        autoComplete="off"
                                        name="new-last-name"
                                        value={form.lastName}
                                        onChange={handleChange("lastName")}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Email address *
                                    </div>
                                    <input
                                        type="email"
                                        className="form-control"
                                        placeholder="user@batstate-u.edu.ph"
                                        autoComplete="off"
                                        name="new-user-email"
                                        value={form.email}
                                        onChange={handleChange("email")}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Role *
                                    </div>
                                    <select
                                        className="form-select"
                                        autoComplete="off"
                                        name="new-user-role"
                                        value={form.role}
                                        onChange={handleChange("role")}
                                    >
                                        <option value="">- Select role -</option>
                                        <option value="Dept User">Department User</option>
                                        <option value="Proc Staff">Procurement Staff</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Department
                                    </div>
                                    <select
                                        className="form-select"
                                        autoComplete="off"
                                        name="new-user-department"
                                        value={form.department}
                                        onChange={handleChange("department")}
                                    >
                                        <option value="">- Select department -</option>
                                        <option value="CICS">CICS</option>
                                        <option value="COE">COE</option>
                                        <option value="CBA">CBA</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-uppercase small text-muted mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.7rem" }}>
                                        Temporary password *
                                    </div>
                                    <div className="position-relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            className="form-control"
                                            placeholder="Min. 8 characters"
                                            autoComplete="new-password"
                                            name="new-user-temp-password"
                                            style={{ paddingRight: "2.5rem" }}
                                            value={form.password}
                                            onChange={handleChange("password")}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            tabIndex={-1}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="btn"
                                            style={{
                                                position: "absolute",
                                                top: "50%",
                                                right: "4px",
                                                transform: "translateY(-50%)",
                                                padding: "0.25rem 0.5rem",
                                                color: "#777",
                                                border: "none",
                                                background: "transparent",
                                            }}
                                        >
                                            <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="d-flex align-items-start gap-2 mb-4"
                                style={{ borderLeft: "3px solid #8A6D00", paddingLeft: "12px" }}
                            >
                                <i className="bi bi-info-circle-fill" style={{ color: "#8A6D00", fontSize: "0.85rem", marginTop: "2px" }}></i>
                                <span className="small" style={{ color: "#8A6D00" }}>
                                    The user will be prompted to change their temporary password on first login.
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
                                    <i className="bi bi-person-plus"></i> Create Account
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateUserModal;
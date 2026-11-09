import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import { useAlert } from "../../../contexts/useAlert";
import {
    UserRound,
    Mail,
    AtSign,
    ShieldCheck,
    Building2,
    X,
} from "lucide-react";

const EditTenantAdminProfileModal = ({
    show,
    onHide,
    initialData,
    onSave,
}) => {
    const { showAlert } = useAlert();
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        username: "",
    });

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (initialData) {
            setForm({
                firstName: initialData.firstName || "",
                lastName: initialData.lastName || "",
                email: initialData.email || "",
                username: initialData.username || "",
            });
        }
    }, [initialData, show]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.firstName.trim()) {
            alert("Please enter your first name.");
            return;
        }

        if (!form.lastName.trim()) {
            alert("Please enter your last name.");
            return;
        }

        if (!form.email.trim()) {
            alert("Please enter your email.");
            return;
        }

        if (!form.username.trim()) {
            alert("Please enter your username.");
            return;
        }

        try {
            setSaving(true);

            await onSave(form);

            onHide();
        } catch (error) {
            console.error("Profile update failed:", error);

            const message =
                error?.response?.data?.username?.[0] ||
                error?.response?.data?.email?.[0] ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to update profile.";

            showAlert({ type: "error", message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            size="lg"
            backdrop="static"
        >
            <div className="tenant-profile-modal">

                {/* Header */}
                <div className="modal-header-simple">
                    <div>
                        <h5>Edit Administrator Profile</h5>
                        <p>
                            Update your account information.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onHide}
                        disabled={saving}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>

                    {/* Body */}
                    <div className="modal-body-simple">

                        {/* Personal Information */}
                        <div className="section-title">
                            <UserRound size={18} />
                            <span>Personal Information</span>
                        </div>

                        <div className="row g-3">

                            <div className="col-md-6">
                                <label className="form-label">
                                    First Name
                                </label>

                                <input
                                    type="text"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="Enter first name"
                                    disabled={saving}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Last Name
                                </label>

                                <input
                                    type="text"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="Enter last name"
                                    disabled={saving}
                                />
                            </div>

                        </div>

                        {/* Account Information */}
                        <div className="section-title mt-4">
                            <ShieldCheck size={18} />
                            <span>Account Information</span>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Email Address
                            </label>

                            <div className="input-with-icon">
                                <Mail size={17} />

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="Enter email address"
                                    disabled={saving}
                                />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Username
                            </label>

                            <div className="input-with-icon">
                                <AtSign size={17} />

                                <input
                                    type="text"
                                    name="username"
                                    value={form.username}
                                    onChange={handleChange}
                                    className="form-control"
                                    placeholder="Enter username"
                                    disabled={saving}
                                />
                            </div>
                        </div>

                        {/* Read Only Information */}
                        <div className="section-title mt-4">
                            <Building2 size={18} />
                            <span>Institutional Access</span>
                        </div>

                        <div className="row g-3">

                            <div className="col-md-6">
                                <label className="form-label">
                                    Role
                                </label>

                                <input
                                    type="text"
                                    value="Tenant Administrator"
                                    className="form-control readonly-field"
                                    disabled
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Institution
                                </label>

                                <input
                                    type="text"
                                    value={
                                        initialData?.tenantName ||
                                        "Current Institution"
                                    }
                                    className="form-control readonly-field"
                                    disabled
                                />
                            </div>

                        </div>

                        <div className="profile-info-note">
                            <ShieldCheck size={16} />
                            <span>
                                Your role and institution are managed by the
                                system administrator and cannot be changed here.
                            </span>
                        </div>

                    </div>

                    {/* Footer */}
                    <div className="modal-footer-simple">

                        <button
                            type="button"
                            className="btn btn-light cancel-btn"
                            onClick={onHide}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="btn save-profile-btn"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                    />
                                    Saving...
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </button>

                    </div>

                </form>
            </div>

            <style>{`
                .tenant-profile-modal {
                    background: #ffffff;
                    border-radius: 12px;
                    overflow: hidden;
                }

                .modal-header-simple {
                    display: flex;
                    align-items: flex-start;
                    justify-content: space-between;
                    padding: 22px 24px;
                    border-bottom: 1px solid #e9ecef;
                    background: #ffffff;
                }

                .modal-header-simple h5 {
                    margin: 0;
                    color: #212529;
                    font-size: 19px;
                    font-weight: 700;
                }

                .modal-header-simple p {
                    margin: 4px 0 0;
                    color: #6c757d;
                    font-size: 13px;
                }

                .modal-close-btn {
                    border: 0;
                    background: transparent;
                    color: #6c757d;
                    padding: 4px;
                    border-radius: 6px;
                    cursor: pointer;
                }

                .modal-close-btn:hover {
                    background: #f8f9fa;
                    color: #212529;
                }

                .modal-body-simple {
                    padding: 24px;
                }

                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 16px;
                    color: var(--brand-primary);
                    font-size: 14px;
                    font-weight: 700;
                }

                .form-label {
                    color: #343a40;
                    font-size: 13px;
                    font-weight: 600;
                    margin-bottom: 7px;
                }

                .form-control {
                    min-height: 43px;
                    border: 1px solid #dee2e6;
                    border-radius: 7px;
                    font-size: 14px;
                    padding: 9px 12px;
                }

                .form-control:focus {
                    border-color: var(--brand-primary-border);
                    box-shadow: 0 0 0 0.15rem color-mix(in srgb, var(--brand-primary) 10%, transparent);
                }

                .input-with-icon {
                    position: relative;
                }

                .input-with-icon svg {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--brand-primary);
                    z-index: 2;
                }

                .input-with-icon .form-control {
                    padding-left: 38px;
                }

                .readonly-field {
                    background: #f8f9fa !important;
                    color: #6c757d !important;
                    cursor: not-allowed;
                }

                .profile-info-note {
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                    margin-top: 18px;
                    padding: 11px 12px;
                    border-radius: 7px;
                    background: var(--brand-primary-soft);
                    color: #6c4545;
                    font-size: 12px;
                    line-height: 1.5;
                }

                .profile-info-note svg {
                    flex-shrink: 0;
                    margin-top: 2px;
                    color: var(--brand-primary);
                }

                .modal-footer-simple {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    padding: 16px 24px;
                    border-top: 1px solid #e9ecef;
                    background: #ffffff;
                }

                .cancel-btn {
                    min-width: 90px;
                    border: 1px solid #dee2e6;
                }

                .save-profile-btn {
                    min-width: 125px;
                    background: var(--brand-primary);
                    color: var(--brand-primary-foreground);
                    border: none;
                }

                .save-profile-btn:hover {
                    background: var(--brand-primary-hover);
                    color: var(--brand-primary-foreground);
                }

                .save-profile-btn:disabled {
                    background: var(--brand-primary-soft);
                    color: var(--text-muted);
                }
            `}</style>
        </Modal>
    );
};

export default EditTenantAdminProfileModal;

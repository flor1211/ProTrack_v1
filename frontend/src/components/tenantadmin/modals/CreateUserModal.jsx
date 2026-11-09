import { useEffect, useState } from "react";
import { UserPlus, AlertCircle, CheckCircle2, Copy } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import { createUser, getDepartments } from "../../../services/tenantSerivce";

import {
    CRIMSON,
    INK,
    MUTED,
    BORDER,
    HoverButton,
    ModalShell,
    SectionLabel,
    FormGroup,
    gridStyle,
    inputStyle,
    disabledInputStyle,
    outlineButtonStyle,
    solidButtonStyle,
    fontFamily,
} from "./UserModalParts";

const Required = () => (
    <span style={{ color: CRIMSON, marginLeft: "3px" }}>*</span>
);

const initialForm = {
    first_name: "",
    last_name: "",
    email: "",
    username: "",
    role: "",
    department_id: "",
};

const CreateUserModal = ({ show, onClose, onCreated }) => {
    const { showAlert } = useAlert();
    const [formData, setFormData] = useState(initialForm);

    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(false);
    const [loadingDepartments, setLoadingDepartments] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [invitationLink, setInvitationLink] = useState("");

    useEffect(() => {
        if (!show) return;

        setFormData(initialForm);
        setError("");
        setSuccess(false);
        setInvitationLink("");

        loadDepartments();
    }, [show]);

    const loadDepartments = async () => {
        try {
            setLoadingDepartments(true);
            const response = await getDepartments();
            if (response?.success) {
                setDepartments(response.data || []);
            } else {
                setDepartments([]);
            }
        } catch (err) {
            console.error("Failed to load departments:", err);
            setDepartments([]);
        } finally {
            setLoadingDepartments(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const handleRoleChange = (e) => {
        const role = e.target.value;

        setFormData((prev) => ({
            ...prev,
            role,
            department_id: role === "DEPARTMENT_HEAD" ? prev.department_id : "",
        }));

        setError("");
    };

    const validateForm = () => {
        if (!formData.first_name.trim()) return "First name is required.";
        if (!formData.last_name.trim()) return "Last name is required.";
        if (!formData.email.trim()) return "Email address is required.";
        if (!formData.username.trim()) return "Username is required.";
        if (!formData.role) return "Please select a role.";

        if (formData.role === "DEPARTMENT_HEAD" && !formData.department_id) {
            return "Please select a department for the Department Head.";
        }

        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const payload = {
                first_name: formData.first_name.trim(),
                last_name: formData.last_name.trim(),
                email: formData.email.trim(),
                username: formData.username.trim(),
                role: formData.role,
                department_id: formData.department_id || null,
            };

            const response = await createUser(payload);

            if (!response?.success) {
                setError(response?.message || "Failed to create user.");
                return;
            }

            setSuccess(true);
            setInvitationLink(response.invitation_link || "");

            if (onCreated) {
                onCreated(response);
            }
        } catch (err) {
            console.error("Create user error:", err);

            const responseData = err?.response?.data;

            let message =
                responseData?.message ||
                "Something went wrong while creating the user.";

            if (responseData?.username && Array.isArray(responseData.username)) {
                message = responseData.username[0];
            }

            if (responseData?.email && Array.isArray(responseData.email)) {
                message = responseData.email[0];
            }

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const handleCopyInvitation = async () => {
        if (!invitationLink) return;

        try {
            await navigator.clipboard.writeText(invitationLink);
            showAlert({ type: "success", message: "Invitation link copied." });
        } catch (err) {
            console.error("Failed to copy invitation link:", err);
        }
    };

    if (!show) {
        return null;
    }

    const isDeptHead = formData.role === "DEPARTMENT_HEAD";

    /* ---------- Success state ---------- */

    if (success) {
        return (
            <ModalShell
                title="Create User"
                onClose={onClose}
                footer={
                    <HoverButton
                        style={solidButtonStyle(false)}
                        variant="solid"
                        onClick={onClose}
                    >
                        Done
                    </HoverButton>
                }
            >
                <div style={{ textAlign: "center", padding: "10px 0 6px" }}>
                    <div
                        style={{
                            width: "60px",
                            height: "60px",
                            margin: "0 auto 14px",
                            borderRadius: "50%",
                            backgroundColor: "#dcf0e3",
                            color: "#145c30",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CheckCircle2 size={28} />
                    </div>

                    <p
                        style={{
                            margin: 0,
                            fontSize: "17px",
                            fontWeight: 700,
                            color: INK,
                            fontFamily,
                        }}
                    >
                        Invitation Sent Successfully
                    </p>

                    <p
                        style={{
                            margin: "6px auto 0",
                            maxWidth: "420px",
                            fontSize: "14px",
                            lineHeight: 1.5,
                            color: MUTED,
                            fontFamily,
                        }}
                    >
                        An invitation email has been sent to the user. They must activate their account within 24 hours.
                    </p>
                </div>

                {invitationLink && (
                    <>
                        <SectionLabel>Invitation Link</SectionLabel>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "space-between",
                                gap: "12px",
                                marginBottom: "10px",
                            }}
                        >
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: "13px",
                                    lineHeight: 1.5,
                                    color: MUTED,
                                    fontFamily,
                                }}
                            >
                                This invitation link expires in 24 hours. You can copy it if you need to share it with the user.
                            </p>

                            <HoverButton
                                style={{
                                    ...outlineButtonStyle,
                                    minWidth: "auto",
                                    height: "34px",
                                    fontSize: "13px",
                                    padding: "0 12px",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    flexShrink: 0,
                                }}
                                variant="outline"
                                onClick={handleCopyInvitation}
                            >
                                <Copy size={14} />
                                Copy
                            </HoverButton>
                        </div>

                        <div
                            style={{
                                padding: "10px 12px",
                                borderRadius: "8px",
                                backgroundColor: "#f6f5f2",
                                border: `1px solid ${BORDER}`,
                                color: INK,
                                fontSize: "12.5px",
                                lineHeight: 1.5,
                                wordBreak: "break-all",
                                fontFamily,
                            }}
                        >
                            {invitationLink}
                        </div>
                    </>
                )}
            </ModalShell>
        );
    }

    /* ---------- Form state ---------- */

    return (
        <ModalShell
            title="Create User"
            onClose={onClose}
            closeDisabled={loading}
            footer={
                <>
                    <HoverButton
                        style={outlineButtonStyle}
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        type="submit"
                        form="create-user-form"
                        style={solidButtonStyle(loading)}
                        variant="solid"
                        disabled={loading}
                    >
                        <UserPlus size={15} />
                        {loading ? "Creating..." : "Create User"}
                    </HoverButton>
                </>
            }
        >
            <form id="create-user-form" onSubmit={handleSubmit}>
                {error && (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "4px",
                            padding: "10px 12px",
                            borderRadius: "8px",
                            backgroundColor: "#fdf0f1",
                            border: "1px solid #e3b3b8",
                            color: CRIMSON,
                            fontSize: "13px",
                            lineHeight: 1.5,
                            fontFamily,
                        }}
                    >
                        <AlertCircle size={16} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </div>
                )}

                <SectionLabel>Personal Information</SectionLabel>

                <div style={gridStyle}>
                    <FormGroup
                        label={
                            <>
                                First Name
                                <Required />
                            </>
                        }
                    >
                        <input
                            type="text"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleChange}
                            placeholder="First Name"
                            style={inputStyle}
                            disabled={loading}
                        />
                    </FormGroup>

                    <FormGroup
                        label={
                            <>
                                Last Name
                                <Required />
                            </>
                        }
                    >
                        <input
                            type="text"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleChange}
                            placeholder="Last Name"
                            style={inputStyle}
                            disabled={loading}
                        />
                    </FormGroup>

                    <FormGroup
                        fullWidth
                        label={
                            <>
                                Email Address
                                <Required />
                            </>
                        }
                    >
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Email address"
                            style={inputStyle}
                            disabled={loading}
                        />
                    </FormGroup>
                </div>

                <SectionLabel>Account &amp; Assignment</SectionLabel>

                <div style={gridStyle}>
                    <FormGroup
                        fullWidth
                        label={
                            <>
                                Username
                                <Required />
                            </>
                        }
                    >
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Username"
                            style={inputStyle}
                            disabled={loading}
                        />
                    </FormGroup>

                    <FormGroup
                        label={
                            <>
                                Role
                                <Required />
                            </>
                        }
                    >
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleRoleChange}
                            style={{ ...inputStyle, cursor: "pointer" }}
                            disabled={loading}
                        >
                            <option value="">Select role</option>
                            <option value="PROCUREMENT_HEAD">Procurement Head</option>
                            <option value="PROCUREMENT_STAFF">Procurement Staff</option>
                            <option value="BAC_MEMBER">BAC Member</option>
                            <option value="DEPARTMENT_HEAD">Department Head</option>
                        </select>
                    </FormGroup>

                    <FormGroup
                        label={
                            <>
                                Department
                                {isDeptHead && <Required />}
                            </>
                        }
                    >
                        {isDeptHead ? (
                            <select
                                name="department_id"
                                value={formData.department_id}
                                onChange={handleChange}
                                style={{ ...inputStyle, cursor: "pointer" }}
                                disabled={loading || loadingDepartments}
                            >
                                <option value="">
                                    {loadingDepartments
                                        ? "Loading departments..."
                                        : "Select department"}
                                </option>

                                {departments.map((department) => (
                                    <option key={department.id} value={department.id}>
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type="text"
                                value="Not applicable"
                                disabled
                                style={disabledInputStyle}
                            />
                        )}
                    </FormGroup>
                </div>

                <p
                    style={{
                        margin: "8px 0 0",
                        fontSize: "12px",
                        color: MUTED,
                        fontFamily,
                    }}
                >
                    {isDeptHead
                        ? "Select the department assigned to this Department Head."
                        : "Department assignment is not applicable for this role."}
                </p>
            </form>
        </ModalShell>
    );
};

export default CreateUserModal;

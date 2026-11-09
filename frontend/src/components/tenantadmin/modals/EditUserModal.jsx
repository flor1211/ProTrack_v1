import { useEffect, useState } from "react";
import { Pencil, Save } from "lucide-react";
import { useAlert } from "../../../contexts/useAlert";

import {
    updateUser,
    getTenantDepartments,
} from "../../../services/superadminService";

import {
    CRIMSON,
    HoverButton,
    ModalShell,
    SectionLabel,
    FormGroup,
    UserSummaryCard,
    gridStyle,
    inputStyle,
    disabledInputStyle,
    outlineButtonStyle,
    solidButtonStyle,
    fontFamily,
} from "./UserModalParts";

const EditUserModal = ({ user, onClose, onUpdated }) => {
    const { showAlert } = useAlert();
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        role: "",
        email: "",
        department_id: "",
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [departments, setDepartments] = useState([]);
    const [loadingDepartments, setLoadingDepartments] = useState(false);

    useEffect(() => {
        if (!user) return;

        setForm({
            first_name: user.first_name || "",
            last_name: user.last_name || "",
            role: user.role || "",
            email: user.email || "",
            department_id: user.department_id || "",
        });
    }, [user]);

    useEffect(() => {
        if (!user?.tenant_id) {
            setDepartments([]);
            return;
        }

        const loadDepartments = async () => {
            try {
                setLoadingDepartments(true);
                const response = await getTenantDepartments(user.tenant_id);
                setDepartments(response?.data || []);
            } catch (err) {
                console.error("Failed to load departments:", err);
                setDepartments([]);
            } finally {
                setLoadingDepartments(false);
            }
        };

        loadDepartments();
    }, [user]);

    if (!user) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "role" && value !== "DEPARTMENT_HEAD"
                ? { department_id: "" }
                : {}),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        try {
            const payload = {
                ...form,
                department_id:
                    form.role === "DEPARTMENT_HEAD" ? form.department_id : null,
            };

            const response = await updateUser(user.id, payload);

            if (!response?.success) {
                throw new Error(response?.message || "Failed to update user.");
            }

            onUpdated(response.data);
            showAlert({ type: "success", message: "User updated successfully" });
        } catch (err) {
            console.error("Failed to update user:", err);

            const backendError = err?.response?.data;

            if (backendError && typeof backendError === "object") {
                const firstError = Object.values(backendError)[0];

                if (Array.isArray(firstError)) {
                    setError(firstError[0]);
                } else {
                    setError(firstError || "Failed to update user.");
                }
            } else {
                setError(err?.message || "Failed to update user.");
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <ModalShell
            title="Edit User"
            onClose={onClose}
            closeDisabled={saving}
            footer={
                <>
                    <HoverButton
                        style={outlineButtonStyle}
                        variant="outline"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </HoverButton>

                    <HoverButton
                        type="submit"
                        form="edit-user-form"
                        style={solidButtonStyle(saving)}
                        variant="solid"
                        disabled={saving}
                    >
                        <Save size={15} />
                        {saving ? "Saving..." : "Save Changes"}
                    </HoverButton>
                </>
            }
        >
            <UserSummaryCard user={user} />

            <form id="edit-user-form" onSubmit={handleSubmit}>
                <SectionLabel>Personal Information</SectionLabel>

                <div style={gridStyle}>
                    <FormGroup label="First Name">
                        <input
                            type="text"
                            name="first_name"
                            value={form.first_name}
                            onChange={handleChange}
                            placeholder="First Name"
                            style={inputStyle}
                            required
                        />
                    </FormGroup>

                    <FormGroup label="Last Name">
                        <input
                            type="text"
                            name="last_name"
                            value={form.last_name}
                            onChange={handleChange}
                            placeholder="Last Name"
                            style={inputStyle}
                            required
                        />
                    </FormGroup>

                    <FormGroup label="Email Address" fullWidth>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="Email address"
                            style={inputStyle}
                            required
                        />
                    </FormGroup>
                </div>

                <SectionLabel>Access &amp; Assignment</SectionLabel>

                <div style={gridStyle}>
                    <FormGroup label="Role">
                        <select
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            style={{ ...inputStyle, cursor: "pointer" }}
                            required
                        >
                            <option value="" disabled>
                                Select role
                            </option>
                            <option value="TENANT_ADMIN">Tenant Admin</option>
                            <option value="PROCUREMENT_HEAD">Procurement Head</option>
                            <option value="PROCUREMENT_STAFF">Procurement Staff</option>
                            <option value="BAC_MEMBER">BAC Member</option>
                            <option value="DEPARTMENT_HEAD">Department Head</option>
                            <option value="SUPPLIER">Supplier</option>
                        </select>
                    </FormGroup>

                    <FormGroup label="Department">
                        {form.role === "DEPARTMENT_HEAD" ? (
                            <select
                                name="department_id"
                                value={form.department_id}
                                onChange={handleChange}
                                style={{ ...inputStyle, cursor: "pointer" }}
                                required
                            >
                                <option value="" disabled>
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

                {error && (
                    <div
                        style={{
                            marginTop: "18px",
                            padding: "10px 12px",
                            borderRadius: "8px",
                            backgroundColor: "#fdf0f1",
                            border: "1px solid #e3b3b8",
                            color: CRIMSON,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        {error}
                    </div>
                )}
            </form>
        </ModalShell>
    );
};

export default EditUserModal;

import { useEffect, useState } from "react";
import {
    X,
    Person,
    Briefcase,
    Building,
    Envelope,
} from "react-bootstrap-icons";

import { updateUser, getTenantDepartments } from "../../../services/superadminService";

const EditUserModal = ({
    user,
    onClose,
    onUpdated,
}) => {

    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        role: "",
        email: "",
        department_id: null,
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
            department_id: user.department_id || null,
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

                if (response.success) {
                    setDepartments(response.data);
                }

            } catch (error) {
                console.error("Failed to load departments:", error);
                setDepartments([]);
            } finally {
                setLoadingDepartments(false);
            }
        };

        loadDepartments();

    }, [user]);

    if (!user) return null;


    const handleChange = (e) => {
        const { name, value, } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,

            ...(name === "role" && value !== "DEPARTMENT_HEAD"
                ? {
                    department_id: null,
                }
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
                    form.role === "DEPARTMENT_HEAD"
                        ? form.department_id
                        : null,
            };
            const response = await updateUser(user.id, payload);
            if (!response?.success) {
                throw new Error(response?.message || "Failed to update user.");
            }
            onUpdated(response.data);

            alert("User updated successfully")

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


    const formatRole = (role) => {
        if (!role) return "";

        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char =>
                char.toUpperCase()
            );
    };


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* Header */}

                <div style={styles.header}>

                    <div>

                        <div style={styles.title}>
                            Edit User
                        </div>

                        <div style={styles.subtitle}>
                            Update user account information
                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                        disabled={saving}
                    >
                        <X size={15} />
                    </button>

                </div>


                <form onSubmit={handleSubmit}>

                    {/* User identification */}

                    <div style={styles.userHeader}>

                        <div style={styles.avatar}>

                            {user.first_name
                                ?.charAt(0)
                                ?.toUpperCase() ||
                                user.username
                                    ?.charAt(0)
                                    ?.toUpperCase() ||
                                "U"}

                        </div>

                        <div>

                            <div style={styles.userName}>
                                {user.first_name}{" "}
                                {user.last_name}
                            </div>

                            <div style={styles.userEmail}>
                                {user.email}
                            </div>

                        </div>

                    </div>


                    {/* Form */}

                    <div style={styles.form}>

                        <div style={styles.formRow}>

                            <div style={styles.field}>

                                <label style={styles.label}>
                                    First Name
                                </label>

                                <div style={styles.inputWrapper}>

                                    <Person
                                        size={14}
                                        color="#9CA3AF"
                                    />

                                    <input
                                        type="text"
                                        name="first_name"
                                        value={form.first_name}
                                        onChange={handleChange}
                                        style={styles.input}
                                        required
                                    />

                                </div>

                            </div>

                            <div style={styles.field}>

                                <label style={styles.label}>
                                    Last Name
                                </label>

                                <div style={styles.inputWrapper}>

                                    <Person
                                        size={14}
                                        color="#9CA3AF"
                                    />

                                    <input
                                        type="text"
                                        name="last_name"
                                        value={form.last_name}
                                        onChange={handleChange}
                                        style={styles.input}
                                        required
                                    />

                                </div>

                            </div>

                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>
                                Email
                            </label>

                            <div style={styles.inputWrapper}>

                                <Envelope
                                    size={14}
                                    color="#9CA3AF"
                                />

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    style={styles.input}
                                    required
                                />

                            </div>
                        </div>

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Role
                            </label>

                            <div style={styles.inputWrapper}>

                                <Briefcase
                                    size={14}
                                    color="#9CA3AF"
                                />

                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    style={styles.select}
                                    required
                                >

                                    <option value="">
                                        Select role
                                    </option>

                                    <option value="TENANT_ADMIN">
                                        Tenant Admin
                                    </option>

                                    <option value="PROCUREMENT_HEAD">
                                        Procurement Head
                                    </option>

                                    <option value="PROCUREMENT_STAFF">
                                        Procurement Staff
                                    </option>

                                    <option value="BAC_MEMBER">
                                        BAC Member
                                    </option>

                                    <option value="DEPARTMENT_HEAD">
                                        Department Head
                                    </option>

                                    <option value="SUPPLIER">
                                        Supplier
                                    </option>

                                </select>

                            </div>

                        </div>

                        {form.role === "DEPARTMENT_HEAD" && (
                            <div style={styles.field}>

                                <label style={styles.label}>
                                    Department
                                </label>

                                <div style={styles.inputWrapper}>

                                    <Building
                                        size={14}
                                        color="#9CA3AF"
                                    />

                                    <select
                                        name="department_id"
                                        value={form.department_id}
                                        onChange={handleChange}
                                        style={styles.select}
                                        required
                                    >

                                        <option value="">
                                            {loadingDepartments
                                                ? "Loading departments..."
                                                : "Select department"}
                                        </option>

                                        {departments.map((department) => (
                                            <option
                                                key={department.id}
                                                value={department.id}
                                            >
                                                {department.name}
                                            </option>
                                        ))}

                                    </select>

                                </div>

                            </div>
                        )}

                        {/* Error */}
                        {error && (

                            <div style={styles.error}>
                                {error}
                            </div>

                        )}

                    </div>


                    {/* Footer */}

                    <div style={styles.footer}>

                        <button
                            type="button"
                            onClick={onClose}
                            style={styles.cancelButton}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            style={{
                                ...styles.saveButton,
                                opacity: saving ? 0.6 : 1,
                            }}
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};


const styles = {

    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.35)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },

    modal: {
        width: "100%",
        maxWidth: "520px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "12px",
        boxShadow: "0 20px 50px rgba(15, 23, 42, 0.15)",
        overflow: "hidden",
    },

    header: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "18px 20px",
        borderBottom: "1px solid #E5E7EB",
    },

    title: {
        fontSize: "15px",
        fontWeight: 800,
        color: "#111827",
    },

    subtitle: {
        marginTop: "4px",
        fontSize: "11px",
        color: "#9CA3AF",
    },

    closeButton: {
        width: "28px",
        height: "28px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    userHeader: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "16px 20px",
        background: "#F8FAFC",
        borderBottom: "1px solid #F0F1F3",
    },

    avatar: {
        width: "40px",
        height: "40px",
        borderRadius: "9px",
        background: "#EEF2FF",
        color: "#6366F1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        fontWeight: 800,
    },

    userName: {
        fontSize: "13px",
        fontWeight: 700,
        color: "#111827",
    },

    userEmail: {
        marginTop: "3px",
        fontSize: "10px",
        color: "#9CA3AF",
    },

    form: {
        padding: "20px",
    },

    formRow: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
    },

    field: {
        marginBottom: "15px",
    },

    label: {
        display: "block",
        marginBottom: "6px",
        fontSize: "10px",
        fontWeight: 700,
        color: "#374151",
    },

    inputWrapper: {
        height: "38px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "0 10px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        background: "#FFFFFF",
    },

    input: {
        width: "100%",
        border: "none",
        outline: "none",
        background: "transparent",
        fontSize: "12px",
        color: "#111827",
    },

    select: {
        width: "100%",
        border: "none",
        outline: "none",
        background: "transparent",
        fontSize: "12px",
        color: "#111827",
        cursor: "pointer",
    },

    error: {
        padding: "9px 11px",
        borderRadius: "6px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#DC2626",
        fontSize: "10px",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "8px",
        padding: "15px 20px",
        borderTop: "1px solid #E5E7EB",
        background: "#FAFAFA",
    },

    cancelButton: {
        height: "34px",
        padding: "0 15px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "10px",
        fontWeight: 600,
        cursor: "pointer",
    },

    saveButton: {
        height: "34px",
        padding: "0 17px",
        border: "none",
        borderRadius: "6px",
        background: "#6366F1",
        color: "#FFFFFF",
        fontSize: "10px",
        fontWeight: 700,
        cursor: "pointer",
    },

};


export default EditUserModal;
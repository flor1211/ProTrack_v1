import { useEffect, useState } from "react";
import {
    X,
    Person,
    Briefcase,
    Building,
    Envelope,
} from "react-bootstrap-icons";
import { useAlert } from "../../../contexts/useAlert";

import {
    updateUser,
    getTenantDepartments,
} from "../../../services/superadminService";


const EditUserModal = ({
    user,
    onClose,
    onUpdated,
}) => {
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

                const response = await getTenantDepartments(
                    user.tenant_id
                );

                console.log(
                    "Department response:",
                    response
                );

                setDepartments(
                    response?.data || []
                );

            } catch (error) {

                console.error(
                    "Failed to load departments:",
                    error
                );

                setDepartments([]);

            } finally {

                setLoadingDepartments(false);

            }

        };

        loadDepartments();

    }, [user]);


    if (!user) return null;


    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,

            ...(name === "role" &&
                value !== "DEPARTMENT_HEAD"
                ? {
                    department_id: "",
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

            const response = await updateUser(
                user.id,
                payload
            );

            if (!response?.success) {

                throw new Error(
                    response?.message ||
                    "Failed to update user."
                );

            }

            onUpdated(response.data);

            showAlert({ type: "success", message: "User updated successfully" });

        } catch (err) {

            console.error(
                "Failed to update user:",
                err
            );

            const backendError =
                err?.response?.data;

            if (
                backendError &&
                typeof backendError === "object"
            ) {

                const firstError =
                    Object.values(
                        backendError
                    )[0];

                if (Array.isArray(firstError)) {

                    setError(
                        firstError[0]
                    );

                } else {

                    setError(
                        firstError ||
                        "Failed to update user."
                    );

                }

            } else {

                setError(
                    err?.message ||
                    "Failed to update user."
                );

            }

        } finally {

            setSaving(false);

        }

    };


    return (

        <div style={styles.overlay}>

            <div style={styles.modal}>


                <div style={styles.header}>

                    <div style={styles.headerLeft}>

                        <div style={styles.headerIcon}>
                            <Person size={20} />
                        </div>

                        <div>

                            <div style={styles.title}>
                                Edit User
                            </div>

                            <div style={styles.subtitle}>
                                Update user account information
                            </div>

                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                        disabled={saving}
                    >
                        <X size={18} />
                    </button>

                </div>


                <form onSubmit={handleSubmit}>

                    <div style={styles.form}>

                        <div style={styles.sectionTitle}>
                            Personal Information
                        </div>

                        <div style={styles.formRow}>

                            {/* First Name */}

                            <div style={styles.field}>

                                <label style={styles.label}>
                                    First Name
                                </label>

                                <div style={styles.inputWrapper}>

                                    <Person
                                        size={17}
                                        color="#9CA3AF"
                                    />

                                    <input
                                        type="text"
                                        name="first_name"
                                        value={
                                            form.first_name
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        style={styles.input}
                                        placeholder="Enter first name"
                                        required
                                    />

                                </div>

                            </div>


                            {/* Last Name */}

                            <div style={styles.field}>

                                <label style={styles.label}>
                                    Last Name
                                </label>

                                <div style={styles.inputWrapper}>

                                    <Person
                                        size={17}
                                        color="#9CA3AF"
                                    />

                                    <input
                                        type="text"
                                        name="last_name"
                                        value={
                                            form.last_name
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        style={styles.input}
                                        placeholder="Enter last name"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        {/* Email */}

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Email Address
                            </label>

                            <div style={styles.inputWrapper}>

                                <Envelope
                                    size={17}
                                    color="#9CA3AF"
                                />

                                <input
                                    type="email"
                                    name="email"
                                    value={
                                        form.email
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    style={styles.input}
                                    placeholder="Enter email address"
                                    required
                                />

                            </div>

                        </div>

                        <div
                            style={{
                                ...styles.sectionTitle,
                                marginTop: "8px",
                            }}
                        >
                            Access & Assignment
                        </div>


                        <div style={styles.formRow}>

                            {/* Role */}

                            <div style={styles.field}>

                                <label style={styles.label}>
                                    Role
                                </label>

                                <div style={styles.inputWrapper}>

                                    <Briefcase
                                        size={17}
                                        color="#9CA3AF"
                                    />

                                    <select
                                        name="role"
                                        value={
                                            form.role
                                        }
                                        onChange={
                                            handleChange
                                        }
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


                            {/* Department */}

                            {form.role === "DEPARTMENT_HEAD" ? (

                                <div style={styles.field}>

                                    <label style={styles.label}>
                                        Department
                                    </label>

                                    <div style={styles.inputWrapper}>

                                        <Building
                                            size={17}
                                            color="#9CA3AF"
                                        />

                                        <select
                                            name="department_id"
                                            value={
                                                form.department_id
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            style={styles.select}
                                            required
                                        >

                                            <option value="">

                                                {loadingDepartments
                                                    ? "Loading departments..."
                                                    : "Select department"}

                                            </option>

                                            {departments.map(
                                                (department) => (

                                                    <option
                                                        key={
                                                            department.id
                                                        }
                                                        value={
                                                            department.id
                                                        }
                                                    >
                                                        {
                                                            department.name
                                                        }
                                                    </option>

                                                )
                                            )}

                                        </select>

                                    </div>

                                </div>

                            ) : (

                                <div style={styles.field}>

                                    <label style={styles.label}>
                                        Department
                                    </label>

                                    <div
                                        style={{
                                            ...styles.inputWrapper,
                                            background:
                                                "#F9FAFB",
                                        }}
                                    >

                                        <Building
                                            size={17}
                                            color="#D1D5DB"
                                        />

                                        <span
                                            style={{
                                                fontSize:
                                                    "14px",
                                                color:
                                                    "#9CA3AF",
                                            }}
                                        >
                                            Not applicable
                                        </span>

                                    </div>

                                </div>

                            )}

                        </div>


                        {/* Error */}

                        {error && (

                            <div style={styles.error}>
                                {error}
                            </div>

                        )}

                    </div>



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
                                opacity: saving
                                    ? 0.6
                                    : 1,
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
        background: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
    },


    modal: {
        width: "100%",
        maxWidth: "600px",
        maxHeight: "90vh",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "14px",
        boxShadow:
            "0 24px 70px rgba(15, 23, 42, 0.20)",
        overflow: "hidden",
    },

    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 24px",
        background: "#FFFFFF",
        borderBottom: "1px solid #E5E7EB",
    },


    headerLeft: {
        display: "flex",
        alignItems: "center",
        gap: "13px",
    },


    headerIcon: {
        width: "42px",
        height: "42px",
        borderRadius: "9px",
        background: "#FEF2F2",
        color: "#8B0000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },


    title: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#111827",
    },


    subtitle: {
        marginTop: "3px",
        fontSize: "13px",
        color: "#6B7280",
    },


    closeButton: {
        width: "34px",
        height: "34px",
        border: "1px solid #E5E7EB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    userSummary: {
        display: "flex",
        alignItems: "center",
        gap: "13px",
        padding: "16px 24px",
        background: "#FAFAFA",
        borderBottom: "1px solid #F0F1F3",
    },


    avatar: {
        width: "44px",
        height: "44px",
        borderRadius: "9px",
        background: "#FEE2E2",
        color: "#8B0000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        fontWeight: 700,
        flexShrink: 0,
    },


    userName: {
        fontSize: "15px",
        fontWeight: 700,
        color: "#111827",
    },


    userMeta: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginTop: "3px",
        fontSize: "12px",
        color: "#6B7280",
    },


    dot: {
        color: "#D1D5DB",
    },

    form: {
        padding: "22px 24px",
        maxHeight: "calc(90vh - 170px)",
        overflowY: "auto",
    },


    sectionTitle: {
        marginBottom: "14px",
        fontSize: "13px",
        fontWeight: 700,
        color: "#374151",
    },


    formRow: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
    },


    field: {
        marginBottom: "16px",
    },


    label: {
        display: "block",
        marginBottom: "7px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#374151",
    },


    inputWrapper: {
        height: "44px",
        display: "flex",
        alignItems: "center",
        gap: "9px",
        padding: "0 12px",
        border: "1px solid #D1D5DB",
        borderRadius: "8px",
        background: "#FFFFFF",
        transition: "border-color 0.2s ease",
    },


    input: {
        width: "100%",
        border: "none",
        outline: "none",
        background: "transparent",
        fontSize: "14px",
        color: "#111827",
    },


    select: {
        width: "100%",
        border: "none",
        outline: "none",
        background: "transparent",
        fontSize: "14px",
        color: "#111827",
        cursor: "pointer",
    },

    error: {
        marginTop: "14px",
        padding: "11px 13px",
        borderRadius: "7px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#DC2626",
        fontSize: "13px",
    },


    footer: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: "9px",
        padding: "15px 24px",
        borderTop: "1px solid #E5E7EB",
        background: "#FAFAFA",
    },


    cancelButton: {
        height: "40px",
        padding: "0 17px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
    },


    saveButton: {
        height: "40px",
        padding: "0 19px",
        border: "none",
        borderRadius: "7px",
        background: "#8B0000",
        color: "#FFFFFF",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
    },

};


export default EditUserModal;

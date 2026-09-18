import React, { useEffect, useState } from "react";
import {
    X,
    PersonPlus,
    Person,
    Envelope,
    Building,
    ShieldLock,
    CheckCircle,
    ExclamationCircle,
    Copy,
} from "react-bootstrap-icons";

import { createUser, getDepartments } from "../../../services/tenantSerivce";

const CreateUserModal = ({
    show,
    onClose,
    onCreated,
}) => {

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        username: "",
        role: "",
        department_id: "",
    });

    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(false);
    const [loadingDepartments, setLoadingDepartments] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [invitationLink, setInvitationLink] = useState("");

    useEffect(() => {

        if (!show) return;

        setFormData({
            first_name: "",
            last_name: "",
            email: "",
            username: "",
            role: "",
            department_id: "",
        });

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
        const {
            name,
            value,
        } = e.target;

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
            department_id:
                role === "DEPARTMENT_HEAD"
                    ? prev.department_id
                    : "",
        }));

        setError("");
    };


    const validateForm = () => {

        if (!formData.first_name.trim()) {
            return "First name is required.";
        }

        if (!formData.last_name.trim()) {
            return "Last name is required.";
        }

        if (!formData.email.trim()) {
            return "Email address is required.";
        }

        if (!formData.username.trim()) {
            return "Username is required.";
        }

        if (!formData.role) {
            return "Please select a role.";
        }

        if (
            formData.role === "DEPARTMENT_HEAD" &&
            !formData.department_id
        ) {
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

                setError(
                    response?.message ||
                    "Failed to create user."
                );

                return;
            }

            setSuccess(true);
            setInvitationLink(response.invitation_link || "");
            if (onCreated) {
                onCreated(response);
            }

        } catch (err) {

            console.error(
                "Create user error:",
                err
            );

            const responseData =
                err?.response?.data;

            let message =
                responseData?.message ||
                "Something went wrong while creating the user.";

            if (
                responseData?.username &&
                Array.isArray(responseData.username)
            ) {
                message =
                    responseData.username[0];
            }

            if (
                responseData?.email &&
                Array.isArray(responseData.email)
            ) {
                message =
                    responseData.email[0];
            }

            setError(message);
        } finally {
            setLoading(false);
        }
    };


    const handleCopyInvitation = async () => {

        if (!invitationLink) return;

        try {

            await navigator.clipboard.writeText(
                invitationLink
            );

            alert("Invitation link copied.");

        } catch (err) {

            console.error(
                "Failed to copy invitation link:",
                err
            );

        }
    };


    const formatRole = (role) => {

        const roles = {
            PROCUREMENT_HEAD: "Procurement Head",
            PROCUREMENT_STAFF: "Procurement Staff",
            DEPARTMENT_HEAD: "Department Head",
            BAC_MEMBER: "BAC Member",
        };

        return roles[role] || role;
    };


    if (!show) {
        return null;
    }


    return (
        <div style={styles.overlay}>

            <div style={styles.modal}>

                {/* HEADER */}
                <div style={styles.header}>

                    <div style={styles.headerLeft}>

                        <div style={styles.headerIcon}>
                            <PersonPlus size={20} />
                        </div>

                        <div>
                            <h2 style={styles.title}>
                                Create User
                            </h2>

                            <p style={styles.subtitle}>
                                Add a new institutional user account
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        style={styles.closeButton}
                        disabled={loading}
                    >
                        <X size={21} />
                    </button>

                </div>


                {/* CONTENT */}

                {!success ? (

                    <form
                        onSubmit={handleSubmit}
                    >

                        <div style={styles.content}>

                            {/* ERROR */}

                            {error && (
                                <div style={styles.errorBox}>

                                    <ExclamationCircle
                                        size={18}
                                    />

                                    <span>
                                        {error}
                                    </span>

                                </div>
                            )}


                            {/* PERSONAL INFORMATION */}

                            <div style={styles.section}>

                                <div style={styles.sectionHeader}>

                                    <div>
                                        <h3 style={styles.sectionTitle}>
                                            Personal Information
                                        </h3>

                                        <p style={styles.sectionDescription}>
                                            Enter the user's basic information.
                                        </p>
                                    </div>

                                </div>


                                <div style={styles.row}>

                                    <div style={styles.field}>

                                        <label style={styles.label}>
                                            First Name
                                            <span style={styles.required}>
                                                *
                                            </span>
                                        </label>

                                        <input
                                            type="text"
                                            name="first_name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            placeholder="Enter first name"
                                            style={styles.input}
                                            disabled={loading}
                                        />

                                    </div>


                                    <div style={styles.field}>

                                        <label style={styles.label}>
                                            Last Name
                                            <span style={styles.required}>
                                                *
                                            </span>
                                        </label>

                                        <input
                                            type="text"
                                            name="last_name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            placeholder="Enter last name"
                                            style={styles.input}
                                            disabled={loading}
                                        />

                                    </div>

                                </div>


                                <div style={styles.field}>

                                    <label style={styles.label}>
                                        Email Address
                                        <span style={styles.required}>
                                            *
                                        </span>
                                    </label>

                                    <div style={styles.inputWithIcon}>

                                        <Envelope
                                            size={17}
                                            color="#9CA3AF"
                                        />

                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="Enter email address"
                                            style={styles.iconInput}
                                            disabled={loading}
                                        />

                                    </div>

                                </div>

                            </div>


                            {/* ACCOUNT & ASSIGNMENT */}

                            <div style={styles.section}>

                                <div style={styles.sectionHeader}>

                                    <div>
                                        <h3 style={styles.sectionTitle}>
                                            Account & Assignment
                                        </h3>

                                        <p style={styles.sectionDescription}>
                                            Configure the user's access and assignment.
                                        </p>
                                    </div>

                                </div>


                                <div style={styles.field}>

                                    <label style={styles.label}>
                                        Username
                                        <span style={styles.required}>
                                            *
                                        </span>
                                    </label>

                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Enter username"
                                        style={styles.input}
                                        disabled={loading}
                                    />

                                </div>


                                <div style={styles.field}>

                                    <label style={styles.label}>
                                        Role
                                        <span style={styles.required}>
                                            *
                                        </span>
                                    </label>

                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleRoleChange}
                                        style={styles.input}
                                        disabled={loading}
                                    >

                                        <option value="">
                                            Select role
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

                                    </select>

                                </div>

                                <div style={styles.field}>

                                    <label style={styles.label}>
                                        Department
                                        {formData.role === "DEPARTMENT_HEAD" && (
                                            <span style={styles.required}>*</span>
                                        )}
                                    </label>

                                    <div
                                        style={{
                                            ...styles.inputWithIcon,
                                            background:
                                                formData.role === "DEPARTMENT_HEAD"
                                                    ? "#FFFFFF"
                                                    : "#F3F4F6",
                                        }}
                                    >

                                        <Building
                                            size={17}
                                            color={
                                                formData.role === "DEPARTMENT_HEAD"
                                                    ? "#9CA3AF"
                                                    : "#D1D5DB"
                                            }
                                        />

                                        <select
                                            name="department_id"
                                            value={formData.department_id}
                                            onChange={handleChange}
                                            disabled={
                                                loading ||
                                                loadingDepartments ||
                                                formData.role !== "DEPARTMENT_HEAD"
                                            }
                                            style={{
                                                ...styles.iconSelect,
                                                color:
                                                    formData.role === "DEPARTMENT_HEAD"
                                                        ? "#111827"
                                                        : "#9CA3AF",
                                                cursor:
                                                    formData.role === "DEPARTMENT_HEAD"
                                                        ? "pointer"
                                                        : "not-allowed",
                                            }}
                                        >

                                            <option value="">
                                                {formData.role !== "DEPARTMENT_HEAD"
                                                    ? "Not applicable"
                                                    : loadingDepartments
                                                        ? "Loading departments..."
                                                        : "Select department"}
                                            </option>

                                            {formData.role === "DEPARTMENT_HEAD" &&
                                                departments.map((department) => (
                                                    <option
                                                        key={department.id}
                                                        value={department.id}
                                                    >
                                                        {department.name}
                                                    </option>
                                                ))
                                            }

                                        </select>

                                    </div>

                                    <p style={styles.helperText}>
                                        {formData.role === "DEPARTMENT_HEAD"
                                            ? "Select the department assigned to this Department Head."
                                            : "Department assignment is not applicable for this role."
                                        }
                                    </p>

                                </div>

                            </div>


                        </div>


                        {/* FOOTER */}

                        <div style={styles.footer}>

                            <button
                                type="button"
                                onClick={onClose}
                                style={styles.cancelButton}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                style={styles.createButton}
                                disabled={loading}
                            >

                                {loading ? (
                                    <>
                                        <span style={styles.spinner} />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <PersonPlus size={16} />
                                        Create User
                                    </>
                                )}

                            </button>

                        </div>

                    </form>

                ) : (

                    /* SUCCESS */

                    <div>

                        <div style={styles.successContent}>

                            <div style={styles.successIcon}>
                                <CheckCircle size={30} />
                            </div>

                            <h3 style={styles.successTitle}>
                                User Created Successfully
                            </h3>

                            <p style={styles.successDescription}>
                                The user account has been created and is
                                ready for activation.
                            </p>


                            {invitationLink && (
                                <div style={styles.invitationCard}>

                                    <div style={styles.invitationHeader}>

                                        <div>

                                            <div style={styles.invitationTitle}>
                                                Invitation Link
                                            </div>

                                            <div style={styles.invitationDescription}>
                                                Send this link to the user
                                                so they can activate their account.
                                            </div>

                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleCopyInvitation}
                                            style={styles.copyButton}
                                        >
                                            <Copy size={15} />
                                            Copy
                                        </button>

                                    </div>


                                    <div style={styles.linkBox}>
                                        {invitationLink}
                                    </div>

                                </div>
                            )}

                        </div>


                        <div style={styles.footer}>

                            <button
                                type="button"
                                onClick={onClose}
                                style={styles.createButton}
                            >
                                Done
                            </button>

                        </div>

                    </div>

                )}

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
        maxWidth: "650px",
        maxHeight: "92vh",
        overflowY: "auto",
        background: "#FFFFFF",
        borderRadius: "12px",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.18)",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
    },

    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "22px 24px",
        borderBottom: "1px solid #E5E7EB",
        position: "sticky",
        top: 0,
        background: "#FFFFFF",
        zIndex: 2,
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
        margin: 0,
        fontSize: "21px",
        fontWeight: 700,
        color: "#111827",
    },

    subtitle: {
        margin: "4px 0 0",
        fontSize: "14px",
        color: "#6B7280",
    },

    closeButton: {
        width: "36px",
        height: "36px",
        border: "none",
        background: "transparent",
        borderRadius: "7px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#6B7280",
        cursor: "pointer",
    },

    content: {
        padding: "24px",
    },

    errorBox: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        padding: "12px 14px",
        marginBottom: "20px",
        borderRadius: "7px",
        background: "#FEF2F2",
        border: "1px solid #FECACA",
        color: "#B91C1C",
        fontSize: "14px",
        lineHeight: 1.5,
    },

    section: {
        marginBottom: "25px",
    },

    sectionHeader: {
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        marginBottom: "18px",
    },

    sectionIcon: {
        width: "34px",
        height: "34px",
        borderRadius: "7px",
        background: "#FEF2F2",
        color: "#8B0000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },

    sectionTitle: {
        margin: 0,
        fontSize: "16px",
        fontWeight: 700,
        color: "#111827",
    },

    sectionDescription: {
        margin: "3px 0 0",
        fontSize: "13px",
        color: "#6B7280",
    },

    row: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
        marginBottom: "17px",
    },

    field: {
        marginBottom: "17px",
    },

    label: {
        display: "block",
        marginBottom: "7px",
        fontSize: "14px",
        fontWeight: 600,
        color: "#374151",
    },

    required: {
        color: "#DC2626",
        marginLeft: "3px",
    },

    input: {
        width: "100%",
        height: "44px",
        padding: "0 12px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        outline: "none",
        fontSize: "14px",
        color: "#111827",
        background: "#FFFFFF",
        boxSizing: "border-box",
    },

    inputWithIcon: {
        height: "44px",
        display: "flex",
        alignItems: "center",
        gap: "9px",
        padding: "0 12px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        background: "#FFFFFF",
        boxSizing: "border-box",
    },

    iconInput: {
        flex: 1,
        height: "100%",
        border: "none",
        outline: "none",
        fontSize: "14px",
        color: "#111827",
        background: "transparent",
    },

    iconSelect: {
        flex: 1,
        height: "100%",
        border: "none",
        outline: "none",
        fontSize: "14px",
        color: "#111827",
        background: "transparent",
        cursor: "pointer",
    },

    helperText: {
        margin: "6px 0 0",
        fontSize: "12px",
        color: "#9CA3AF",
    },

    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "9px",
        padding: "17px 24px",
        borderTop: "1px solid #E5E7EB",
        background: "#FFFFFF",
        position: "sticky",
        bottom: 0,
    },

    cancelButton: {
        height: "40px",
        padding: "0 16px",
        border: "1px solid #D1D5DB",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#374151",
        fontSize: "14px",
        fontWeight: 600,
        cursor: "pointer",
    },

    createButton: {
        height: "40px",
        padding: "0 17px",
        border: "none",
        borderRadius: "7px",
        background: "#8B0000",
        color: "#FFFFFF",
        fontSize: "14px",
        fontWeight: 600,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "7px",
        cursor: "pointer",
    },

    spinner: {
        width: "14px",
        height: "14px",
        border: "2px solid rgba(255,255,255,0.45)",
        borderTopColor: "#FFFFFF",
        borderRadius: "50%",
        display: "inline-block",
        animation: "spin 0.8s linear infinite",
    },

    successContent: {
        padding: "38px 30px",
        textAlign: "center",
    },

    successIcon: {
        width: "64px",
        height: "64px",
        borderRadius: "50%",
        background: "#ECFDF5",
        color: "#059669",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 16px",
    },

    successTitle: {
        margin: 0,
        fontSize: "21px",
        fontWeight: 700,
        color: "#111827",
    },

    successDescription: {
        margin: "7px auto 22px",
        maxWidth: "460px",
        fontSize: "14px",
        lineHeight: 1.5,
        color: "#6B7280",
    },

    invitationCard: {
        textAlign: "left",
        padding: "16px",
        borderRadius: "9px",
        background: "#F9FAFB",
        border: "1px solid #E5E7EB",
    },

    invitationHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "12px",
        marginBottom: "12px",
    },

    invitationTitle: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#111827",
    },

    invitationDescription: {
        marginTop: "3px",
        fontSize: "12px",
        color: "#6B7280",
        lineHeight: 1.4,
    },

    copyButton: {
        height: "34px",
        padding: "0 11px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#374151",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        flexShrink: 0,
    },

    linkBox: {
        padding: "10px 12px",
        borderRadius: "6px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        color: "#4B5563",
        fontSize: "12px",
        lineHeight: 1.5,
        wordBreak: "break-all",
    },
};


export default CreateUserModal;
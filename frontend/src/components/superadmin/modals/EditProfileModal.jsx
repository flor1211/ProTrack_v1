import React, { useEffect, useState } from "react";

import {
    X,
    Person,
    Envelope,
    ShieldCheck,
    Lock,
    Check,
} from "react-bootstrap-icons";

import { updateProfile, } from "../../../services/authService";

const EditProfileModal = ({
    show,
    profile,
    onClose,
    onUpdated,
}) => {

    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    useEffect(() => {

        if (show && profile) {

            setForm({
                first_name: profile.first_name || "",
                last_name: profile.last_name || "",
                email: profile.email || "",
            });

            setError("");
            setSuccess("");
        }

    }, [show, profile]);


    if (!show) {
        return null;
    }


    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !form.first_name.trim() ||
            !form.last_name.trim() ||
            !form.email.trim()
        ) {

            setError(
                "Please complete all required fields."
            );

            return;
        }


        try {

            setSaving(true);

            const response =
                await updateProfile({
                    first_name:
                        form.first_name.trim(),

                    last_name:
                        form.last_name.trim(),

                    email:
                        form.email.trim(),
                });


            if (response.success) {

                setSuccess(
                    response.message ||
                    "Profile updated successfully."
                );

                if (onUpdated) {

                    onUpdated(
                        response.user
                    );
                }

                setTimeout(() => {

                    onClose();

                }, 700);

            } else {

                setError(
                    response.message ||
                    "Failed to update profile."
                );
            }

        } catch (err) {

            console.error(
                "Failed to update profile:",
                err
            );

            const backendError =
                err?.response?.data;

            if (
                backendError?.message
            ) {

                setError(
                    backendError.message
                );

            } else if (
                backendError &&
                typeof backendError === "object"
            ) {

                const firstError =
                    Object.values(
                        backendError
                    )[0];

                if (
                    Array.isArray(
                        firstError
                    )
                ) {

                    setError(
                        firstError[0]
                    );

                } else {

                    setError(
                        firstError ||
                        "Failed to update profile."
                    );
                }

            } else {

                setError(
                    err?.message ||
                    "Failed to update profile."
                );
            }

        } finally {

            setSaving(false);

        }
    };


    return (

        <div
            style={styles.overlay}
            onMouseDown={(e) => {

                if (
                    e.target === e.currentTarget &&
                    !saving
                ) {
                    onClose();
                }

            }}
        >

            <div style={styles.modal}>

                {/* =========================
                    HEADER
                ========================== */}

                <div style={styles.header}>

                    <div>

                        <div
                            style={
                                styles.title
                            }
                        >
                            Edit Profile
                        </div>

                        <div
                            style={
                                styles.subtitle
                            }
                        >
                            Update your personal
                            account information
                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        style={
                            styles.closeButton
                        }
                    >
                        <X size={17} />
                    </button>

                </div>


                <form
                    onSubmit={handleSubmit}
                >

                    <div style={styles.body}>

                        {error && (

                            <div
                                style={
                                    styles.error
                                }
                            >
                                {error}
                            </div>

                        )}


                        {success && (

                            <div
                                style={
                                    styles.success
                                }
                            >
                                <Check size={13} />

                                {success}
                            </div>

                        )}


                        {/* First + Last Name */}

                        <div
                            style={
                                styles.twoColumns
                            }
                        >

                            <Field
                                label="First Name"
                                icon={
                                    <Person
                                        size={13}
                                    />
                                }
                                name="first_name"
                                value={
                                    form.first_name
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />


                            <Field
                                label="Last Name"
                                icon={
                                    <Person
                                        size={13}
                                    />
                                }
                                name="last_name"
                                value={
                                    form.last_name
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />

                        </div>


                        {/* Email */}

                        <div
                            style={
                                styles.fieldWrapper
                            }
                        >

                            <Field
                                label="Email Address"
                                icon={
                                    <Envelope
                                        size={13}
                                    />
                                }
                                name="email"
                                type="email"
                                value={
                                    form.email
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />

                        </div>


                        {/* Username */}

                        <div
                            style={
                                styles.fieldWrapper
                            }
                        >

                            <label
                                style={
                                    styles.label
                                }
                            >

                                <Person
                                    size={13}
                                />

                                Username

                            </label>

                            <div
                                style={
                                    styles.readonlyField
                                }
                            >

                                <span>
                                    {profile?.username ||
                                        "—"}
                                </span>

                                <Lock
                                    size={12}
                                />

                            </div>

                        </div>


                        <div
                            style={
                                styles.readonlyNotice
                            }
                        >
                            Username cannot
                            be changed from your profile.
                        </div>

                    </div>

                    <div
                        style={
                            styles.footer
                        }
                    >

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            style={
                                styles.cancelButton
                            }
                        >
                            Cancel
                        </button>


                        <button
                            type="submit"
                            disabled={saving}
                            style={
                                styles.saveButton
                            }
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


const Field = ({
    label,
    icon,
    name,
    type = "text",
    value,
    onChange,
    required = false,
}) => {

    return (

        <div>

            <label
                htmlFor={name}
                style={styles.label}
            >
                {icon}
                {label}
            </label>

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                style={styles.input}
            />

        </div>
    );
};

const styles = {

    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1050,
        padding: "20px",
    },

    modal: {
        width: "100%",
        maxWidth: "580px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "10px",
        boxShadow:
            "0 18px 45px rgba(15, 23, 42, 0.16)",
        overflow: "hidden",
    },

    header: {
        minHeight: "70px",
        padding: "16px 20px",
        borderBottom: "1px solid #E5E7EB",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
    },

    title: {
        fontSize: "16px",
        fontWeight: 800,
        color: "#1F2937",
    },

    subtitle: {
        marginTop: "5px",
        fontSize: "11px",
        color: "#6B7280",
    },

    closeButton: {
        width: "34px",
        height: "34px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#6B7280",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },

    body: {
        padding: "22px 20px",
    },

    twoColumns: {
        display: "grid",
        gridTemplateColumns:
            "repeat(2, minmax(0, 1fr))",
        gap: "16px",
    },

    fieldWrapper: {
        marginTop: "17px",
    },

    label: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        marginBottom: "7px",
        fontSize: "11px",
        fontWeight: 600,
        color: "#4B5563",
    },

    input: {
        width: "100%",
        height: "40px",
        padding: "0 12px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#1F2937",
        fontSize: "12px",
        outline: "none",
        boxSizing: "border-box",
    },

    readonlyField: {
        width: "100%",
        height: "40px",
        padding: "0 12px",
        border: "1px solid #E5E7EB",
        borderRadius: "6px",
        background: "#F9FAFB",
        color: "#6B7280",
        fontSize: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxSizing: "border-box",
    },

    readonlyNotice: {
        marginTop: "15px",
        padding: "11px 12px",
        borderRadius: "6px",
        background: "#F9FAFB",
        color: "#6B7280",
        fontSize: "10px",
    },

    error: {
        marginBottom: "15px",
        padding: "11px 12px",
        border: "1px solid #FECACA",
        borderRadius: "6px",
        background: "#FEF2F2",
        color: "#B91C1C",
        fontSize: "11px",
    },

    success: {
        marginBottom: "15px",
        padding: "11px 12px",
        border: "1px solid #BBF7D0",
        borderRadius: "6px",
        background: "#F0FDF4",
        color: "#15803D",
        fontSize: "11px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
    },

    footer: {
        minHeight: "68px",
        padding: "14px 20px",
        borderTop: "1px solid #E5E7EB",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "9px",
    },

    cancelButton: {
        height: "38px",
        padding: "0 16px",
        border: "1px solid #D1D5DB",
        borderRadius: "6px",
        background: "#FFFFFF",
        color: "#4B5563",
        fontSize: "11px",
        fontWeight: 600,
        cursor: "pointer",
    },

    saveButton: {
        height: "38px",
        padding: "0 18px",
        border: "none",
        borderRadius: "6px",
        background: "#374151",
        color: "#FFFFFF",
        fontSize: "11px",
        fontWeight: 700,
        cursor: "pointer",
    },
};

export default EditProfileModal;
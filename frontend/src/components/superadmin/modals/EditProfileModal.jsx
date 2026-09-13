import { useEffect, useState } from "react";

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
        background: "rgba(42, 37, 35, 0.45)",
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
        border: "1px solid #E8E1DF",
        borderRadius: "10px",
        boxShadow: "0 18px 45px rgba(122, 22, 32, 0.16)",
        overflow: "hidden",
    },

    header: {
        minHeight: "72px",
        padding: "16px 20px",
        borderBottom: "1px solid #E8E1DF",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#FFFFFF",
    },

    title: {
        fontSize: "16px",
        fontWeight: 800,
        color: "#7A1620",
    },

    subtitle: {
        marginTop: "5px",
        fontSize: "11px",
        color: "#8A8482",
    },

    closeButton: {
        width: "34px",
        height: "34px",
        border: "1px solid #E8E1DF",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#8A8482",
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
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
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
        fontWeight: 700,
        color: "#8A8482",
        textTransform: "uppercase",
        letterSpacing: "0.35px",
    },

    input: {
        width: "100%",
        height: "40px",
        padding: "0 12px",
        border: "1px solid #E8E1DF",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#2A2523",
        fontSize: "12px",
        outline: "none",
        boxSizing: "border-box",
    },

    readonlyField: {
        width: "100%",
        height: "40px",
        padding: "0 12px",
        border: "1px solid #E8E1DF",
        borderRadius: "7px",
        background: "#F7F6F4",
        color: "#8A8482",
        fontSize: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxSizing: "border-box",
    },

    readonlyNotice: {
        marginTop: "15px",
        padding: "11px 12px",
        border: "1px solid #E8E1DF",
        borderRadius: "7px",
        background: "#FDF8F8",
        color: "#8A8482",
        fontSize: "10px",
    },

    error: {
        marginBottom: "15px",
        padding: "11px 12px",
        border: "1px solid #F1C4C8",
        borderRadius: "7px",
        background: "#FFF5F5",
        color: "#A61B2B",
        fontSize: "11px",
    },

    success: {
        marginBottom: "15px",
        padding: "11px 12px",
        border: "1px solid #BFE3C7",
        borderRadius: "7px",
        background: "#F2FAF4",
        color: "#2E7D42",
        fontSize: "11px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
    },

    footer: {
        minHeight: "68px",
        padding: "14px 20px",
        borderTop: "1px solid #E8E1DF",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "9px",
        background: "#FFFFFF",
    },

    cancelButton: {
        height: "38px",
        padding: "0 16px",
        border: "1px solid #E8E1DF",
        borderRadius: "7px",
        background: "#FFFFFF",
        color: "#5A5250",
        fontSize: "11px",
        fontWeight: 600,
        cursor: "pointer",
    },

    saveButton: {
        height: "38px",
        padding: "0 18px",
        border: "1px solid #7A1620",
        borderRadius: "7px",
        background: "#7A1620",
        color: "#FFFFFF",
        fontSize: "11px",
        fontWeight: 700,
        cursor: "pointer",
    },
};

export default EditProfileModal;
import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Check, UserRound, Building2 } from "lucide-react";

import {
    createDepartment
} from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";
const LIGHT_RED = "#fdf1f2"; // Retained for the role badge's existing role-specific treatment.
const BRAND_ACCENT_SOFT = "var(--brand-accent-soft)";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {

    overlay: {
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
    },

    modal: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "540px",
        margin: "0 16px",
        padding: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
    },

    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "18px",
    },

    title: {
        margin: 0,
        fontSize: "18px",
        fontWeight: 700,
        color: CRIMSON,
    },

    subtitle: {
        margin: "4px 0 0",
        fontSize: "12px",
        color: MUTED,
    },

    closeBtn: {
        background: "none",
        border: "none",
        cursor: "pointer",
        color: MUTED,
        padding: "4px",
        borderRadius: "6px",
        display: "flex",
    },

    divider: {
        height: "0.5px",
        backgroundColor: BORDER,
        margin: "0 0 20px",
    },

    steps: {
        display: "flex",
        alignItems: "center",
        marginBottom: "24px",
    },

    stepItem: {
        display: "flex",
        alignItems: "center",
        flex: 1,
    },

    stepCircle: {
        width: "30px",
        height: "30px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "12px",
        fontWeight: 700,
        flexShrink: 0,
    },

    stepLabel: {
        marginLeft: "8px",
        fontSize: "11px",
        fontWeight: 600,
        whiteSpace: "nowrap",
    },

    stepLine: {
        height: "1px",
        flex: 1,
        margin: "0 10px",
        backgroundColor: BORDER,
    },

    sectionHeader: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "18px",
    },

    sectionIcon: {
        width: "38px",
        height: "38px",
        borderRadius: "10px",
        backgroundColor: BRAND_ACCENT_SOFT,
        color: CRIMSON,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },

    sectionTitle: {
        margin: 0,
        fontSize: "15px",
        fontWeight: 700,
        color: INK,
    },

    sectionSubtitle: {
        margin: "3px 0 0",
        fontSize: "12px",
        color: MUTED,
    },

    field: {
        marginBottom: "15px",
    },

    label: {
        display: "block",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        marginBottom: "6px",
        textTransform: "uppercase",
    },

    input: {
        width: "100%",
        height: "40px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "0 11px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
    },

    textarea: {
        width: "100%",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "10px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
        resize: "vertical",
    },

    row: {
        display: "flex",
        gap: "12px",
    },

    infoBox: {
        backgroundColor: "#e6f1fb",
        border: "1px solid #b5d4f4",
        borderRadius: "8px",
        padding: "10px 12px",
        fontSize: "12px",
        color: "#0c447c",
        lineHeight: 1.5,
        marginTop: "4px",
    },

    reviewCard: {
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        overflow: "hidden",
        marginBottom: "12px",
    },

    reviewHeader: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        padding: "11px 13px",
        backgroundColor: "#fafafa",
        borderBottom: `1px solid ${BORDER}`,
    },

    reviewTitle: {
        fontSize: "12px",
        fontWeight: 700,
        color: INK,
    },

    reviewBody: {
        padding: "12px 13px",
    },

    reviewLabel: {
        fontSize: "10px",
        fontWeight: 700,
        textTransform: "uppercase",
        color: MUTED,
        letterSpacing: "0.04em",
        marginBottom: "2px",
    },

    reviewValue: {
        fontSize: "13px",
        color: INK,
        marginBottom: "10px",
    },

    roleBadge: {
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 8px",
        borderRadius: "6px",
        backgroundColor: LIGHT_RED,
        color: CRIMSON,
        fontSize: "10px",
        fontWeight: 700,
        marginTop: "2px",
    },

    actions: {
        display: "flex",
        gap: "10px",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "22px",
    },

    leftAction: {
        display: "flex",
        gap: "10px",
    },

    cancelBtn: {
        minWidth: "95px",
        height: "40px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        padding: "0 15px",
    },

    backBtn: {
        minWidth: "95px",
        height: "40px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        padding: "0 15px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "5px",
    },

    nextBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "5px",
    },

    createBtn: {
        minWidth: "205px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
    },
};

const StepIndicator = ({ currentStep }) => {

    const steps = [
        "Department",
        "Department Head",
        "Review"
    ];

    return (
        <div style={styles.steps}>

            {steps.map((label, index) => {

                const step = index + 1;
                const active = currentStep >= step;

                return (
                    <div
                        key={label}
                        style={styles.stepItem}
                    >

                        <div
                            style={{
                                ...styles.stepCircle,
                                backgroundColor: active
                                    ? CRIMSON
                                    : "#f3f3f3",
                                color: active
                                    ? "var(--brand-primary-foreground)"
                                    : MUTED,
                            }}
                        >
                            {currentStep > step
                                ? <Check size={15} />
                                : step
                            }
                        </div>

                        <span
                            style={{
                                ...styles.stepLabel,
                                color: active
                                    ? CRIMSON
                                    : MUTED,
                            }}
                        >
                            {label}
                        </span>

                        {index < steps.length - 1 && (
                            <div
                                style={{
                                    ...styles.stepLine,
                                    backgroundColor:
                                        currentStep > step
                                            ? CRIMSON
                                            : BORDER,
                                }}
                            />
                        )}

                    </div>
                );
            })}

        </div>
    );
};

const HoverButton = ({
    style,
    variant = "outline",
    children,
    type = "button",
    ...props
}) => {

    const [hover, setHover] = useState(false);

    const hoverStyle =
        variant === "solid"
            ? {
                backgroundColor: hover
                    ? CRIMSON_DARK
                    : style.backgroundColor
            }
            : {
                backgroundColor: hover
                    ? "#f4f4f4"
                    : style.backgroundColor,
                border: style.border
            };

    return (
        <button
            type={type}
            style={{
                ...style,
                ...hoverStyle
            }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

export default function CreateDepartmentModal({
    show,
    onClose,
    onSuccess
}) {

    const { showAlert } = useAlert();

    const [step, setStep] = useState(1);

    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription] = useState("");

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const resetForm = () => {

        setStep(1);

        setName("");
        setCode("");
        setDescription("");

        setFirstName("");
        setLastName("");
        setEmail("");
        setUsername("");

        setLoading(false);
    };


    const handleClose = () => {
        if (loading) return;
        resetForm();
        onClose();
    };


    const handleNext = () => {

        if (step === 1) {

            if (!name.trim()) {
                // alert("Please enter the department name.");
                showAlert({
                    type: "warning",
                    title: "Warning",
                    message: "Please enter the department name"
                })
                return;
            }

            if (!code.trim()) {
                // alert("Please enter the department code.");
                showAlert({
                    type: "warning",
                    title: "Warning",
                    message: "Please enter the department code"
                })
                return;
            }

            setStep(2);
            return;
        }


        if (step === 2) {

            if (!firstName.trim()) {
                alert("Please enter the Department Head's first name.");
                return;
            }

            if (!lastName.trim()) {
                alert("Please enter the Department Head's last name.");
                return;
            }

            if (!email.trim()) {
                alert("Please enter the Department Head's email.");
                return;
            }

            if (!username.trim()) {
                alert("Please enter the Department Head's username.");
                return;
            }

            setStep(3);
        }
    };


    const handleBack = () => {

        if (step > 1) {
            setStep(step - 1);
        }
    };


    const handleSubmit = async () => {

        setLoading(true);

        try {

            const response = await createDepartment({

                department: {
                    name: name.trim(),
                    code: code.trim().toUpperCase(),
                    description: description.trim(),
                },

                department_head: {
                    first_name: firstName.trim(),
                    last_name: lastName.trim(),
                    email: email.trim(),
                    username: username.trim(),
                }

            });

            onSuccess(response.data.data);

            resetForm();

        } catch (err) {

            console.error(err);

            showAlert({
                type: "error",
                message: err.response?.data?.message ?? "Unable to create department.",
            });

        } finally {

            setLoading(false);
        }
    };


    return (

        <div
            style={styles.overlay}
            onClick={(e) =>
                e.target === e.currentTarget &&
                !loading &&
                handleClose()
            }
        >

            <div style={styles.modal}>

                <div style={styles.header}>

                    <div>

                        <h2 style={styles.title}>
                            Create Department
                        </h2>

                        <p style={styles.subtitle}>
                            Set up a department and its Department Head
                        </p>

                    </div>

                    <button
                        type="button"
                        style={{
                            ...styles.closeBtn,
                            cursor: loading
                                ? "not-allowed"
                                : "pointer",
                            opacity: loading ? 0.5 : 1,
                        }}
                        onClick={handleClose}
                        disabled={loading}
                    >
                        <X size={18} />
                    </button>

                </div>


                <div style={styles.divider} />


                <StepIndicator currentStep={step} />


                {/* STEP 1 */}

                {step === 1 && (

                    <div>

                        <div style={styles.sectionHeader}>

                            <div style={styles.sectionIcon}>
                                <Building2 size={19} />
                            </div>

                            <div>

                                <h3 style={styles.sectionTitle}>
                                    Department Information
                                </h3>

                                <p style={styles.sectionSubtitle}>
                                    Enter the basic information for the department.
                                </p>

                            </div>

                        </div>


                        <div style={styles.field}>

                            <label style={styles.label}>
                                Department Name *
                            </label>

                            <input
                                type="text"
                                style={styles.input}
                                placeholder="e.g. College of Informatics and Computing Sciences"
                                value={name}
                                onChange={(e) =>
                                    setName(e.target.value)
                                }
                                autoFocus
                            />

                        </div>

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Department Code *
                            </label>

                            <input
                                type="text"
                                style={styles.input}
                                placeholder="e.g. CICS"
                                value={code}
                                maxLength={20}
                                onChange={(e) =>
                                    setCode(e.target.value.toUpperCase())
                                }
                            />

                        </div>


                        <div style={{ ...styles.field, marginBottom: "16px" }}>

                            <label style={styles.label}>
                                Description
                            </label>

                            <textarea
                                style={styles.textarea}
                                rows={4}
                                placeholder="Enter a brief description..."
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                            />

                        </div>


                        <div style={styles.infoBox}>

                            A Department Head account will be created
                            together with this department. The account
                            will receive an activation invitation.

                        </div>

                    </div>
                )}


                {/* STEP 2 */}

                {step === 2 && (

                    <div>

                        <div style={styles.sectionHeader}>

                            <div style={styles.sectionIcon}>
                                <UserRound size={19} />
                            </div>

                            <div>

                                <h3 style={styles.sectionTitle}>
                                    Department Head Account
                                </h3>

                                <p style={styles.sectionSubtitle}>
                                    Create the account for the department head.
                                </p>

                            </div>

                        </div>


                        <div style={styles.row}>

                            <div style={{ ...styles.field, flex: 1 }}>

                                <label style={styles.label}>
                                    First Name *
                                </label>

                                <input
                                    type="text"
                                    style={styles.input}
                                    placeholder="First name"
                                    value={firstName}
                                    onChange={(e) =>
                                        setFirstName(e.target.value)
                                    }
                                    autoFocus
                                />

                            </div>


                            <div style={{ ...styles.field, flex: 1 }}>

                                <label style={styles.label}>
                                    Last Name *
                                </label>

                                <input
                                    type="text"
                                    style={styles.input}
                                    placeholder="Last name"
                                    value={lastName}
                                    onChange={(e) =>
                                        setLastName(e.target.value)
                                    }
                                />

                            </div>

                        </div>


                        <div style={styles.field}>

                            <label style={styles.label}>
                                Email Address *
                            </label>

                            <input
                                type="email"
                                style={styles.input}
                                placeholder="department.head@example.com"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                            />

                        </div>


                        <div style={styles.field}>

                            <label style={styles.label}>
                                Username *
                            </label>

                            <input
                                type="text"
                                style={styles.input}
                                placeholder="e.g. juan.delacruz"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                            />

                        </div>


                        <div style={styles.infoBox}>

                            The role will automatically be set to
                            <strong> Department Head</strong>. The user
                            will activate their account using the
                            invitation link.

                        </div>

                    </div>
                )}


                {/* STEP 3 */}

                {step === 3 && (

                    <div>

                        <div style={styles.sectionHeader}>

                            <div style={styles.sectionIcon}>
                                <Check size={19} />
                            </div>

                            <div>

                                <h3 style={styles.sectionTitle}>
                                    Review Information
                                </h3>

                                <p style={styles.sectionSubtitle}>
                                    Review the details before creating the department.
                                </p>

                            </div>

                        </div>


                        {/* Department */}

                        <div style={styles.reviewCard}>

                            <div style={styles.reviewHeader}>

                                <Building2 size={15} color={CRIMSON} />

                                <span style={styles.reviewTitle}>
                                    Department
                                </span>

                            </div>

                            <div style={styles.reviewBody}>

                                <div style={styles.reviewLabel}>
                                    Department Name
                                </div>

                                <div style={styles.reviewValue}>
                                    {name}
                                </div>

                                <div style={styles.reviewLabel}>
                                    Department Code
                                </div>

                                <div style={styles.reviewValue}>
                                    {code}
                                </div>


                                {description && (
                                    <>
                                        <div style={styles.reviewLabel}>
                                            Description
                                        </div>

                                        <div style={styles.reviewValue}>
                                            {description}
                                        </div>
                                    </>
                                )}

                            </div>

                        </div>


                        {/* Department Head */}

                        <div style={styles.reviewCard}>

                            <div style={styles.reviewHeader}>

                                <UserRound size={15} color={CRIMSON} />

                                <span style={styles.reviewTitle}>
                                    Department Head
                                </span>

                            </div>

                            <div style={styles.reviewBody}>

                                <div style={styles.reviewLabel}>
                                    Full Name
                                </div>

                                <div style={styles.reviewValue}>
                                    {firstName} {lastName}
                                </div>


                                <div style={styles.reviewLabel}>
                                    Email Address
                                </div>

                                <div style={styles.reviewValue}>
                                    {email}
                                </div>


                                <div style={styles.reviewLabel}>
                                    Username
                                </div>

                                <div style={styles.reviewValue}>
                                    {username}
                                </div>


                                <div style={styles.reviewLabel}>
                                    Role
                                </div>

                                <div style={styles.roleBadge}>
                                    DEPARTMENT HEAD
                                </div>

                            </div>

                        </div>


                        <div style={styles.infoBox}>

                            The Department and Department Head account
                            will be created together. An activation
                            invitation will be generated for the
                            Department Head.

                        </div>

                    </div>
                )}


                {/* ACTIONS */}

                <div style={styles.actions}>

                    <div style={styles.leftAction}>

                        <HoverButton
                            type="button"
                            style={styles.cancelBtn}
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                        >
                            Cancel
                        </HoverButton>

                    </div>


                    <div style={styles.leftAction}>

                        {step > 1 && (

                            <HoverButton
                                type="button"
                                style={styles.backBtn}
                                variant="outline"
                                onClick={handleBack}
                                disabled={loading}
                            >
                                <ChevronLeft size={16} />
                                Back
                            </HoverButton>

                        )}


                        {step < 3 ? (

                            <HoverButton
                                type="button"
                                style={styles.nextBtn}
                                variant="solid"
                                onClick={handleNext}
                            >
                                Next
                                <ChevronRight size={16} />
                            </HoverButton>

                        ) : (

                            <HoverButton
                                type="button"
                                style={{
                                    ...styles.createBtn,
                                    backgroundColor: loading
                                        ? "var(--brand-primary-soft)"
                                        : CRIMSON,
                                    color: loading ? "var(--text-muted)" : "var(--brand-primary-foreground)",
                                    cursor: loading
                                        ? "not-allowed"
                                        : "pointer",
                                }}
                                variant="solid"
                                onClick={handleSubmit}
                                disabled={loading}
                            >

                                {loading ? (
                                    "Creating..."
                                ) : (
                                    <>
                                        <Check size={16} />
                                        Create Department & Head
                                    </>
                                )}

                            </HoverButton>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

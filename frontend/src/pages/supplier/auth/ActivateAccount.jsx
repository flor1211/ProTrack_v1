import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import {
    getInvitation,
    activateAccount,
} from "../../../services/authService";


const ResponsiveStyles = () => (
    <style>{`
        @media (max-width: 900px) {
            .activate-left {
                display: none !important;
            }

            .activate-right {
                flex: 1 1 100% !important;
                background: linear-gradient(
                    145deg,
                    var(--brand-primary),
                    var(--brand-primary-hover)
                ) !important;
                padding: 40px 20px !important;
            }

            .activate-page {
                height: auto !important;
                min-height: 100vh !important;
                overflow: auto !important;
            }
        }

        @media (max-width: 420px) {
            .activate-right {
                padding: 28px 14px !important;
            }

            .activate-form-card {
                padding: 18px !important;
            }
        }
    `}</style>
);


const ActivateAccount = () => {

    const { token } = useParams();

    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [agreeToLegal, setAgreeToLegal] = useState(false);
    const [invitation, setInvitation] = useState(null);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        loadInvitation();
    }, []);

    const loadInvitation = async () => {
        try {
            const response = await getInvitation(token);
            setInvitation(response.data);
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Invalid or expired invitation."
            );
            navigate("/supplier/login");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!agreeToLegal) {
            alert("You must agree to the Terms and Conditions and acknowledge the Privacy Notice.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        try {
            setSubmitting(true);
            const response = await activateAccount(token, password, confirmPassword, agreeToLegal);
            alert(response.message);
            navigate("/supplier/login");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Activation failed."
            );
        } finally {
            setSubmitting(false);
        }

    };


    if (loading) {
        return (
            <div
                style={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#fafafa",
                    fontFamily:
                        "'Inter', 'Segoe UI', sans-serif",
                }}
            >

                <div
                    style={{
                        width: "32px",
                        height: "32px",
                        border: "3px solid #e5e7eb",
                        borderTopColor: "var(--brand-primary)",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                    }}
                />

                <style>{`
                    @keyframes spin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}</style>

            </div>

        );

    }

    return (

        <>
            <ResponsiveStyles />
            <div
                className="activate-page"
                style={{
                    height: "100vh",
                    display: "flex",
                    fontFamily:
                        "'Inter', 'Segoe UI', sans-serif",
                    overflow: "hidden",
                }}
            >
                <div
                    className="activate-left"
                    style={{
                        flex: "0 0 60%",
                        background:
                            "linear-gradient(145deg, var(--brand-primary), var(--brand-primary-hover))",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        padding: "32px 48px",
                        position: "relative",
                        overflow: "hidden",
                    }}
                >

                    <div
                        style={{
                            position: "absolute",
                            top: "-80px",
                            left: "-80px",
                            width: "300px",
                            height: "300px",
                            borderRadius: "50%",
                            background:
                                "rgba(255,255,255,0.03)",
                        }}
                    />

                    <div
                        style={{
                            position: "absolute",
                            bottom: "-70px",
                            right: "-70px",
                            width: "250px",
                            height: "250px",
                            borderRadius: "50%",
                            background:
                                "rgba(255,255,255,0.04)",
                        }}
                    />


                    <div
                        style={{
                            textAlign: "center",
                            maxWidth: "480px",
                            zIndex: 1,
                            width: "100%",
                        }}
                    >

                        {/* Security Badge */}

                        <div
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background:
                                    "rgba(255,255,255,0.08)",
                                border:
                                    "1px solid rgba(255,255,255,0.15)",
                                borderRadius: "50px",
                                padding: "5px 14px",
                                marginBottom: "16px",
                            }}
                        >

                            <span
                                style={{
                                    fontSize: "10px",
                                    color:
                                        "rgba(255,255,255,0.7)",
                                    fontWeight: 600,
                                    letterSpacing: "0.1em",
                                    textTransform:
                                        "uppercase",
                                }}
                            >
                                🔒 Institutional-Grade Security
                            </span>

                        </div>


                        {/* Heading */}

                        <h1
                            style={{
                                fontSize: "32px",
                                fontWeight: 800,
                                color: "var(--brand-primary-foreground)",
                                lineHeight: 1.15,
                                marginBottom: "10px",
                                letterSpacing: "-0.5px",
                            }}
                        >

                            Empowering Global
                            <br />

                            <span
                                style={{
                                    color: "var(--brand-primary-soft)",
                                }}
                            >
                                Suppliers
                            </span>{" "}
                            & Partners

                        </h1>


                        <p
                            style={{
                                fontSize: "13px",
                                color:
                                    "rgba(255,255,255,0.6)",
                                lineHeight: 1.6,
                                marginBottom: "24px",
                            }}
                        >

                            The institutional-grade platform
                            for modern procurement
                            professionals and verified
                            suppliers.

                        </p>


                        {/* Stats */}

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                marginBottom: "20px",
                            }}
                        >

                            {[
                                {
                                    value: "2,400+",
                                    label: "Active Suppliers",
                                },
                                {
                                    value: "₱48M+",
                                    label: "Managed Spend",
                                },
                                {
                                    value: "99.9%",
                                    label: "Uptime",
                                },
                            ].map((stat) => (

                                <div
                                    key={stat.label}
                                    style={{
                                        flex: 1,
                                        background:
                                            "rgba(255,255,255,0.06)",
                                        border:
                                            "1px solid rgba(255,255,255,0.1)",
                                        borderRadius: "10px",
                                        padding: "10px 8px",
                                        textAlign: "center",
                                    }}
                                >

                                    <div
                                        style={{
                                            fontSize: "16px",
                                            fontWeight: 800,
                                            color: "var(--brand-primary-foreground)",
                                            marginBottom: "2px",
                                        }}
                                    >
                                        {stat.value}
                                    </div>

                                    <div
                                        style={{
                                            fontSize: "10px",
                                            color:
                                                "rgba(255,255,255,0.5)",
                                            fontWeight: 500,
                                        }}
                                    >
                                        {stat.label}
                                    </div>

                                </div>

                            ))}

                        </div>


                        {/* Dashboard Preview */}

                        <div
                            style={{
                                background:
                                    "rgba(255,255,255,0.06)",
                                border:
                                    "1px solid rgba(255,255,255,0.12)",
                                borderRadius: "16px",
                                padding: "18px",
                                textAlign: "left",
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between",
                                    alignItems: "center",
                                    marginBottom: "4px",
                                }}
                            >

                                <span
                                    style={{
                                        fontSize: "11px",
                                        color:
                                            "rgba(255,255,255,0.55)",
                                        fontWeight: 600,
                                    }}
                                >
                                    Total Spend for Company
                                </span>

                                <span
                                    style={{
                                        fontSize: "9px",
                                        color: "#4ade80",
                                        background:
                                            "rgba(74,222,128,0.12)",
                                        border:
                                            "1px solid rgba(74,222,128,0.2)",
                                        borderRadius: "20px",
                                        padding: "2px 7px",
                                        fontWeight: 600,
                                    }}
                                >
                                    ↑ 12.4%
                                </span>

                            </div>


                            <div
                                style={{
                                    fontSize: "22px",
                                    fontWeight: 800,
                                    color: "var(--brand-primary-foreground)",
                                    marginBottom: "14px",
                                }}
                            >
                                ₱ 4,820,500
                            </div>


                            {/* Chart */}

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "flex-end",
                                    gap: "4px",
                                    height: "48px",
                                    marginBottom: "14px",
                                }}
                            >

                                {[
                                    35,
                                    55,
                                    42,
                                    68,
                                    45,
                                    78,
                                    58,
                                    88,
                                    52,
                                    72,
                                    65,
                                    95,
                                ].map((h, i) => (

                                    <div
                                        key={i}
                                        style={{
                                            flex: 1,
                                            height: `${h}%`,
                                            background:
                                                i === 11
                                                    ? "linear-gradient(to top, #ef4444, #ff6b6b)"
                                                    : "rgba(255,255,255,0.18)",
                                            borderRadius:
                                                "3px 3px 0 0",
                                        }}
                                    />

                                ))}

                            </div>


                            {/* Dashboard Stats */}

                            <div
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                }}
                            >

                                {[
                                    {
                                        label:
                                            "Number of Active Suppliers",
                                        val: "124",
                                    },
                                    {
                                        label:
                                            "Savings Achieved",
                                        val: "₱320K",
                                    },
                                    {
                                        label:
                                            "Risk Alerts",
                                        val: "3",
                                    },
                                ].map((item) => (

                                    <div
                                        key={item.label}
                                        style={{
                                            flex: 1,
                                            background:
                                                "rgba(255,255,255,0.06)",
                                            border:
                                                "1px solid rgba(255,255,255,0.09)",
                                            borderRadius: "8px",
                                            padding: "8px 6px",
                                            textAlign: "center",
                                        }}
                                    >

                                        <div
                                            style={{
                                                fontSize: "12px",
                                                fontWeight: 700,
                                                color: "var(--brand-primary-foreground)",
                                                marginBottom: "2px",
                                            }}
                                        >
                                            {item.val}
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "8.5px",
                                                color:
                                                    "rgba(255,255,255,0.45)",
                                                lineHeight: 1.3,
                                            }}
                                        >
                                            {item.label}
                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                    </div>

                </div>

                <div
                    className="activate-right"
                    style={{
                        flex: "0 0 40%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        background: "#fafafa",
                        overflow: "auto",
                        padding: "20px 0",
                    }}
                >

                    <div
                        style={{
                            width: "90%",
                            maxWidth: "400px",
                        }}
                    >

                        <div
                            className="activate-form-card"
                            style={{
                                background: "#fff",
                                border:
                                    "1px solid #e5e7eb",
                                borderRadius: "16px",
                                padding: "22px",
                                boxShadow:
                                    "0 4px 24px rgba(0,0,0,0.06)",
                            }}
                        >

                            {/* Logo */}

                            <div
                                style={{
                                    textAlign: "center",
                                    marginBottom: "4px",
                                }}
                            >

                                <img
                                    src="/protrack-logo.png"
                                    alt="ProTrack"
                                    style={{
                                        height: "75px",
                                        objectFit: "contain",
                                    }}
                                />

                            </div>


                            {/* Heading */}

                            <div
                                style={{
                                    textAlign: "center",
                                    marginBottom: "18px",
                                }}
                            >

                                <h2
                                    style={{
                                        fontWeight: 800,
                                        fontSize: "18px",
                                        color: "#111827",
                                        marginBottom: "4px",
                                        letterSpacing:
                                            "-0.3px",
                                    }}
                                >
                                    Institutional Procurement Portal
                                </h2>

                                <p
                                    style={{
                                        fontSize: "12px",
                                        color: "#9ca3af",
                                        lineHeight: 1.5,
                                        marginBottom: 0,
                                    }}
                                >
                                    Activate your supplier account
                                    securely.
                                </p>

                            </div>


                            {/* Page Title */}

                            <h3
                                style={{
                                    fontSize: "20px",
                                    fontWeight: 800,
                                    color: "#111827",
                                    marginBottom: "14px",
                                    letterSpacing:
                                        "-0.2px",
                                    textAlign: "center",
                                }}
                            >
                                Activate Supplier Account
                            </h3>


                            {/* Invitation Details */}

                            <div
                                style={{
                                    background: "#f9fafb",
                                    border:
                                        "1px solid #e5e7eb",
                                    borderRadius: "10px",
                                    padding: "14px",
                                    marginBottom: "18px",
                                }}
                            >

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        marginBottom: "12px",
                                    }}
                                >

                                    <div
                                        style={{
                                            width: "28px",
                                            height: "28px",
                                            borderRadius: "8px",
                                            background:
                                                "var(--brand-primary-soft)",
                                            color: "var(--brand-primary)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent:
                                                "center",
                                        }}
                                    >

                                        <svg
                                            width="15"
                                            height="15"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2z"
                                            />

                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 7h6M9 11h6M9 15h4"
                                            />

                                        </svg>

                                    </div>

                                    <span
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: 800,
                                            color: "#111827",
                                            letterSpacing:
                                                "0.03em",
                                        }}
                                    >
                                        INVITATION DETAILS
                                    </span>

                                </div>


                                {/* Institution */}

                                <div
                                    style={{
                                        marginBottom: "10px",
                                    }}
                                >

                                    <div
                                        style={{
                                            fontSize: "9px",
                                            fontWeight: 700,
                                            color: "#9ca3af",
                                            textTransform:
                                                "uppercase",
                                            letterSpacing:
                                                "0.07em",
                                            marginBottom: "3px",
                                        }}
                                    >
                                        Institution
                                    </div>

                                    <div
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: 600,
                                            color: "#374151",
                                        }}
                                    >
                                        {invitation.organization_name}
                                    </div>

                                </div>

                                {/* Full Name + Company */}

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "12px",
                                        marginBottom: "10px",
                                    }}
                                >
                                    {/* Full Name */}

                                    <div
                                        style={{
                                            flex: 1,
                                            minWidth: 0,
                                        }}
                                    >
                                        <div
                                            style={{
                                                fontSize: "9px",
                                                fontWeight: 700,
                                                color: "#9ca3af",
                                                textTransform: "uppercase",
                                                letterSpacing: "0.07em",
                                                marginBottom: "3px",
                                            }}
                                        >
                                            Full Name
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "12px",
                                                fontWeight: 600,
                                                color: "#374151",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {invitation.contact_person}
                                        </div>
                                    </div>


                                    {/* Company */}

                                    <div
                                        style={{
                                            flex: 1,
                                            minWidth: 0,
                                        }}
                                    >
                                        <div
                                            style={{
                                                fontSize: "9px",
                                                fontWeight: 700,
                                                color: "#9ca3af",
                                                textTransform: "uppercase",
                                                letterSpacing: "0.07em",
                                                marginBottom: "3px",
                                            }}
                                        >
                                            Company
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "12px",
                                                fontWeight: 600,
                                                color: "#374151",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {invitation.company_name}
                                        </div>
                                    </div>

                                </div>
                                <div>

                                    <div
                                        style={{
                                            fontSize: "9px",
                                            fontWeight: 700,
                                            color: "#9ca3af",
                                            textTransform:
                                                "uppercase",
                                            letterSpacing:
                                                "0.07em",
                                            marginBottom: "3px",
                                        }}
                                    >
                                        Email
                                    </div>

                                    <div
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: 600,
                                            color: "#374151",
                                            wordBreak:
                                                "break-word",
                                        }}
                                    >
                                        {invitation.email}
                                    </div>

                                </div>

                            </div>


                            {/* Form */}

                            <form
                                onSubmit={handleSubmit}
                            >

                                {/* Password */}

                                <div
                                    style={{
                                        marginBottom: "14px",
                                    }}
                                >

                                    <label
                                        style={{
                                            fontSize: "10px",
                                            fontWeight: 700,
                                            color: "#374151",
                                            letterSpacing:
                                                "0.07em",
                                            display: "block",
                                            marginBottom: "6px",
                                        }}
                                    >
                                        Password
                                    </label>

                                    <div
                                        style={{
                                            position: "relative",
                                        }}
                                    >

                                        {/* Lock Icon */}

                                        <span
                                            style={{
                                                position:
                                                    "absolute",
                                                left: "10px",
                                                top: "50%",
                                                transform:
                                                    "translateY(-50%)",
                                                color: "#9ca3af",
                                                display: "flex",
                                            }}
                                        >

                                            <svg
                                                width="14"
                                                height="14"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                                />
                                            </svg>

                                        </span>


                                        <input
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            placeholder="Create a password"
                                            value={password}
                                            onChange={(e) =>
                                                setPassword(
                                                    e.target.value
                                                )
                                            }
                                            required
                                            style={{
                                                width: "100%",
                                                padding:
                                                    "9px 34px 9px 32px",
                                                border:
                                                    "1.5px solid #e5e7eb",
                                                borderRadius:
                                                    "8px",
                                                fontSize:
                                                    "12px",
                                                color:
                                                    "#374151",
                                                outline:
                                                    "none",
                                                boxSizing:
                                                    "border-box",
                                                background:
                                                    "#f9fafb",
                                            }}
                                            onFocus={(e) =>
                                                e.target.style.borderColor =
                                                "var(--brand-primary)"
                                            }
                                            onBlur={(e) =>
                                                e.target.style.borderColor =
                                                "#e5e7eb"
                                            }
                                        />


                                        {/* Show Password */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    !showPassword
                                                )
                                            }
                                            style={{
                                                position:
                                                    "absolute",
                                                right: "10px",
                                                top: "50%",
                                                transform:
                                                    "translateY(-50%)",
                                                background:
                                                    "none",
                                                border: "none",
                                                cursor:
                                                    "pointer",
                                                color:
                                                    "#9ca3af",
                                                padding: 0,
                                                display:
                                                    "flex",
                                            }}
                                        >

                                            {showPassword ? (

                                                <svg
                                                    width="14"
                                                    height="14"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                                    />
                                                </svg>

                                            ) : (

                                                <svg
                                                    width="14"
                                                    height="14"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />

                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542-7z"
                                                    />
                                                </svg>

                                            )}

                                        </button>

                                    </div>

                                </div>


                                {/* Confirm Password */}

                                <div
                                    style={{
                                        marginBottom: "18px",
                                    }}
                                >

                                    <label
                                        style={{
                                            fontSize: "10px",
                                            fontWeight: 700,
                                            color: "#374151",
                                            letterSpacing:
                                                "0.07em",
                                            display: "block",
                                            marginBottom: "6px",
                                        }}
                                    >
                                        Confirm Password
                                    </label>

                                    <div
                                        style={{
                                            position: "relative",
                                        }}
                                    >

                                        {/* Lock Icon */}

                                        <span
                                            style={{
                                                position:
                                                    "absolute",
                                                left: "10px",
                                                top: "50%",
                                                transform:
                                                    "translateY(-50%)",
                                                color: "#9ca3af",
                                                display: "flex",
                                            }}
                                        >

                                            <svg
                                                width="14"
                                                height="14"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                                />
                                            </svg>

                                        </span>


                                        <input
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            placeholder="Confirm your password"
                                            value={
                                                confirmPassword
                                            }
                                            onChange={(e) =>
                                                setConfirmPassword(
                                                    e.target.value
                                                )
                                            }
                                            required
                                            style={{
                                                width: "100%",
                                                padding:
                                                    "9px 34px 9px 32px",
                                                border:
                                                    "1.5px solid #e5e7eb",
                                                borderRadius:
                                                    "8px",
                                                fontSize:
                                                    "12px",
                                                color:
                                                    "#374151",
                                                outline:
                                                    "none",
                                                boxSizing:
                                                    "border-box",
                                                background:
                                                    "#f9fafb",
                                            }}
                                            onFocus={(e) =>
                                                e.target.style.borderColor =
                                                "var(--brand-primary)"
                                            }
                                            onBlur={(e) =>
                                                e.target.style.borderColor =
                                                "#e5e7eb"
                                            }
                                        />


                                        {/* Show Confirm Password */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword
                                                )
                                            }
                                            style={{
                                                position:
                                                    "absolute",
                                                right: "10px",
                                                top: "50%",
                                                transform:
                                                    "translateY(-50%)",
                                                background:
                                                    "none",
                                                border: "none",
                                                cursor:
                                                    "pointer",
                                                color:
                                                    "#9ca3af",
                                                padding: 0,
                                                display:
                                                    "flex",
                                            }}
                                        >

                                            {showConfirmPassword ? (

                                                <svg
                                                    width="14"
                                                    height="14"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                                    />
                                                </svg>

                                            ) : (

                                                <svg
                                                    width="14"
                                                    height="14"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />

                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                    />
                                                </svg>

                                            )}

                                        </button>

                                    </div>

                                </div>


                                {/* Required Legal Agreement */}
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: "9px",
                                        padding: "12px",
                                        marginBottom: "16px",
                                        background: "#fffafa",
                                        border: "1px solid #f1d5d5",
                                        borderRadius: "8px",
                                    }}
                                >
                                    <input
                                        id="agree-to-legal"
                                        type="checkbox"
                                        checked={agreeToLegal}
                                        onChange={(e) => setAgreeToLegal(e.target.checked)}
                                        required
                                        style={{
                                            width: "15px",
                                            height: "15px",
                                            marginTop: "2px",
                                            accentColor: "var(--brand-primary)",
                                            flexShrink: 0,
                                            cursor: "pointer",
                                        }}
                                    />

                                    <label
                                        htmlFor="agree-to-legal"
                                        style={{
                                            fontSize: "11px",
                                            lineHeight: 1.6,
                                            color: "#4b5563",
                                            cursor: "pointer",
                                        }}
                                    >
                                        I agree to the{" "}
                                        <Link
                                            to="/legal/terms?from=supplier"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                color: "var(--brand-primary)",
                                                fontWeight: 700,
                                                textDecoration: "none",
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            Terms and Conditions{" "}
                                        </Link>
                                        and acknowledge that I have read the{" "}
                                        <Link
                                            to="/legal/privacy?from=supplier"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                color: "var(--brand-primary)",
                                                fontWeight: 700,
                                                textDecoration: "none",
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            Privacy Notice
                                        </Link>
                                        .
                                    </label>
                                </div>

                                {/* Activate Button */}

                                <button
                                    type="submit"
                                    disabled={submitting || !agreeToLegal}
                                    style={{
                                        width: "100%",
                                        padding: "11px",
                                        background:
                                            submitting
                                                ? "linear-gradient(135deg, #b05050, #8a3a3a)"
                                                : "linear-gradient(135deg, var(--brand-primary), var(--brand-primary-hover))",
                                        color: "var(--brand-primary-foreground)",
                                        border: "none",
                                        borderRadius: "8px",
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        cursor:
                                            submitting || !agreeToLegal
                                                ? "not-allowed"
                                                : "pointer",
                                        marginBottom: "16px",
                                        letterSpacing:
                                            "0.02em",
                                        boxShadow:
                                            "0 4px 14px color-mix(in srgb, var(--brand-primary) 35%, transparent)",
                                        opacity:
                                            submitting
                                                ? 0.8
                                                : !agreeToLegal
                                                    ? 0.55
                                                    : 1,
                                        transition:
                                            "opacity 0.2s",
                                    }}
                                    onMouseEnter={(e) => {

                                        if (!submitting && agreeToLegal) {

                                            e.currentTarget.style.opacity =
                                                "0.9";

                                        }

                                    }}
                                    onMouseLeave={(e) => {

                                        if (!submitting && agreeToLegal) {

                                            e.currentTarget.style.opacity =
                                                "1";

                                        }

                                    }}
                                >

                                    {submitting
                                        ? "Activating..."
                                        : "Activate Account"}

                                </button>

                            </form>


                            {/* Login Link */}

                            <div
                                style={{
                                    textAlign: "center",
                                    fontSize: "11px",
                                    color: "#9ca3af",
                                }}
                            >

                                Already activated?

                                {" "}

                                <Link
                                    to="/supplier/login"
                                    style={{
                                        color: "var(--brand-primary)",
                                        fontWeight: 700,
                                        textDecoration:
                                            "none",
                                    }}
                                >
                                    Login here
                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </>

    );

};


export default ActivateAccount;

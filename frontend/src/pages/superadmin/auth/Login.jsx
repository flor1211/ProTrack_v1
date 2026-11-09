import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginSuper } from "../../../services/authService";
import { saveAuth } from "../../../utils/auth";
import { getDashboardRoute } from "../../../utils/roleRedirect";
import { checkLegalBeforeRedirect } from "../../../utils/checkLegalBeforeRedirect";
import { useAlert } from "../../../contexts/useAlert";

const SuperAdminLogin = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();
    const { showAlert } = useAlert();

    useEffect(() => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("user");
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const response = await loginSuper({
                username,
                password
            });

            saveAuth(response);
            await checkLegalBeforeRedirect(navigate, response.user.role);

        } catch (error) {
            console.log(error);
            showAlert({
                type: "error",
                message: error.response?.data?.message || "Login failed",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>

            <div style={styles.leftPanel}>

                <div style={styles.circleOne} />
                <div style={styles.circleTwo} />
                <div style={styles.circleThree} />

                <div style={styles.leftContent}>

                    <h1 style={styles.heroTitle}>
                        Manage Your
                        <br />

                        <span style={styles.heroHighlight}>
                            Procurement Platform
                        </span>
                    </h1>

                    <p style={styles.heroDescription}>
                        A centralized administration portal for
                        managing tenants, users, procurement
                        operations, and platform-wide settings.
                    </p>

                    {/* Platform Stats */}
                    <div style={styles.statsContainer}>

                        {[
                            {
                                value: "24",
                                label: "Active Tenants"
                            },
                            {
                                value: "1,240+",
                                label: "Platform Users"
                            },
                            {
                                value: "99.9%",
                                label: "System Uptime"
                            }
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                style={styles.statCard}
                            >
                                <div style={styles.statValue}>
                                    {stat.value}
                                </div>

                                <div style={styles.statLabel}>
                                    {stat.label}
                                </div>
                            </div>
                        ))}

                    </div>

                    {/* Platform Overview Card */}
                    <div style={styles.dashboardCard}>

                        <div style={styles.dashboardHeader}>
                            <div>
                                <div style={styles.dashboardLabel}>
                                    Platform Overview
                                </div>

                                <div style={styles.dashboardTitle}>
                                    System Administration
                                </div>
                            </div>

                            <div style={styles.statusBadge}>
                                <span style={styles.statusDot} />
                                Operational
                            </div>
                        </div>

                        {/* Overview Bars */}
                        <div style={styles.overviewRows}>

                            <div style={styles.overviewRow}>
                                <div style={styles.rowHeader}>
                                    <span>
                                        Tenant Activity
                                    </span>

                                    <span>
                                        92%
                                    </span>
                                </div>

                                <div style={styles.progressBackground}>
                                    <div
                                        style={{
                                            ...styles.progressBar,
                                            width: "92%"
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={styles.overviewRow}>
                                <div style={styles.rowHeader}>
                                    <span>
                                        Platform Usage
                                    </span>

                                    <span>
                                        78%
                                    </span>
                                </div>

                                <div style={styles.progressBackground}>
                                    <div
                                        style={{
                                            ...styles.progressBar,
                                            width: "78%"
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={styles.overviewRow}>
                                <div style={styles.rowHeader}>
                                    <span>
                                        System Health
                                    </span>

                                    <span>
                                        99.9%
                                    </span>
                                </div>

                                <div style={styles.progressBackground}>
                                    <div
                                        style={{
                                            ...styles.progressBar,
                                            width: "99.9%"
                                        }}
                                    />
                                </div>
                            </div>

                        </div>

                        {/* Bottom Metrics */}
                        <div style={styles.metricsContainer}>

                            {[
                                {
                                    value: "24",
                                    label: "Tenants"
                                },
                                {
                                    value: "18",
                                    label: "Active"
                                },
                                {
                                    value: "06",
                                    label: "Pending"
                                }
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    style={styles.metric}
                                >
                                    <div style={styles.metricValue}>
                                        {item.value}
                                    </div>

                                    <div style={styles.metricLabel}>
                                        {item.label}
                                    </div>
                                </div>
                            ))}

                        </div>

                    </div>


                </div>
            </div>

            <div style={styles.rightPanel}>

                <div style={styles.loginContainer}>

                    <div style={styles.logoContainer}>
                        <img
                            src="/protrack-logo.png"
                            alt="ProTrack"
                            style={styles.logo}
                        />
                    </div>

                    <div style={styles.headingContainer}>

                        <p style={styles.subheading}>
                            Sign in to manage and monitor the
                            ProTrack platform.
                        </p>

                    </div>


                    <div style={styles.formCard}>

                        <h3 style={styles.formTitle}>
                            SuperAdmin Login
                        </h3>

                        <p style={styles.formDescription}>
                            Enter your administrator credentials
                            to continue.
                        </p>

                        <form onSubmit={handleSubmit}>

                            {/* Username */}
                            <div style={styles.inputGroup}>

                                <label style={styles.label}>
                                    Username
                                </label>

                                <div style={styles.inputWrapper}>

                                    <span style={styles.inputIcon}>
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
                                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                            />
                                        </svg>
                                    </span>

                                    <input
                                        type="text"
                                        placeholder="Enter your username"
                                        value={username}
                                        onChange={(e) =>
                                            setUsername(
                                                e.target.value
                                            )
                                        }
                                        required
                                        style={styles.input}
                                        onFocus={(e) => {
                                            e.target.style.borderColor =
                                                "#4f46e5";
                                            e.target.style.background =
                                                "#ffffff";
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor =
                                                "#e5e7eb";
                                            e.target.style.background =
                                                "#f9fafb";
                                        }}
                                    />

                                </div>

                            </div>

                            {/* Password */}
                            <div style={styles.inputGroup}>

                                <div style={styles.passwordHeader}>

                                    <label style={styles.label}>
                                        Password
                                    </label>

                                    <Link
                                        to="/super/forgot-password"
                                        style={styles.forgotPassword}
                                    >
                                        Forgot Password?
                                    </Link>

                                </div>

                                <div style={styles.inputWrapper}>

                                    <span style={styles.inputIcon}>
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
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(
                                                e.target.value
                                            )
                                        }
                                        required
                                        style={{
                                            ...styles.input,
                                            paddingRight: "38px"
                                        }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor =
                                                "#4f46e5";
                                            e.target.style.background =
                                                "#ffffff";
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor =
                                                "#e5e7eb";
                                            e.target.style.background =
                                                "#f9fafb";
                                        }}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                !showPassword
                                            )
                                        }
                                        style={styles.passwordButton}
                                    >
                                        {showPassword ? (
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
                                                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                                />
                                            </svg>
                                        ) : (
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

                            {/* Remember Me */}
                            <div style={styles.rememberContainer}>

                                <input
                                    type="checkbox"
                                    id="remember"
                                    style={styles.checkbox}
                                />

                                <label
                                    htmlFor="remember"
                                    style={styles.rememberLabel}
                                >
                                    Keep me logged in
                                </label>

                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    ...styles.loginButton,
                                    opacity: loading
                                        ? 0.75
                                        : 1,
                                    cursor: loading
                                        ? "not-allowed"
                                        : "pointer"
                                }}
                                onMouseEnter={(e) => {
                                    if (!loading) {
                                        e.currentTarget.style.transform =
                                            "translateY(-1px)";
                                        e.currentTarget.style.boxShadow =
                                            "0 7px 20px rgba(79,70,229,0.32)";
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!loading) {
                                        e.currentTarget.style.transform =
                                            "translateY(0)";
                                        e.currentTarget.style.boxShadow =
                                            "0 4px 14px rgba(79,70,229,0.25)";
                                    }
                                }}
                            >
                                {loading
                                    ? "Signing in..."
                                    : "Sign In"}
                            </button>

                        </form>


                    </div>

                    <div style={styles.bottomText}>
                        <span>
                            ProTrack SuperAdmin Portal
                        </span>

                        <span>•</span>

                        <span>
                            Authorized personnel only
                        </span>
                    </div>

                </div>

            </div>

            <style>
                {`
                    * {
                        box-sizing: border-box;
                    }

                    @media (max-width: 1100px) {
                        .superadmin-left-panel {
                            flex: 0 0 52% !important;
                        }

                        .superadmin-right-panel {
                            flex: 0 0 48% !important;
                        }
                    }

                    @media (max-width: 850px) {
                        .superadmin-page {
                            overflow-y: auto !important;
                            height: auto !important;
                            min-height: 100vh !important;
                        }

                        .superadmin-left-panel {
                            display: none !important;
                        }

                        .superadmin-right-panel {
                            flex: 1 1 100% !important;
                            width: 100% !important;
                            min-height: 100vh !important;
                            padding: 35px 20px !important;
                        }

                        .superadmin-login-container {
                            width: 100% !important;
                            max-width: 430px !important;
                        }
                    }

                    @media (max-width: 480px) {
                        .superadmin-right-panel {
                            padding: 25px 15px !important;
                        }

                        .superadmin-form-card {
                            padding: 20px !important;
                            border-radius: 13px !important;
                        }

                        .superadmin-logo {
                            height: 62px !important;
                        }

                        .superadmin-heading {
                            font-size: 17px !important;
                        }

                        .superadmin-form-title {
                            font-size: 19px !important;
                        }
                    }
                `}
            </style>

        </div>
    );
};


// STYLES
const styles = {

    /* Page */
    page: {
        height: "100vh",
        width: "100%",
        display: "flex",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        overflow: "hidden",
        background: "#f8fafc",
    },

    /* ========================================================
       LEFT PANEL
    ======================================================== */

    leftPanel: {
        flex: "0 0 60%",
        background:
            "linear-gradient(145deg, #312e81 0%, #1e1b4b 45%, #111827 100%)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "32px 48px",
        position: "relative",
        overflow: "hidden",
    },

    circleOne: {
        position: "absolute",
        top: "-100px",
        left: "-100px",
        width: "350px",
        height: "350px",
        borderRadius: "50%",
        background: "rgba(129,140,248,0.08)",
    },

    circleTwo: {
        position: "absolute",
        bottom: "-120px",
        right: "-100px",
        width: "350px",
        height: "350px",
        borderRadius: "50%",
        background: "rgba(99,102,241,0.08)",
    },

    circleThree: {
        position: "absolute",
        top: "35%",
        right: "-120px",
        width: "250px",
        height: "250px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.025)",
    },

    leftContent: {
        textAlign: "center",
        maxWidth: "500px",
        zIndex: 1,
        width: "100%",
    },

    securityBadge: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: "50px",
        padding: "6px 14px",
        marginBottom: "18px",
        color: "rgba(255,255,255,0.75)",
        fontSize: "9px",
        fontWeight: 700,
        letterSpacing: "0.09em",
    },

    lockIcon: {
        fontSize: "10px",
    },

    heroTitle: {
        fontSize: "32px",
        fontWeight: 800,
        color: "#ffffff",
        lineHeight: 1.15,
        margin: "0 0 12px",
        letterSpacing: "-0.7px",
    },

    heroHighlight: {
        color: "#a5b4fc",
    },

    heroDescription: {
        fontSize: "13px",
        color: "rgba(255,255,255,0.6)",
        lineHeight: 1.65,
        margin: "0 auto 24px",
        maxWidth: "440px",
    },

    /* Stats */

    statsContainer: {
        display: "flex",
        gap: "10px",
        marginBottom: "18px",
    },

    statCard: {
        flex: 1,
        background: "rgba(255,255,255,0.055)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "10px",
        padding: "11px 8px",
        textAlign: "center",
    },

    statValue: {
        fontSize: "17px",
        fontWeight: 800,
        color: "#ffffff",
        marginBottom: "3px",
    },

    statLabel: {
        fontSize: "9px",
        color: "rgba(255,255,255,0.48)",
        fontWeight: 500,
    },

    /* Dashboard Card */

    dashboardCard: {
        background: "rgba(255,255,255,0.055)",
        border: "1px solid rgba(255,255,255,0.11)",
        borderRadius: "15px",
        padding: "17px",
        textAlign: "left",
    },

    dashboardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "17px",
    },

    dashboardLabel: {
        fontSize: "10px",
        color: "rgba(255,255,255,0.48)",
        fontWeight: 600,
        marginBottom: "3px",
    },

    dashboardTitle: {
        fontSize: "14px",
        fontWeight: 700,
        color: "#ffffff",
    },

    statusBadge: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        fontSize: "9px",
        fontWeight: 600,
        color: "#86efac",
        background: "rgba(74,222,128,0.08)",
        border: "1px solid rgba(74,222,128,0.16)",
        borderRadius: "20px",
        padding: "4px 8px",
    },

    statusDot: {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        background: "#4ade80",
    },

    overviewRows: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },

    overviewRow: {
        width: "100%",
    },

    rowHeader: {
        display: "flex",
        justifyContent: "space-between",
        color: "rgba(255,255,255,0.55)",
        fontSize: "9px",
        marginBottom: "5px",
    },

    progressBackground: {
        height: "5px",
        width: "100%",
        background: "rgba(255,255,255,0.08)",
        borderRadius: "10px",
        overflow: "hidden",
    },

    progressBar: {
        height: "100%",
        background:
            "linear-gradient(90deg, #6366f1, #a5b4fc)",
        borderRadius: "10px",
    },

    metricsContainer: {
        display: "flex",
        gap: "8px",
        marginTop: "16px",
        paddingTop: "13px",
        borderTop: "1px solid rgba(255,255,255,0.08)",
    },

    metric: {
        flex: 1,
        textAlign: "center",
        background: "rgba(255,255,255,0.04)",
        borderRadius: "7px",
        padding: "7px 5px",
    },

    metricValue: {
        color: "#ffffff",
        fontSize: "12px",
        fontWeight: 700,
        marginBottom: "2px",
    },

    metricLabel: {
        color: "rgba(255,255,255,0.4)",
        fontSize: "8px",
    },

    leftFooter: {
        marginTop: "15px",
        display: "flex",
        justifyContent: "center",
        gap: "7px",
        color: "rgba(255,255,255,0.32)",
        fontSize: "8px",
    },

    /* ========================================================
       RIGHT PANEL
    ======================================================== */

    rightPanel: {
        flex: "0 0 40%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "#f8fafc",
        overflowY: "auto",
        padding: "25px 20px",
    },

    loginContainer: {
        width: "90%",
        maxWidth: "390px",
    },

    logoContainer: {
        textAlign: "center",
        marginBottom: "4px",
    },

    logo: {
        height: "70px",
        maxWidth: "220px",
        objectFit: "contain",
    },

    headingContainer: {
        textAlign: "center",
        marginBottom: "22px",
    },

    adminBadge: {
        display: "inline-block",
        padding: "4px 9px",
        borderRadius: "20px",
        background: "#eef2ff",
        border: "1px solid #e0e7ff",
        color: "#4f46e5",
        fontSize: "8px",
        fontWeight: 800,
        letterSpacing: "0.1em",
        marginBottom: "8px",
    },

    heading: {
        fontWeight: 800,
        fontSize: "19px",
        color: "#111827",
        margin: "0 0 5px",
        letterSpacing: "-0.35px",
    },

    subheading: {
        fontSize: "11px",
        color: "#9ca3af",
        lineHeight: 1.5,
        margin: 0,
    },

    /* Form Card */

    formCard: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "23px",
        boxShadow: "0 5px 25px rgba(15,23,42,0.06)",
    },

    formTitle: {
        fontSize: "20px",
        fontWeight: 800,
        color: "#111827",
        margin: "0 0 5px",
        textAlign: "center",
        letterSpacing: "-0.25px",
    },

    formDescription: {
        fontSize: "11px",
        color: "#9ca3af",
        textAlign: "center",
        margin: "0 0 19px",
    },

    inputGroup: {
        marginBottom: "14px",
    },

    label: {
        fontSize: "10px",
        fontWeight: 700,
        color: "#374151",
        letterSpacing: "0.06em",
        display: "block",
        marginBottom: "6px",
    },

    inputWrapper: {
        position: "relative",
    },

    inputIcon: {
        position: "absolute",
        left: "11px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9ca3af",
        display: "flex",
        zIndex: 1,
    },

    input: {
        width: "100%",
        padding: "10px 10px 10px 33px",
        border: "1.5px solid #e5e7eb",
        borderRadius: "8px",
        fontSize: "12px",
        color: "#374151",
        outline: "none",
        background: "#f9fafb",
        transition: "border-color 0.2s, background 0.2s",
    },

    passwordHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "6px",
    },

    forgotPassword: {
        fontSize: "10px",
        color: "#4f46e5",
        fontWeight: 600,
        textDecoration: "none",
    },

    passwordButton: {
        position: "absolute",
        right: "10px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "#9ca3af",
        padding: 0,
        display: "flex",
    },

    rememberContainer: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginBottom: "18px",
    },

    checkbox: {
        accentColor: "#4f46e5",
        width: "13px",
        height: "13px",
        cursor: "pointer",
    },

    rememberLabel: {
        fontSize: "11px",
        color: "#6b7280",
        cursor: "pointer",
    },

    loginButton: {
        width: "100%",
        padding: "11px",
        background:
            "linear-gradient(135deg, #4f46e5, #3730a3)",
        color: "#ffffff",
        border: "none",
        borderRadius: "8px",
        fontSize: "12.5px",
        fontWeight: 700,
        marginBottom: "15px",
        letterSpacing: "0.01em",
        boxShadow:
            "0 4px 14px rgba(79,70,229,0.25)",
        transition:
            "transform 0.2s, box-shadow 0.2s, opacity 0.2s",
    },

    securityNotice: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        color: "#9ca3af",
        fontSize: "9px",
        lineHeight: 1.4,
        textAlign: "center",
    },

    securityNoticeIcon: {
        fontSize: "10px",
    },

    bottomText: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "7px",
        marginTop: "15px",
        color: "#a1a1aa",
        fontSize: "8.5px",
    },
};

export default SuperAdminLogin;

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../../services/authService";
import { saveAuth } from "../../utils/auth";
import { getDashboardRoute } from "../../utils/roleRedirect";
import { initializeWebNotifications } from "../../services/notificationPermission";

import { useTenant } from "../../contexts/TenantContext";

import AlertModal from "./AlertModal";

const Login = () => {
    const navigate = useNavigate();

    const { tenant, loading: tenantLoading } = useTenant();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [modal, setModal] = useState({ open: false, type: "error", title: "", message: "" });

    const [isLoadingVisible, setIsLoadingVisible] = useState(true);
    const [isFadingOut, setIsFadingOut] = useState(false);

    const organizationName = tenant?.organization_name || "ProTrack";
    const logoUrl = tenant?.logo_url || "/protrack-logo.png";
    const primaryColor = tenant?.primary_color || "#8B0000";
    const secondaryColor = tenant?.secondary_color || "#FFFFFF";

    useEffect(() => {
        const token = localStorage.getItem("access");
        const user = JSON.parse(localStorage.getItem("user"));

        if (token && user) {
            navigate(getDashboardRoute(user.role));
        }
    });

    useEffect(() => {
        if (!tenantLoading) {
            setIsFadingOut(true);

            const timer = setTimeout(() => {
                setIsLoadingVisible(false);
            }, 450);

            return () => clearTimeout(timer);
        }
    }, [tenantLoading]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            const response = await loginUser({ username, password });
            saveAuth(response);

            try {
                await initializeWebNotifications();
            } catch (notificationError) {
                console.warn(
                    "Notification initialization failed:",
                    notificationError
                );
            }

            navigate(getDashboardRoute(response.user.role));

        } catch (error) {
            console.log(error);
            setModal({
                open: true,
                type: "error",
                title: "Login Failed",
                message: error.response?.data?.message || "Invalid username or password. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        // TODO: wire up real Google OAuth once the backend endpoint is ready.
        setModal({
            open: true,
            type: "info",
            title: "Coming Soon",
            message: "Google login isn't available yet. Please sign in with your username and password for now.",
        });
    };

    if (isLoadingVisible) {
        return (
            <div
                className="d-flex flex-column justify-content-center align-items-center vh-100"
                style={{
                    backgroundColor: "#ffffff",
                    fontFamily: "'Inter', 'Segoe UI', sans-serif",
                    opacity: isFadingOut ? 0 : 1,
                    transition: "opacity 450ms ease-in-out",
                }}
            >
                {/* Logo */}
                <div
                    className="mb-4"
                    style={{
                        width: "90px",
                        height: "90px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <img
                        src="/protrack-logo.png"
                        alt="ProTrack"
                        style={{
                            width: "250px",
                            height: "250px",
                            objectFit: "contain",
                        }}
                    />
                </div>

                {/* Spinner */}
                <div
                    style={{
                        width: "36px",
                        height: "36px",
                        border: "3px solid #eeeeee",
                        borderTop: "3px solid #8B0000",
                        borderRadius: "50%",
                        animation: "protrack-spin 0.8s linear infinite",
                    }}
                />

                {/* Loading text */}
                <div
                    className="mt-3"
                    style={{
                        fontSize: "17px",
                        fontWeight: 500,
                        color: "#555",
                    }}
                >
                    Loading ProTrack...
                </div>

                <div
                    className="mt-1"
                    style={{
                        fontSize: "14px",
                        color: "#999",
                    }}
                >
                    Preparing your workspace
                </div>

                <style>
                    {`
                    @keyframes protrack-spin {
                        from {
                            transform: rotate(0deg);
                        }

                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}
                </style>
            </div>
        );
    }

    return (
        <div style={{ height: "100vh", display: "flex", fontFamily: "'Inter', 'Segoe UI', sans-serif", overflow: "hidden" }}>

            {/* LEFT PANEL - 60% */}
            <div style={{
                flex: "0 0 60%",
                background: `linear-gradient(
                        145deg,
                        ${primaryColor} 0%,
                        color-mix(in srgb, ${primaryColor} 70%, #000) 40%,
                        color-mix(in srgb, ${primaryColor} 35%, #000) 100%
                    )`,
                display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
                padding: "32px 48px", position: "relative", overflow: "hidden",
            }}>
                <div style={{ position: "absolute", top: "-80px", left: "-80px", width: "300px", height: "300px", borderRadius: "50%", background: "rgba(255,255,255,0.03)" }} />
                <div style={{ position: "absolute", bottom: "-70px", right: "-70px", width: "250px", height: "250px", borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />

                <div style={{ textAlign: "center", maxWidth: "480px", zIndex: 1, width: "100%" }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: "50px", padding: "5px 14px", marginBottom: "16px",
                    }}>
                        <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.7)", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                            🔒 Institutional-Grade Security
                        </span>
                    </div>

                    <h1 style={{ fontSize: "32px", fontWeight: 800, color: "#fff", lineHeight: 1.15, marginBottom: "10px", letterSpacing: "-0.5px" }}>
                        Streamlining Institutional<br />
                        <span style={{ color: secondaryColor }}>Procurement</span> Operations
                    </h1>
                    <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", lineHeight: 1.6, marginBottom: "24px" }}>
                        The institutional-grade platform for department heads, BAC members, and procurement staff.
                    </p>

                    {/* Stats */}
                    <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                        {[
                            { value: "2,400+", label: "Active Suppliers" },
                            { value: "₱48M+", label: "Managed Spend" },
                            { value: "99.9%", label: "Uptime" },
                        ].map((stat) => (
                            <div key={stat.label} style={{
                                flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: "10px", padding: "10px 8px", textAlign: "center",
                            }}>
                                <div style={{ fontSize: "16px", fontWeight: 800, color: "#fff", marginBottom: "2px" }}>{stat.value}</div>
                                <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", fontWeight: 500 }}>{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Dashboard Card */}
                    <div style={{
                        background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "16px", padding: "18px", textAlign: "left",
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.55)", fontWeight: 600 }}>Total Spend for Institution</span>
                            <span style={{
                                fontSize: "9px", color: "#4ade80", background: "rgba(74,222,128,0.12)",
                                border: "1px solid rgba(74,222,128,0.2)", borderRadius: "20px", padding: "2px 7px", fontWeight: 600,
                            }}>↑ 12.4%</span>
                        </div>
                        <div style={{ fontSize: "22px", fontWeight: 800, color: "#fff", marginBottom: "14px" }}>₱ 4,820,500</div>

                        <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "48px", marginBottom: "14px" }}>
                            {[35, 55, 42, 68, 45, 78, 58, 88, 52, 72, 65, 95].map((h, i) => (
                                <div key={i} style={{
                                    flex: 1, height: `${h}%`,
                                    background: i === 11 ? secondaryColor : "rgba(255,255,255,0.18)",
                                    borderRadius: "3px 3px 0 0",
                                }} />
                            ))}
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                            {[
                                { label: "Purchase Requests Filed", val: "124" },
                                { label: "Savings Achieved", val: "₱320K" },
                                { label: "Pending Approvals", val: "3" },
                            ].map((item) => (
                                <div key={item.label} style={{
                                    flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)",
                                    borderRadius: "8px", padding: "8px 6px", textAlign: "center",
                                }}>
                                    <div style={{ fontSize: "12px", fontWeight: 700, color: "#fff", marginBottom: "2px" }}>{item.val}</div>
                                    <div style={{ fontSize: "8.5px", color: "rgba(255,255,255,0.45)", lineHeight: 1.3 }}>{item.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL - 40% */}
            <div style={{
                flex: "0 0 40%", display: "flex", flexDirection: "column",
                justifyContent: "center", alignItems: "center",
                background: "#fafafa", overflow: "hidden",
            }}>
                <div style={{ width: "90%", maxWidth: "380px" }}>

                    {/* Logo */}
                    <div style={{ textAlign: "center", marginBottom: "4px" }}>
                        <img src={logoUrl} alt={organizationName} style={{ height: "75px", objectFit: "contain" }} />
                    </div>

                    {/* Heading */}
                    <div style={{ textAlign: "center", marginBottom: "18px" }}>
                        <h2 style={{ fontWeight: 800, fontSize: "18px", color: "#111827", marginBottom: "4px", letterSpacing: "-0.3px" }}>
                            {organizationName}
                        </h2>
                        <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.5 }}>
                            Institutional Procurement Portal
                        </p>
                    </div>

                    {/* Form Card */}
                    <div style={{
                        background: "#fff", border: "1px solid #e5e7eb",
                        borderRadius: "16px", padding: "32px 28px",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}>
                        {/* Heading */}
                        <h2 style={{
                            fontWeight: 800, fontSize: "24px", color: "#111827",
                            textAlign: "center", marginBottom: "22px", letterSpacing: "-0.3px",
                        }}>
                            Login
                        </h2>

                        <form onSubmit={handleSubmit}>

                            {/* Username */}
                            <div style={{ marginBottom: "14px" }}>
                                <label style={{ fontSize: "10px", fontWeight: 700, color: "#374151", letterSpacing: "0.07em", display: "block", marginBottom: "6px" }}>
                                    Username
                                </label>
                                <div style={{ position: "relative" }}>
                                    <span style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#9ca3af", display: "flex" }}>
                                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="Enter your username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                        style={{
                                            width: "100%", padding: "9px 10px 9px 32px",
                                            border: "1.5px solid #e5e7eb", borderRadius: "8px",
                                            fontSize: "12px", color: "#374151", outline: "none",
                                            boxSizing: "border-box", background: "#f9fafb",
                                        }}
                                        onFocus={e => e.target.style.borderColor = primaryColor}
                                        onBlur={e => e.target.style.borderColor = "#e5e7eb"}
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div style={{ marginBottom: "10px" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                                    <label style={{ fontSize: "10px", fontWeight: 700, color: "#374151", letterSpacing: "0.07em" }}>
                                        Password
                                    </label>
                                    <Link to="/forgot-password" style={{ fontSize: "11px", color: primaryColor, fontWeight: 600, textDecoration: "none" }}>
                                        Forgot Password?
                                    </Link>
                                </div>
                                <div style={{ position: "relative" }}>
                                    <span style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#9ca3af", display: "flex" }}>
                                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </span>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        style={{
                                            width: "100%", padding: "9px 34px 9px 32px",
                                            border: "1.5px solid #e5e7eb", borderRadius: "8px",
                                            fontSize: "12px", color: "#374151", outline: "none",
                                            boxSizing: "border-box", background: "#f9fafb",
                                        }}
                                        onFocus={e => e.target.style.borderColor = primaryColor}
                                        onBlur={e => e.target.style.borderColor = "#e5e7eb"}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)",
                                            background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0, display: "flex",
                                        }}
                                    >
                                        {showPassword ? (
                                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                            </svg>
                                        ) : (
                                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Remember Me */}
                            <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "18px" }}>
                                <input type="checkbox" id="remember" style={{ accentColor: primaryColor, width: "13px", height: "13px", cursor: "pointer" }} />
                                <label htmlFor="remember" style={{ fontSize: "12px", color: "#6b7280", cursor: "pointer" }}>Keep me logged in</label>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: "100%", padding: "11px",
                                    background: loading
                                        ? `color-mix(in srgb, ${primaryColor} 55%, #ffffff)`
                                        : primaryColor,
                                    color: "#fff", border: "none", borderRadius: "8px",
                                    fontSize: "13px", fontWeight: 700,
                                    cursor: loading ? "not-allowed" : "pointer",
                                    letterSpacing: "0.02em",
                                    boxShadow: `0 4px 14px color-mix(in srgb, ${primaryColor} 35%, transparent)`, opacity: loading ? 0.8 : 1,
                                    transition: "opacity 0.2s",
                                    marginBottom: "20px"
                                }}
                                onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.9"; }}
                                onMouseLeave={e => { if (!loading) e.currentTarget.style.opacity = "1"; }}
                            >
                                {loading ? "Please wait..." : "Log In"}
                            </button>
                        </form>

                        {/* Divider */}
                        {/* <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "20px 0" }}>
                            <div style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
                            <span style={{ fontSize: "10px", color: "#9ca3af", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                                Or login with
                            </span>
                            <div style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
                        </div> */}

                        {/* Google Login */}
                        {/* <button
                            type="button"
                            onClick={handleGoogleLogin}
                            style={{
                                width: "100%", padding: "10px", display: "flex", alignItems: "center",
                                justifyContent: "center", gap: "10px",
                                background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: "8px",
                                fontSize: "13px", fontWeight: 600, color: "#374151", cursor: "pointer",
                                marginBottom: "20px", transition: "background 0.15s",
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                            onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47c-.28 1.5-1.13 2.78-2.4 3.63v3.02h3.88c2.27-2.09 3.57-5.17 3.57-8.84z" />
                                <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.02c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z" />
                                <path fill="#FBBC05" d="M5.27 14.27a7.2 7.2 0 010-4.54V6.62H1.27a12 12 0 000 10.76l4-3.11z" />
                                <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4 3.11C6.22 6.88 8.87 4.77 12 4.77z" />
                            </svg>
                            Continue with Google
                        </button> */}

                        {/* Supplier Login */}
                        <div style={{ textAlign: "center" }}>
                            <button
                                type="button"
                                onClick={() => navigate("/supplier/login")}
                                style={{
                                    background: "none", border: "none", cursor: "pointer",
                                    fontSize: "12px", color: "#9ca3af", fontWeight: 600, padding: 0,
                                }}
                            >
                                Supplier Login
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <AlertModal
                isOpen={modal.open}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                onClose={() => setModal(m => ({ ...m, open: false }))}
            />
        </div>
    );
};

export default Login;
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../../../services/authService";
import { saveAuth } from "../../../utils/auth";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [showPortalMenu, setShowPortalMenu] = useState(false);
    const portalMenuRef = useRef(null);

    const navigate = useNavigate();

    useEffect(() => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("user");
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (portalMenuRef.current && !portalMenuRef.current.contains(e.target)) {
                setShowPortalMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {

            setLoading(true)

            const response = await loginUser({
                username,
                password,
            });

            saveAuth(response);
            navigate("/tenantadmin/dashboard");
        } catch (error) {
            console.log(error);
            const message = error.response?.data?.message || error.response?.data?.detail || error.message || "Login failed";
            alert(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ height: "100vh", display: "flex", fontFamily: "'Inter', 'Segoe UI', sans-serif", overflow: "hidden" }}>

            {/* LEFT PANEL - 60% */}
            <div style={{
                flex: "0 0 60%",
                background: "linear-gradient(145deg, #7a0000 0%, #4a0000 40%, #1a0000 100%)",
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
                        Full Control Over Your<br />
                        <span style={{ color: "#ff6b6b" }}>Procurement</span> Operations
                    </h1>
                    <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", lineHeight: 1.6, marginBottom: "24px" }}>
                        The institutional-grade platform for procurement administrators managing suppliers, purchase orders, and compliance.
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
                            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.55)", fontWeight: 600 }}>Total Spend for Company</span>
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
                                    background: i === 11 ? "linear-gradient(to top, #ef4444, #ff6b6b)" : "rgba(255,255,255,0.18)",
                                    borderRadius: "3px 3px 0 0",
                                }} />
                            ))}
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                            {[
                                { label: "Number of Active Suppliers", val: "124" },
                                { label: "Savings Achieved", val: "₱320K" },
                                { label: "Risk Alerts", val: "3" },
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
                        <img src="/protrack-logo.png" alt="ProTrack" style={{ height: "75px", objectFit: "contain" }} />
                    </div>

                    {/* Heading */}
                    <div style={{ textAlign: "center", marginBottom: "25px" }}>
                        <h2 style={{ fontWeight: 800, fontSize: "18px", color: "#111827", marginBottom: "4px", letterSpacing: "-0.3px" }}>
                            Institutional Procurement Portal
                        </h2>
                        <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.5 }}>
                            Secure access for authorized institutional administrators.
                        </p>
                    </div>

                    {/* Form Card */}
                    <div style={{
                        background: "#fff", border: "1px solid #e5e7eb",
                        borderRadius: "16px", padding: "22px",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}>
                        <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#111827", marginBottom: "14px", letterSpacing: "-0.2px", textAlign: "center" }}>
                            Admin Login
                        </h3>

                        <form onSubmit={handleSubmit}>
                            {/* Username */}
                            <div style={{ marginBottom: "14px" }}>
                                <label style={{
                                    fontSize: "10px", fontWeight: 700, color: "#374151",
                                    letterSpacing: "0.07em", display: "block", marginBottom: "6px",
                                }}>Username</label>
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
                                        onFocus={e => e.target.style.borderColor = "#8B0000"}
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
                                    <Link to="/tenantadmin/forgot-password" style={{ fontSize: "11px", color: "#8B0000", fontWeight: 600, textDecoration: "none" }}>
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
                                        onFocus={e => e.target.style.borderColor = "#8B0000"}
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
                                <input type="checkbox" id="remember" style={{ accentColor: "#8B0000", width: "13px", height: "13px", cursor: "pointer" }} />
                                <label htmlFor="remember" style={{ fontSize: "12px", color: "#6b7280", cursor: "pointer" }}>Keep me logged in</label>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: "100%", padding: "11px",
                                    background: loading
                                        ? "linear-gradient(135deg, #b05050, #8a3a3a)"
                                        : "linear-gradient(135deg, #8B0000, #6b0000)",
                                    color: "#fff", border: "none", borderRadius: "8px",
                                    fontSize: "13px", fontWeight: 700,
                                    cursor: loading ? "not-allowed" : "pointer",
                                    marginBottom: "16px", letterSpacing: "0.02em",
                                    boxShadow: "0 4px 14px rgba(139,0,0,0.35)",
                                    opacity: loading ? 0.8 : 1,
                                    transition: "opacity 0.2s",
                                }}
                                onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.9"; }}
                                onMouseLeave={e => { if (!loading) e.currentTarget.style.opacity = "1"; }}
                            >
                                {loading ? "Please wait..." : "Log In"}
                            </button>
                        </form>

                        {/* Divider */}
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                            <hr style={{ flex: 1, border: "none", borderTop: "1px solid #f0f0f0" }} />
                            <span style={{ fontSize: "10px", color: "#c4c4c4", fontWeight: 600, letterSpacing: "0.05em", whiteSpace: "nowrap" }}>OR LOGIN WITH</span>
                            <hr style={{ flex: 1, border: "none", borderTop: "1px solid #f0f0f0" }} />
                        </div>

                        {/* Google Button */}
                        <button
                            type="button"
                            style={{
                                width: "100%", padding: "9px", background: "#fff", color: "#374151",
                                border: "1.5px solid #e5e7eb", borderRadius: "8px", fontSize: "12px",
                                fontWeight: 600, cursor: "pointer", display: "flex",
                                alignItems: "center", justifyContent: "center", gap: "7px",
                                marginBottom: "14px",
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#f9fafb"; e.currentTarget.style.borderColor = "#d1d5db"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e5e7eb"; }}
                        >
                            <svg width="16" height="16" viewBox="0 0 48 48">
                                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                            </svg>
                            Continue with Google
                        </button>

                        {/* Footer Links */}
                        <div ref={portalMenuRef} style={{ textAlign: "center", marginTop: "8px", position: "relative" }}>
                            <button
                                type="button"
                                onClick={() => setShowPortalMenu(!showPortalMenu)}
                                style={{
                                    display: "inline-flex", alignItems: "center", gap: "5px",
                                    fontSize: "12px", color: "#9ca3af", fontWeight: 500,
                                    background: "none", border: "none", cursor: "pointer", padding: "4px 0",
                                }}
                            >
                                Looking for a different portal?
                                <svg
                                    width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                                    style={{
                                        transform: showPortalMenu ? "rotate(180deg)" : "rotate(0deg)",
                                        transition: "transform 0.2s",
                                    }}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {showPortalMenu && (
                                <div style={{
                                    position: "absolute", top: "calc(100% + 6px)", left: "50%",
                                    transform: "translateX(-50%)", width: "180px",
                                    background: "#fff", border: "1px solid #e5e7eb", borderRadius: "10px",
                                    boxShadow: "0 8px 24px rgba(0,0,0,0.1)", overflow: "hidden", zIndex: 10,
                                }}>
                                    <Link
                                        to="/supplier/login"
                                        onClick={() => setShowPortalMenu(false)}
                                        style={{
                                            display: "block", padding: "10px 14px", fontSize: "12px",
                                            color: "#374151", fontWeight: 600, textDecoration: "none",
                                            textAlign: "center",
                                            borderBottom: "1px solid #f3f4f6",
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                                        onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                                    >
                                        Supplier Login
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowPortalMenu(false);
                                            alert("Department Login page coming soon.");
                                        }}
                                        style={{
                                            display: "block", width: "100%", textAlign: "center",
                                            padding: "10px 14px", fontSize: "12px", color: "#374151",
                                            fontWeight: 600, background: "none", border: "none", cursor: "pointer",
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                                        onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                                    >
                                        Department Login
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
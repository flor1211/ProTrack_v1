import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { resetPassword } from "../../services/authService";
import AlertModal from "./AlertModal";

const ResetPassword = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email;
    const code = location.state?.code;

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState({ open: false, type: "error", title: "", message: "" });

    useEffect(() => {
        if (!email || !code) {
            navigate("/forgot-password", { replace: true });
        }
    }, [email, code, navigate]);


    const meetsLength = password.length >= 8;
    const meetsNumber = /\d/.test(password);
    const meetsSpecial = /[^a-zA-Z0-9]/.test(password);
    const meetsAllRequirements = meetsLength && meetsNumber && meetsSpecial;

    const strength = [meetsLength, meetsNumber, meetsSpecial, password.length >= 12].filter(Boolean).length;

    const strengthColor = ["#ef4444", "#f97316", "#eab308", "#22c55e"][strength - 1] || "#e5e7eb";

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email || !code) {
            setModal({
                open: true,
                type: "error",
                title: "Session Expired",
                message: "Please request a new reset code and try again.",
            });
            navigate("/forgot-password", { replace: true });
            return;
        }

        if (!password || !confirmPassword) {
            setModal({
                open: true,
                type: "error",
                title: "Missing Information",
                message: "Please fill in both password fields to continue.",
            });
            return;
        }

        if (!meetsAllRequirements) {
            setModal({
                open: true,
                type: "error",
                title: "Password Doesn't Meet Requirements",
                message: "Your password must be at least 8 characters, include a number, and include a special character.",
            });
            return;
        }

        if (password !== confirmPassword) {
            setModal({
                open: true,
                type: "error",
                title: "Passwords Don't Match",
                message: "The passwords you entered don't match. Please re-enter and try again.",
            });
            return;
        }

        try {
            setLoading(true);

            await resetPassword({
                email,
                code,
                password,
                confirm_password: confirmPassword,
            });

            navigate("/password-reset-success", { replace: true });
        } catch (error) {
            const responseData = error.response?.data;
            const backendMessage =
                responseData?.message ||
                responseData?.detail ||
                (typeof responseData === "string" ? responseData : null) ||
                (responseData && typeof responseData === "object"
                    ? Object.values(responseData)
                        .flat()
                        .find((value) => typeof value === "string")
                    : null);

            setModal({
                open: true,
                type: "error",
                title: "Reset Failed",
                message:
                    backendMessage ||
                    "We couldn't reset your password. The code may be invalid or expired. Please try again.",
            });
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
                        Streamlining Institutional<br />
                        <span style={{ color: "#ff6b6b" }}>Procurement</span> Operations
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
                                    background: i === 11 ? "linear-gradient(to top, #ef4444, #ff6b6b)" : "rgba(255,255,255,0.18)",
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
                        <img src="/protrack-logo.png" alt="ProTrack" style={{ height: "75px", objectFit: "contain" }} />
                    </div>

                    {/* Form Card */}
                    <div style={{
                        background: "#fff", border: "1px solid #e5e7eb",
                        borderRadius: "16px", padding: "32px 28px",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}>
                        {/* Heading */}
                        <div style={{ textAlign: "center", marginBottom: "20px" }}>
                            <h2 style={{ fontWeight: 800, fontSize: "20px", color: "#111827", marginBottom: "4px", letterSpacing: "-0.3px" }}>
                                Reset Password
                            </h2>
                            <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.5 }}>
                                Create a new password for your account.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* New Password */}
                            <div style={{ marginBottom: "10px" }}>
                                <label style={{
                                    fontSize: "10px", fontWeight: 700, color: "#374151",
                                    letterSpacing: "0.07em", display: "block", marginBottom: "6px",
                                }}>New Password</label>
                                <div style={{ position: "relative" }}>
                                    <input
                                        type={showNew ? "text" : "password"}
                                        placeholder="Enter new password"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        required
                                        style={{
                                            width: "100%", padding: "9px 34px 9px 12px",
                                            border: "1.5px solid #e5e7eb",
                                            borderRadius: "8px", fontSize: "12px", color: "#374151", outline: "none",
                                            boxSizing: "border-box", background: "#f9fafb",
                                        }}
                                        onFocus={e => e.target.style.borderColor = "#8B0000"}
                                        onBlur={e => e.target.style.borderColor = "#e5e7eb"}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNew(!showNew)}
                                        style={{
                                            position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)",
                                            background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0, display: "flex",
                                        }}
                                    >
                                        {showNew ? (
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

                                {/* Strength Bar */}
                                {password && (
                                    <div style={{ display: "flex", gap: "4px", marginTop: "8px" }}>
                                        {[0, 1, 2, 3].map(i => (
                                            <div key={i} style={{
                                                flex: 1, height: "3px", borderRadius: "2px",
                                                background: i < strength ? strengthColor : "#e5e7eb",
                                                transition: "background 0.3s",
                                            }} />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Requirements Box */}
                            <div style={{
                                background: "#f8fafc", border: "1px solid #e2e8f0",
                                borderRadius: "10px", padding: "12px 14px", marginBottom: "14px",
                            }}>
                                <p style={{ fontSize: "10px", fontWeight: 700, color: "#374151", letterSpacing: "0.07em", textTransform: "uppercase", margin: "0 0 8px 0" }}>
                                    Requirements
                                </p>
                                {[
                                    { label: "At least 8 characters", met: meetsLength },
                                    { label: "Contains at least 1 number", met: meetsNumber },
                                    { label: "Contains 1 special character", met: meetsSpecial },
                                ].map(req => (
                                    <div key={req.label} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                                        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke={req.met ? "#fff" : "#9ca3af"}
                                            style={{
                                                flexShrink: 0,
                                                background: req.met ? "#8B0000" : "transparent",
                                                borderRadius: "50%",
                                                border: req.met ? "none" : "1.5px solid #d1d5db",
                                                padding: req.met ? "2px" : "0",
                                                transition: "all 0.2s",
                                            }}>
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span style={{ fontSize: "11px", color: req.met ? "#374151" : "#9ca3af", transition: "color 0.2s" }}>{req.label}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Confirm Password */}
                            <div style={{ marginBottom: "18px" }}>
                                <label style={{
                                    fontSize: "10px", fontWeight: 700, color: "#374151",
                                    letterSpacing: "0.07em", display: "block", marginBottom: "6px",
                                }}>Confirm New Password</label>
                                <div style={{ position: "relative" }}>
                                    <input
                                        type={showConfirm ? "text" : "password"}
                                        placeholder="Re-enter new password"
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        required
                                        style={{
                                            width: "100%", padding: "9px 34px 9px 12px",
                                            border: `1.5px solid ${confirmPassword && confirmPassword !== password ? "#ef4444" : "#e5e7eb"}`,
                                            borderRadius: "8px", fontSize: "12px", color: "#374151", outline: "none",
                                            boxSizing: "border-box", background: "#f9fafb",
                                        }}
                                        onFocus={e => e.target.style.borderColor = confirmPassword && confirmPassword !== password ? "#ef4444" : "#8B0000"}
                                        onBlur={e => e.target.style.borderColor = confirmPassword && confirmPassword !== password ? "#ef4444" : "#e5e7eb"}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        style={{
                                            position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)",
                                            background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0, display: "flex",
                                        }}
                                    >
                                        {showConfirm ? (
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
                                {confirmPassword && confirmPassword !== password && (
                                    <p style={{ fontSize: "11px", color: "#ef4444", marginTop: "4px", marginBottom: 0 }}>Passwords do not match.</p>
                                )}
                            </div>

                            {/* Reset Button */}
                            <button
                                type="submit"
                                disabled={loading || !meetsAllRequirements || password !== confirmPassword}
                                style={{
                                    width: "100%", padding: "11px",
                                    background: (loading || !meetsAllRequirements || password !== confirmPassword)
                                        ? "linear-gradient(135deg, #b05050, #8a3a3a)"
                                        : "linear-gradient(135deg, #8B0000, #6b0000)",
                                    color: "#fff", border: "none", borderRadius: "8px",
                                    fontSize: "13px", fontWeight: 700,
                                    cursor: (loading || !meetsAllRequirements || password !== confirmPassword) ? "not-allowed" : "pointer",
                                    marginBottom: "14px", letterSpacing: "0.02em",
                                    boxShadow: "0 4px 14px rgba(139,0,0,0.35)",
                                    opacity: (loading || !meetsAllRequirements || password !== confirmPassword) ? 0.8 : 1,
                                }}
                                onMouseEnter={e => { if (!loading && meetsAllRequirements && password === confirmPassword) e.currentTarget.style.opacity = "0.9"; }}
                                onMouseLeave={e => { if (!loading && meetsAllRequirements && password === confirmPassword) e.currentTarget.style.opacity = "1"; }}
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </button>

                            {/* Back to Login */}
                            <div style={{ textAlign: "center" }}>
                                <Link to="/login" style={{ fontSize: "12px", color: "#8B0000", fontWeight: 600, textDecoration: "none" }}>
                                    Back to Login
                                </Link>
                            </div>
                        </form>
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

export default ResetPassword;
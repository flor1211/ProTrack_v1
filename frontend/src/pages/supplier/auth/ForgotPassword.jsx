import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supplierforgotPassword, verifyCode } from "../../../services/authService"

const SupplierForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const code = otp.join("");

    const [sent, setSent] = useState(false);
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);


    const handleSubmit = async (e) => {
        e?.preventDefault();

        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            alert("Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);

            await supplierforgotPassword({
                email: email.trim(),
            });

            setOtp(["", "", "", "", "", ""]);
            setSent(true);
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "We couldn't process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };


    const handleVerify = async () => {
        try {
            setLoading(true);

            const res = await verifyCode({
                email,
                code,
            });

            if (res.success) {
                navigate("/supplier/reset-password", {
                    state: { email, code }
                });
            }

        } catch (error) {
            alert(error.response?.data?.message || "Invalid code");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ height: "100vh", display: "flex", fontFamily: "'Inter', 'Segoe UI', sans-serif", overflow: "hidden" }}>

            {/* LEFT PANEL - 60% (same as login) */}
            <div style={{
                flex: "0 0 60%",
                background: "linear-gradient(145deg, var(--brand-primary), var(--brand-primary-hover))",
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

                    <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--brand-primary-foreground)", lineHeight: 1.15, marginBottom: "10px", letterSpacing: "-0.5px" }}>
                        Empowering Global<br />
                        <span style={{ color: "var(--brand-primary-soft)" }}>Suppliers</span> & Partners
                    </h1>
                    <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", lineHeight: 1.6, marginBottom: "24px" }}>
                        The institutional-grade platform for modern procurement professionals and verified suppliers.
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
                                <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--brand-primary-foreground)", marginBottom: "2px" }}>{stat.value}</div>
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
                        <div style={{ fontSize: "22px", fontWeight: 800, color: "var(--brand-primary-foreground)", marginBottom: "14px" }}>₱ 4,820,500</div>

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
                                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--brand-primary-foreground)", marginBottom: "2px" }}>{item.val}</div>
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
                    <div style={{ textAlign: "center", marginBottom: "18px" }}>
                        <h2 style={{ fontWeight: 800, fontSize: "18px", color: "#111827", marginBottom: "4px", letterSpacing: "-0.3px" }}>
                            Institutional Procurement Portal
                        </h2>
                        <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.5 }}>
                            Secure access for registered suppliers and institutions.
                        </p>
                    </div>

                    {/* Form Card */}
                    <div style={{
                        background: "#fff", border: "1px solid #e5e7eb",
                        borderRadius: "16px", padding: "22px",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}>
                        {!sent ? (
                            <>
                                {/* Title */}
                                <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#111827", marginTop: "8px", marginBottom: "6px", letterSpacing: "-0.2px", textAlign: "center" }}>
                                    Forgot Password?
                                </h3>
                                <p style={{ fontSize: "12px", color: "#9ca3af", textAlign: "center", lineHeight: 1.6, marginBottom: "20px" }}>
                                    Enter the email address associated with your account and we'll send you a 6-digit code to reset your password.
                                </p>

                                {/* Email */}
                                <div style={{ marginBottom: "18px" }}>
                                    <label style={{
                                        fontSize: "10px", fontWeight: 700, color: "#374151",
                                        letterSpacing: "0.07em", display: "block", marginBottom: "6px",
                                    }}>Email Address</label>
                                    <div style={{ position: "relative" }}>
                                        <span style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#9ca3af", display: "flex" }}>
                                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        </span>
                                        <input
                                            type="email"
                                            placeholder="procurement.supplier@gmail.com"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            style={{
                                                width: "100%", padding: "9px 10px 9px 32px",
                                                border: "1.5px solid #e5e7eb", borderRadius: "8px",
                                                fontSize: "12px", color: "#374151", outline: "none",
                                                boxSizing: "border-box", background: "#f9fafb",
                                            }}
                                            onFocus={e => e.target.style.borderColor = "var(--brand-primary)"}
                                            onBlur={e => e.target.style.borderColor = "#e5e7eb"}
                                        />
                                    </div>
                                </div>

                                {/* Send Button */}
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    style={{
                                        width: "100%", padding: "11px",
                                        background: "linear-gradient(135deg, var(--brand-primary), var(--brand-primary-hover))",
                                        color: "var(--brand-primary-foreground)", border: "none", borderRadius: "8px",
                                        fontSize: "13px", fontWeight: 700, cursor: "pointer",
                                        marginBottom: "14px", letterSpacing: "0.02em",
                                        boxShadow: "0 4px 14px color-mix(in srgb, var(--brand-primary) 35%, transparent)",
                                    }}
                                    onMouseEnter={e => e.target.style.opacity = "0.9"}
                                    onMouseLeave={e => e.target.style.opacity = "1"}
                                >
                                    {loading ? "Sending..." : "Send Reset Code"}
                                </button>

                                {/* Back to Login */}
                                <div style={{ textAlign: "center" }}>
                                    <Link to="/supplier/login" style={{ fontSize: "12px", color: "var(--brand-primary)", fontWeight: 600, textDecoration: "none" }}>
                                        Back to Login
                                    </Link>
                                </div>

                                {/* Info box */}
                                <div style={{
                                    marginTop: "18px", background: "#f8fafc",
                                    border: "1px solid #e2e8f0", borderRadius: "10px",
                                    padding: "12px 14px", display: "flex", gap: "10px", alignItems: "flex-start",
                                }}>
                                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#64748b" style={{ flexShrink: 0, marginTop: "1px" }}>
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    <p style={{ fontSize: "11px", color: "#64748b", lineHeight: 1.5, margin: 0 }}>
                                        If you do not receive an email within 5 minutes, please check your spam folder or contact your procurement administrator.
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Success State */}
                                <div style={{ textAlign: "center", marginBottom: "16px" }}>
                                    <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#111827", marginTop: "8px", marginBottom: "6px" }}>
                                        Check Your Email
                                    </h3>
                                    <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.6, marginBottom: "6px" }}>
                                        We've sent a 6-digit reset code to
                                    </p>
                                    <p style={{ fontSize: "13px", color: "#111827", fontWeight: 700, marginBottom: "20px" }}>
                                        {email || "your email address"}
                                    </p>
                                </div>

                                {/* OTP inputs */}
                                <div style={{ marginBottom: "18px" }}>
                                    <label style={{
                                        fontSize: "10px", fontWeight: 700, color: "#374151",
                                        letterSpacing: "0.07em", display: "block", marginBottom: "10px", textAlign: "center",
                                    }}>Enter 6-Digit Code</label>
                                    <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                                        {[...Array(6)].map((_, index) => (
                                            <input
                                                key={index}
                                                type="text"
                                                maxLength={1}
                                                style={{
                                                    width: "40px", height: "44px",
                                                    border: "1.5px solid #e5e7eb", borderRadius: "8px",
                                                    fontSize: "18px", fontWeight: 700, color: "#111827",
                                                    textAlign: "center", outline: "none", background: "#f9fafb",
                                                    boxSizing: "border-box",
                                                }}
                                                onFocus={e => e.target.style.borderColor = "var(--brand-primary)"}
                                                onBlur={e => e.target.style.borderColor = "#e5e7eb"}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, "");

                                                    const newOtp = [...otp];
                                                    newOtp[index] = value;
                                                    setOtp(newOtp);

                                                    if (value && e.target.nextSibling) {
                                                        e.target.nextSibling.focus();
                                                    }
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Verify Button */}
                                <button
                                    type="button"
                                    onClick={handleVerify}
                                    disabled={loading}
                                    style={{
                                        width: "100%", padding: "11px",
                                        background: "linear-gradient(135deg, var(--brand-primary), var(--brand-primary-hover))",
                                        color: "var(--brand-primary-foreground)", border: "none", borderRadius: "8px",
                                        fontSize: "13px", fontWeight: 700, cursor: "pointer",
                                        marginBottom: "14px", letterSpacing: "0.02em",
                                        boxShadow: "0 4px 14px color-mix(in srgb, var(--brand-primary) 35%, transparent)",
                                    }}
                                    onMouseEnter={e => e.target.style.opacity = "0.9"}
                                    onMouseLeave={e => e.target.style.opacity = "1"}
                                >
                                    {loading ? "Verifying..." : "Verify Code"}
                                </button>

                                {/* Resend */}
                                <div style={{ textAlign: "center", marginBottom: "14px" }}>
                                    <span style={{ fontSize: "12px", color: "#9ca3af" }}>Didn't receive it? </span>
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            try {
                                                setLoading(true);

                                                await supplierforgotPassword({
                                                    email: email.trim(),
                                                });

                                                setOtp(["", "", "", "", "", ""]);
                                                alert("If your account is eligible, a new reset code has been sent.");
                                            } catch (error) {
                                                alert(
                                                    error.response?.data?.message ||
                                                    "We couldn't resend the code. Please try again."
                                                );
                                            } finally {
                                                setLoading(false);
                                            }
                                        }}
                                        style={{ fontSize: "12px", color: "var(--brand-primary)", fontWeight: 600, background: "none", border: "none", cursor: "pointer", padding: 0 }}
                                        disabled={loading}
                                    >
                                        Resend Code
                                    </button>
                                </div>

                                <div style={{ textAlign: "center" }}>
                                    <Link to="/supplier/login" style={{ fontSize: "12px", color: "var(--brand-primary)", fontWeight: 600, textDecoration: "none" }}>
                                        Back to Login
                                    </Link>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupplierForgotPassword;

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPassword, verifyCode } from "../../services/authService";
import AlertModal from "./AlertModal";

const ForgotPassword = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [digits, setDigits] = useState(["", "", "", "", "", ""]);
    const [modal, setModal] = useState({ open: false, type: "error", title: "", message: "" });

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const handleSendCode = async (e) => {
        e.preventDefault();

        if (!emailPattern.test(email)) {
            setModal({
                open: true,
                type: "error",
                title: "Invalid Email",
                message: "Please enter a valid email address to continue.",
            });
            return;
        }

        try {
            setLoading(true);

            // TEMPORARY: backend for this endpoint isn't ready yet, so we skip
            // the real call and just simulate success. Once the backend works,
            // delete the mock block below and uncomment the real call.
            // ---- MOCK START ----
            await new Promise((resolve) => setTimeout(resolve, 600));
            // ---- MOCK END ----

            // await forgotPassword({ email });

            setSent(true);
        } catch (error) {
            setModal({
                open: true,
                type: "error",
                title: "Something Went Wrong",
                message: error.response?.data?.message || "We couldn't send the reset code. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDigitChange = (index, value) => {
        if (!/^[0-9]?$/.test(value)) return;

        const next = [...digits];
        next[index] = value;
        setDigits(next);

        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleDigitKeyDown = (index, e) => {
        if (e.key === "Backspace" && !digits[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleVerify = async () => {
        const code = digits.join("");

        if (code.length !== 6) {
            setModal({
                open: true,
                type: "error",
                title: "Incomplete Code",
                message: "Please enter the full 6-digit code sent to your email.",
            });
            return;
        }

        try {
            setVerifying(true);

            // TEMPORARY: backend for this endpoint isn't ready yet, so we skip
            // the real call and just simulate success. Once the backend works,
            // delete the mock block below and uncomment the real call.
            // ---- MOCK START ----
            await new Promise((resolve) => setTimeout(resolve, 600));
            // ---- MOCK END ----

            // await verifyCode({ email, code });

            navigate("/reset-password", { state: { email, code } });
        } catch (error) {
            setModal({
                open: true,
                type: "error",
                title: "Verification Failed",
                message: error.response?.data?.message || "That code is invalid or has expired.",
            });
        } finally {
            setVerifying(false);
        }
    };

    const handleResend = async () => {
        setDigits(["", "", "", "", "", ""]);

        try {
            setLoading(true);

            // TEMPORARY: mocked, see handleSendCode above.
            // ---- MOCK START ----
            await new Promise((resolve) => setTimeout(resolve, 600));
            // ---- MOCK END ----

            // await forgotPassword({ email });
        } catch (error) {
            setModal({
                open: true,
                type: "error",
                title: "Something Went Wrong",
                message: error.response?.data?.message || "We couldn't resend the code. Please try again.",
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

                    {/* Heading */}
                    <div style={{ textAlign: "center", marginBottom: "18px" }}>
                        <h2 style={{ fontWeight: 800, fontSize: "18px", color: "#111827", marginBottom: "4px", letterSpacing: "-0.3px" }}>
                            Institutional Procurement Portal
                        </h2>
                        <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.5 }}>
                            Secure access for registered institutional accounts.
                        </p>
                    </div>

                    {/* Form Card */}
                    <div style={{
                        background: "#fff", border: "1px solid #e5e7eb",
                        borderRadius: "16px", padding: "32px 28px",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}>
                        {!sent ? (
                            <>
                                {/* Email Step */}
                                <div style={{ textAlign: "center", marginBottom: "16px" }}>
                                    <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#111827", marginBottom: "6px" }}>
                                        Forgot Password
                                    </h3>
                                    <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.6, margin: 0 }}>
                                        Enter your registered email and we'll send you a 6-digit reset code.
                                    </p>
                                </div>

                                <form onSubmit={handleSendCode} noValidate>
                                    <div style={{ marginBottom: "18px" }}>
                                        <label style={{ fontSize: "10px", fontWeight: 700, color: "#374151", letterSpacing: "0.07em", display: "block", marginBottom: "6px" }}>
                                            Email Address
                                        </label>
                                        <div style={{ position: "relative" }}>
                                            <span style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#9ca3af", display: "flex" }}>
                                                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                            </span>
                                            <input
                                                type="email"
                                                placeholder="you@institution.gov.ph"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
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

                                    {/* Send Button */}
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
                                            marginBottom: "14px", letterSpacing: "0.02em",
                                            boxShadow: "0 4px 14px rgba(139,0,0,0.35)",
                                            opacity: loading ? 0.8 : 1,
                                        }}
                                        onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.9"; }}
                                        onMouseLeave={e => { if (!loading) e.currentTarget.style.opacity = "1"; }}
                                    >
                                        {loading ? "Sending..." : "Send Reset Code"}
                                    </button>

                                    {/* Back to Login */}
                                    <div style={{ textAlign: "center" }}>
                                        <Link to="/login" style={{ fontSize: "12px", color: "#8B0000", fontWeight: 600, textDecoration: "none" }}>
                                            Back to Login
                                        </Link>
                                    </div>
                                </form>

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
                                        If you do not receive an email within 5 minutes, please check your spam folder or contact your system administrator.
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* OTP Verification Step */}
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
                                        {digits.map((digit, i) => (
                                            <input
                                                key={i}
                                                id={`otp-${i}`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={1}
                                                value={digit}
                                                style={{
                                                    width: "40px", height: "44px",
                                                    border: "1.5px solid #e5e7eb", borderRadius: "8px",
                                                    fontSize: "18px", fontWeight: 700, color: "#111827",
                                                    textAlign: "center", outline: "none", background: "#f9fafb",
                                                    boxSizing: "border-box",
                                                }}
                                                onFocus={e => e.target.style.borderColor = "#8B0000"}
                                                onBlur={e => e.target.style.borderColor = "#e5e7eb"}
                                                onChange={e => handleDigitChange(i, e.target.value)}
                                                onKeyDown={e => handleDigitKeyDown(i, e)}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Verify Button */}
                                <button
                                    type="button"
                                    disabled={verifying}
                                    onClick={handleVerify}
                                    style={{
                                        width: "100%", padding: "11px",
                                        background: verifying
                                            ? "linear-gradient(135deg, #b05050, #8a3a3a)"
                                            : "linear-gradient(135deg, #8B0000, #6b0000)",
                                        color: "#fff", border: "none", borderRadius: "8px",
                                        fontSize: "13px", fontWeight: 700,
                                        cursor: verifying ? "not-allowed" : "pointer",
                                        marginBottom: "14px", letterSpacing: "0.02em",
                                        boxShadow: "0 4px 14px rgba(139,0,0,0.35)",
                                        opacity: verifying ? 0.8 : 1,
                                    }}
                                    onMouseEnter={e => { if (!verifying) e.currentTarget.style.opacity = "0.9"; }}
                                    onMouseLeave={e => { if (!verifying) e.currentTarget.style.opacity = "1"; }}
                                >
                                    {verifying ? "Verifying..." : "Verify Code"}
                                </button>

                                {/* Resend */}
                                <div style={{ textAlign: "center", marginBottom: "14px" }}>
                                    <span style={{ fontSize: "12px", color: "#9ca3af" }}>Didn't receive it? </span>
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        disabled={loading}
                                        style={{ fontSize: "12px", color: "#8B0000", fontWeight: 600, background: "none", border: "none", cursor: loading ? "not-allowed" : "pointer", padding: 0 }}
                                    >
                                        {loading ? "Resending..." : "Resend Code"}
                                    </button>
                                </div>

                                <div style={{ textAlign: "center" }}>
                                    <Link to="/login" style={{ fontSize: "12px", color: "#8B0000", fontWeight: 600, textDecoration: "none" }}>
                                        Back to Login
                                    </Link>
                                </div>
                            </>
                        )}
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

export default ForgotPassword;
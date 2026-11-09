import { Link } from "react-router-dom";

const PasswordResetSuccess = () => {
    return (
        <div style={{ height: "100vh", display: "flex", fontFamily: "'Inter', 'Segoe UI', sans-serif", overflow: "hidden" }}>

            {/* LEFT PANEL - 60% */}
            <div style={{
                flex: "0 0 60%",
                background: "var(--brand-primary)",
                display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
                padding: "32px 48px", position: "relative", overflow: "hidden",
            }}>
                <div style={{ position: "absolute", top: "-80px", left: "-80px", width: "300px", height: "300px", borderRadius: "50%", background: "rgba(255,255,255,0.03)" }} />
                <div style={{ position: "absolute", bottom: "-70px", right: "-70px", width: "250px", height: "250px", borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />

                <div style={{ textAlign: "center", maxWidth: "480px", zIndex: 1, width: "100%" }}>

                    <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--brand-primary-foreground)", lineHeight: 1.15, marginBottom: "10px", letterSpacing: "-0.5px" }}>
                        Streamlining Institutional<br />
                        <span style={{ color: "var(--brand-primary-foreground)" }}>Procurement</span> Operations
                    </h1>
                    <p style={{ fontSize: "13px", color: "var(--brand-primary-foreground)", lineHeight: 1.6, marginBottom: "24px" }}>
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
                                <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--brand-primary-foreground)", marginBottom: "2px" }}>{stat.value}</div>
                                <div style={{ fontSize: "10px", color: "var(--brand-primary-foreground)", fontWeight: 500 }}>{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Dashboard Card */}
                    <div style={{
                        background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "16px", padding: "18px", textAlign: "left",
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                            <span style={{ fontSize: "11px", color: "var(--brand-primary-foreground)", fontWeight: 600 }}>Total Spend for Institution</span>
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
                                { label: "Purchase Requests Filed", val: "124" },
                                { label: "Savings Achieved", val: "₱320K" },
                                { label: "Pending Approvals", val: "3" },
                            ].map((item) => (
                                <div key={item.label} style={{
                                    flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)",
                                    borderRadius: "8px", padding: "8px 6px", textAlign: "center",
                                }}>
                                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--brand-primary-foreground)", marginBottom: "2px" }}>{item.val}</div>
                                    <div style={{ fontSize: "8.5px", color: "var(--brand-primary-foreground)", lineHeight: 1.3 }}>{item.label}</div>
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
                        textAlign: "center",
                    }}>
                        {/* Success Icon */}
                        <div style={{
                            width: "64px", height: "64px", borderRadius: "50%",
                            background: "var(--status-success)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 20px auto",
                            boxShadow: "0 4px 14px rgba(25,135,84,0.3)",
                        }}>
                            <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="#fff">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>

                        <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#111827", marginBottom: "10px", letterSpacing: "-0.3px", lineHeight: 1.3 }}>
                            Password Successfully Reset
                        </h3>
                        <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: 1.7, marginBottom: "24px" }}>
                            Your password has been updated. You can now use your new password to access your institutional procurement account.
                        </p>

                        {/* Back to Login Button */}
                        <Link
                            to="/login"
                            style={{
                                display: "block", width: "100%", padding: "12px",
                                background: "var(--brand-primary)",
                                color: "var(--brand-primary-foreground)", border: "none", borderRadius: "8px",
                                fontSize: "13px", fontWeight: 700, cursor: "pointer",
                                marginBottom: "20px", letterSpacing: "0.02em",
                                boxShadow: "0 4px 14px var(--brand-primary-border)",
                                textDecoration: "none", boxSizing: "border-box",
                            }}
                        >
                            Back to Login
                        </Link>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default PasswordResetSuccess;

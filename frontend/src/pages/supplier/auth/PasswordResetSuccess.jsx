import { Link } from "react-router-dom";

const SupplierPasswordResetSuccess = () => {
    return (
        <div style={{ height: "100vh", display: "flex", fontFamily: "'Inter', 'Segoe UI', sans-serif", overflow: "hidden" }}>

            {/* LEFT PANEL - 60% */}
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
                        borderRadius: "16px", padding: "32px 28px",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                        textAlign: "center",
                    }}>
                        {/* Success Icon */}
                        <div style={{
                            width: "64px", height: "64px", borderRadius: "50%",
                            background: "linear-gradient(135deg, var(--brand-primary), var(--brand-primary-hover))",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 20px auto",
                            boxShadow: "0 4px 14px color-mix(in srgb, var(--brand-primary) 30%, transparent)",
                        }}>
                            <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="var(--brand-primary-foreground)">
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
                            to="/supplier/login"
                            style={{
                                display: "block", width: "100%", padding: "12px",
                                background: "linear-gradient(135deg, var(--brand-primary), var(--brand-primary-hover))",
                                color: "var(--brand-primary-foreground)", border: "none", borderRadius: "8px",
                                fontSize: "13px", fontWeight: 700, cursor: "pointer",
                                marginBottom: "20px", letterSpacing: "0.02em",
                                boxShadow: "0 4px 14px color-mix(in srgb, var(--brand-primary) 35%, transparent)",
                                textDecoration: "none", boxSizing: "border-box",
                            }}
                        >
                            Back to Login
                        </Link>

                        {/* Divider */}
                        <hr style={{ border: "none", borderTop: "1px solid #f0f0f0", marginBottom: "16px" }} />

                        {/* Security Badge */}
                        <div style={{
                            display: "inline-flex", alignItems: "center", gap: "6px",
                            border: "1px solid #e5e7eb", borderRadius: "50px",
                            padding: "6px 14px", marginBottom: "16px",
                        }}>
                            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="#64748b">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <span style={{ fontSize: "10px", color: "#64748b", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                                Institutional Security Verified
                            </span>
                        </div>

                        {/* Didn't expect this */}
                        <p style={{ fontSize: "12px", color: "#9ca3af", margin: 0 }}>
                            Didn't expect this change?{" "}
                            <a href="mailto:support@protrack.gov.ph" style={{ color: "var(--brand-primary)", fontWeight: 700, textDecoration: "none" }}>
                                Contact Security Support
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupplierPasswordResetSuccess;

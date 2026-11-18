import { useEffect } from "react";

/**
 * Reusable alert modal for auth screens - replaces window.alert() so error /
 * success / info messages match the tenant branding instead of the
 * native browser "localhost says" popup.
 *
 * Usage:
 *   const [modal, setModal] = useState({ open: false, type: "error", title: "", message: "" });
 *   setModal({ open: true, type: "error", title: "Login Failed", message: "Invalid credentials." });
 *   <AlertModal {...modal} onClose={() => setModal(m => ({ ...m, open: false }))} />
 */
const AlertModal = ({ isOpen, type = "error", title, message, onClose }) => {
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const iconBackground = type === "error"
        ? "#dc2626"
        : type === "success"
            ? "#16a34a"
            : "var(--brand-primary)";

    const iconShadow = type === "error"
        ? "0 4px 14px rgba(220,38,38,0.3)"
        : type === "success"
            ? "0 4px 14px rgba(22,163,74,0.3)"
            : "0 4px 14px var(--brand-primary-border)";
    const iconForeground = type === "error" || type === "success"
        ? "#fff"
        : "var(--brand-primary-foreground)";

    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed", inset: 0, background: "rgba(17,24,39,0.55)",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 1000, fontFamily: "'Inter', 'Segoe UI', sans-serif",
                animation: "protrackModalFade 0.15s ease-out", padding: "16px", boxSizing: "border-box",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "#fff", borderRadius: "16px", padding: "30px 26px",
                    width: "100%", maxWidth: "340px", textAlign: "center",
                    boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
                    animation: "protrackModalPop 0.18s ease-out",
                }}
            >
                <div style={{
                    width: "52px", height: "52px", borderRadius: "50%",
                    background: iconBackground,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 16px auto", boxShadow: iconShadow,
                }}>
                    {type === "error" ? (
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke={iconForeground}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18.04A1.5 1.5 0 003.13 20.5h17.74a1.5 1.5 0 001.31-2.46L13.71 3.86a1.5 1.5 0 00-2.42 0z" />
                        </svg>
                    ) : type === "success" ? (
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke={iconForeground}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke={iconForeground}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8h.01M11 12h1v4h1" />
                        </svg>
                    )}
                </div>

                <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#111827", marginBottom: "8px", letterSpacing: "-0.2px" }}>
                    {title}
                </h3>
                <p style={{ fontSize: "13px", color: "#6b7280", lineHeight: 1.6, marginBottom: "22px" }}>
                    {message}
                </p>

                <button
                    onClick={onClose}
                    style={{
                        width: "100%", padding: "10px",
                        background: iconBackground,
                        color: iconForeground, border: "none", borderRadius: "8px",
                        fontSize: "13px", fontWeight: 700, cursor: "pointer", letterSpacing: "0.02em",
                    }}
                >
                    OK
                </button>
            </div>

            <style>{`
                @keyframes protrackModalFade { from { opacity: 0; } to { opacity: 1; } }
                @keyframes protrackModalPop { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            `}</style>
        </div>
    );
};

export default AlertModal;

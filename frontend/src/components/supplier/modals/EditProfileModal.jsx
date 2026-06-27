import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Pencil, Save, Camera } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle =
        variant === "solid"
            ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
            : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: style.border };

    return (
        <button
            type={type}
            style={{ ...style, ...hoverStyle }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

const BUSINESS_TYPES = [
    "Corporation",
    "Sole Proprietorship",
    "Partnership",
    "Cooperative",
    "Non-Government Organization",
];

const SectionLabel = ({ children }) => (
    <div style={{
        display: "flex", alignItems: "center", gap: "8px",
        margin: "18px 0 12px",
    }}>
        <span style={{
            fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em",
            color: CRIMSON, textTransform: "uppercase",
        }}>
            {children}
        </span>
        <div style={{ flex: 1, height: "0.5px", backgroundColor: BORDER }} />
    </div>
);

const FormGroup = ({ label, children, fullWidth }) => (
    <div style={{
        display: "flex", flexDirection: "column", gap: "5px",
        gridColumn: fullWidth ? "1 / -1" : undefined,
    }}>
        <label style={{
            fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em",
            color: MUTED, textTransform: "uppercase",
        }}>
            {label}
        </label>
        {children}
    </div>
);

const inputStyle = {
    height: "38px", borderRadius: "8px",
    border: `1px solid ${BORDER}`, padding: "0 10px",
    fontSize: "14px", color: INK, backgroundColor: "#fff",
    outline: "none", fontFamily, width: "100%", boxSizing: "border-box",
};

const EditProfileModal = ({ onClose, initialData = {} }) => {
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        firstName: initialData.firstName ?? "Roberto",
        lastName: initialData.lastName ?? "Silva",
        email: initialData.email ?? "roberto.silva@abcsupplies.com",
        phone: initialData.phone ?? "+63 (917) 123 4567",
        businessType: initialData.businessType ?? "Corporation",
        philgepsReg: initialData.philgepsReg ?? "2021-098273",
        tin: initialData.tin ?? "008-241-552-000",
        businessAddress: initialData.businessAddress ?? "12th Floor, Trade Center Plaza, Ayala Ave, Makati City, 1226 Philippines",
        primaryContact: initialData.primaryContact ?? "+63 (2) 8888 1234",
        companyName: initialData.companyName ?? "ABC Supplies Co.",
    });

    const [avatarPreview, setAvatarPreview] = useState(initialData.avatarUrl ?? null);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleChange = (field) => (e) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const handleAvatarFile = (f) => {
        if (!f) return;
        const allowed = ["image/jpeg", "image/png", "image/webp"];
        if (!allowed.includes(f.type)) return alert("Only JPG, PNG, WEBP allowed.");
        if (f.size > 5 * 1024 * 1024) return alert("Image must be under 5MB.");
        const url = URL.createObjectURL(f);
        setAvatarPreview(url);
    };

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                onClose();
            }, 1500);
        }, 1500);
    };

    const initials = `${form.firstName?.[0] ?? ""}${form.lastName?.[0] ?? ""}`.toUpperCase();

    const modal = (
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily,
            }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <style>{`
                .edit-profile-scroll::-webkit-scrollbar { width: 0; height: 0; display: none; }
            `}</style>
            <div
                className="edit-profile-scroll"
                style={{
                    backgroundColor: "#fff", borderRadius: "16px",
                    width: "100%", maxWidth: "660px", margin: "0 24px",
                    padding: "28px 32px",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                    maxHeight: "90vh", overflowY: "auto",
                    scrollbarWidth: "none", msOverflowStyle: "none",
                }}
            >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON, display: "flex", alignItems: "center", gap: "8px" }}>
                        <Pencil size={16} />
                        Edit Profile
                    </h2>
                    <button
                        onClick={onClose}
                        style={{
                            background: "none", border: "none", cursor: "pointer",
                            color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 18px" }} />

                {/* Top Card — Avatar + Company Info (wider, photo left, info right) */}
                <div style={{
                    display: "flex", alignItems: "center", gap: "20px",
                    padding: "16px 20px", backgroundColor: "#fff",
                    borderRadius: "12px", border: `0.5px solid ${BORDER}`,
                    marginBottom: "4px",
                }}>
                    {/* Avatar */}
                    <div style={{ position: "relative", flexShrink: 0 }}>
                        <div style={{
                            width: "72px", height: "72px", borderRadius: "12px",
                            backgroundColor: "#fdf0f1",
                            border: "2px solid #eee",
                            overflow: "hidden",
                            display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                                <span style={{ fontSize: "24px", fontWeight: 700, color: CRIMSON }}>{initials}</span>
                            )}
                        </div>
                        <button
                            onClick={() => fileInputRef.current.click()}
                            title="Change photo"
                            style={{
                                position: "absolute", bottom: "-4px", right: "-4px",
                                width: "24px", height: "24px", borderRadius: "50%",
                                backgroundColor: CRIMSON, border: "2px solid #fff",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                cursor: "pointer",
                            }}
                        >
                            <Camera size={11} color="#fff" />
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            style={{ display: "none" }}
                            onChange={(e) => handleAvatarFile(e.target.files[0])}
                        />
                    </div>

                    {/* Company name + rep + badges */}
                    <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: INK }}>{form.companyName}</p>
                        <p style={{ margin: "2px 0 8px", fontSize: "13px", color: MUTED }}>
                            Authorized Representative: <strong style={{ color: INK }}>{form.firstName} {form.lastName}</strong>
                        </p>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            <span style={{
                                display: "inline-flex", alignItems: "center", gap: "4px",
                                fontSize: "11px", fontWeight: 600, color: CRIMSON,
                                backgroundColor: "#fdf0f1", border: `1px solid #e3b3b8`,
                                borderRadius: "20px", padding: "3px 8px",
                            }}>
                                ✓ Verified Supplier
                            </span>
                            <span style={{
                                display: "inline-flex", alignItems: "center", gap: "4px",
                                fontSize: "11px", fontWeight: 600, color: CRIMSON,
                                backgroundColor: "#fdf0f1", border: `1px solid #e3b3b8`,
                                borderRadius: "20px", padding: "3px 8px",
                            }}>
                                ★ Platinum Member
                            </span>
                        </div>
                    </div>
                </div>

                {/* Account Information — same stacked layout as original */}
                <SectionLabel>Account Information</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 14px" }}>
                    <FormGroup label="First Name">
                        <input
                            type="text"
                            value={form.firstName}
                            onChange={handleChange("firstName")}
                            placeholder="First name"
                            style={inputStyle}
                        />
                    </FormGroup>
                    <FormGroup label="Last Name">
                        <input
                            type="text"
                            value={form.lastName}
                            onChange={handleChange("lastName")}
                            placeholder="Last name"
                            style={inputStyle}
                        />
                    </FormGroup>
                    <FormGroup label="Email Address" fullWidth>
                        <input
                            type="email"
                            value={form.email}
                            onChange={handleChange("email")}
                            placeholder="email@company.com"
                            style={inputStyle}
                        />
                    </FormGroup>
                    <FormGroup label="Phone Number" fullWidth>
                        <input
                            type="tel"
                            value={form.phone}
                            onChange={handleChange("phone")}
                            placeholder="+63 XXX XXX XXXX"
                            style={inputStyle}
                        />
                    </FormGroup>
                </div>

                {/* Company Information — same stacked layout as original */}
                <SectionLabel>Company Information</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 14px" }}>
                    <FormGroup label="Company Name" fullWidth>
                        <input
                            type="text"
                            value={form.companyName}
                            onChange={handleChange("companyName")}
                            placeholder="Company name"
                            style={inputStyle}
                        />
                    </FormGroup>
                    <FormGroup label="Business Type">
                        <select
                            value={form.businessType}
                            onChange={handleChange("businessType")}
                            style={{ ...inputStyle, cursor: "pointer" }}
                        >
                            {BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                    </FormGroup>
                    <FormGroup label="PhilGEPS Reg #">
                        <input
                            type="text"
                            value={form.philgepsReg}
                            onChange={handleChange("philgepsReg")}
                            placeholder="e.g. 2021-098273"
                            style={inputStyle}
                        />
                    </FormGroup>
                    {/* TIN + Primary Contact side by side */}
                    <FormGroup label="Tax Identification Number (TIN)">
                        <input
                            type="text"
                            value={form.tin}
                            onChange={handleChange("tin")}
                            placeholder="000-000-000-000"
                            style={inputStyle}
                        />
                    </FormGroup>
                    <FormGroup label="Primary Contact">
                        <input
                            type="tel"
                            value={form.primaryContact}
                            onChange={handleChange("primaryContact")}
                            placeholder="+63 (2) XXXX XXXX"
                            style={inputStyle}
                        />
                    </FormGroup>
                    <FormGroup label="Business Address" fullWidth>
                        <input
                            type="text"
                            value={form.businessAddress}
                            onChange={handleChange("businessAddress")}
                            placeholder="Street, City, Province, ZIP"
                            style={inputStyle}
                        />
                    </FormGroup>
                </div>

                {/* Success */}
                {success && (
                    <div style={{
                        display: "flex", alignItems: "center", gap: "8px",
                        backgroundColor: "#dcf0e3", border: "1px solid #a3d4b5",
                        borderRadius: "8px", padding: "10px 12px",
                        fontSize: "13px", color: "#145c30", marginTop: "14px",
                    }}>
                        ✓ Profile updated successfully.
                    </div>
                )}

                {/* Actions */}
                <div style={{
                    display: "flex", gap: "10px", justifyContent: "flex-end",
                    alignItems: "center", marginTop: "20px",
                    paddingTop: "16px", borderTop: `0.5px solid ${BORDER}`,
                }}>
                    <HoverButton
                        style={{
                            minWidth: "110px", height: "40px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "14px", fontWeight: 600, color: INK,
                            cursor: "pointer", fontFamily, padding: "0 16px",
                        }}
                        variant="outline"
                        onClick={onClose}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "140px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: saving || success ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "#fff",
                            cursor: saving || success ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s", padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleSave}
                        disabled={saving || success}
                    >
                        <Save size={15} />
                        {saving ? "Saving..." : "Save Changes"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default EditProfileModal;
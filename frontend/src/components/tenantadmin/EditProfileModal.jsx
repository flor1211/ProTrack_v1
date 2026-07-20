import { useState, useEffect, useRef } from "react";
import { Modal } from "bootstrap";
import { X, Pencil, Save, Camera } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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

const SectionLabel = ({ children }) => (
    <div
        style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            margin: "18px 0 12px",
        }}
    >
        <span
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: CRIMSON,
                textTransform: "uppercase",
            }}
        >
            {children}
        </span>
        <div style={{ flex: 1, height: "0.5px", backgroundColor: BORDER }} />
    </div>
);

const FormGroup = ({ label, children, fullWidth }) => (
    <div
        style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            gridColumn: fullWidth ? "1 / -1" : undefined,
        }}
    >
        <label
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: MUTED,
                textTransform: "uppercase",
            }}
        >
            {label}
        </label>
        {children}
    </div>
);

const inputStyle = {
    height: "38px",
    borderRadius: "8px",
    border: `1px solid ${BORDER}`,
    padding: "0 10px",
    fontSize: "14px",
    color: INK,
    backgroundColor: "#fff",
    outline: "none",
    fontFamily,
    width: "100%",
    boxSizing: "border-box",
};

const SUBTLE_BG_FALLBACK = "#f6f5f2";

const disabledInputStyle = {
    ...inputStyle,
    backgroundColor: SUBTLE_BG_FALLBACK,
    color: MUTED,
    cursor: "not-allowed",
};

/**
 * EditProfileModal
 *
 * Props:
 * - open: boolean - whether modal should be visible
 * - initialData: { firstName, lastName, email, role, avatarUrl }
 * - onSave: async (form) => void   // called with the edited fields
 * - onLogoUpload: (file) => void   // called immediately when a photo is picked
 * - onClose: () => void           // called when modal is closed
 * - focusPhoto: boolean           // whether to focus photo uploader when opened
 */
const EditProfileModal = ({ open, initialData, onSave, onLogoUpload, onClose, focusPhoto }) => {
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef(null);
    const modalRef = useRef(null);
    const bsModalRef = useRef(null);

    useEffect(() => {
        setForm(initialData || {});
    }, [initialData]);

    // Show or hide Bootstrap modal when `open` changes
    useEffect(() => {
        const modalElement = document.getElementById("editProfileModal");
        if (!modalElement) return;

        // create bootstrap modal instance if needed
        let modal = Modal.getInstance(modalElement);
        if (!modal) {
            modal = new Modal(modalElement, { backdrop: true });
        }
        bsModalRef.current = modal;

        const handleHidden = () => {
            if (onClose) onClose();
        };

        modalElement.addEventListener("hidden.bs.modal", handleHidden);

        if (open) {
            modal.show();
            // optionally focus photo uploader when requested
            if (focusPhoto) {
                // small timeout to ensure modal is visible
                setTimeout(() => fileInputRef.current?.click(), 350);
            }
        } else {
            modal.hide();
        }

        return () => {
            modalElement.removeEventListener("hidden.bs.modal", handleHidden);
        };
    }, [open, focusPhoto, onClose]);

    const handleChange = (field) => (e) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const closeModal = () => {
        const modal = bsModalRef.current;
        if (modal) {
            modal.hide();
        }
        if (onClose) onClose();
    };

    const handleSubmit = async () => {
        try {
            setSaving(true);

            await onSave(form);

            setSaving(false);
            setSuccess(true);

            setTimeout(() => {
                setSuccess(false);
                closeModal();
            }, 1200);
        } catch (error) {
            console.error(error);
            setSaving(false);
        }
    };

    const initials =
        `${(form.firstName || "").trim().charAt(0)}${(form.lastName || "").trim().charAt(0)}`.toUpperCase() ||
        "—";

    return (
        <div className="modal fade" id="editProfileModal" tabIndex="-1">
            <style>{`
                #editProfileModal .modal-dialog {
                    max-width: 660px;
                    margin: 1.75rem auto;
                }
                #editProfileModal .modal-body::-webkit-scrollbar { width: 0; height: 0; display: none; }
            `}</style>
            <div className="modal-dialog">
                <div
                    className="modal-content"
                    style={{
                        fontFamily,
                        borderRadius: "16px",
                        border: "none",
                        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                        maxHeight: "90vh",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "24px 28px 0",
                            flexShrink: 0,
                        }}
                    >
                        <h2
                            style={{
                                margin: 0,
                                fontSize: "17px",
                                fontWeight: 700,
                                color: CRIMSON,
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                        >
                            <Pencil size={16} />
                            Edit Profile
                        </h2>
                        <button
                            data-bs-dismiss="modal"
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: MUTED,
                                padding: "4px",
                                borderRadius: "6px",
                                display: "flex",
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div
                        style={{
                            height: "0.5px",
                            backgroundColor: BORDER,
                            margin: "18px 28px 0",
                            flexShrink: 0,
                        }}
                    />

                    <div
                        className="modal-body"
                        style={{
                            padding: "18px 28px 0",
                            overflowY: "auto",
                            flex: 1,
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                        }}
                    >
                        {/* Top card — avatar initials + name/role summary */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "20px",
                                padding: "16px 20px",
                                backgroundColor: "#fff",
                                borderRadius: "12px",
                                border: `0.5px solid ${BORDER}`,
                                marginBottom: "4px",
                            }}
                        >
                            <div
                                style={{
                                    position: "relative",
                                    width: "72px",
                                    height: "72px",
                                    flexShrink: 0,
                                }}
                            >
                                <div
                                    style={{
                                        width: "72px",
                                        height: "72px",
                                        borderRadius: "50%",
                                        backgroundColor: "#fdf0f1",
                                        border: "2px solid #eee",
                                        overflow: "hidden",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    {initialData?.avatarUrl ? (
                                        <img
                                            src={initialData.avatarUrl}
                                            alt="Profile photo"
                                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                        />
                                    ) : (
                                        <span style={{ fontSize: "24px", fontWeight: 700, color: CRIMSON }}>
                                            {initials}
                                        </span>
                                    )}
                                </div>
                                {onLogoUpload && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            title="Change photo"
                                            style={{
                                                position: "absolute",
                                                bottom: 0,
                                                right: 0,
                                                width: "28px",
                                                height: "28px",
                                                borderRadius: "50%",
                                                backgroundColor: CRIMSON,
                                                border: "2px solid #fff",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                cursor: "pointer",
                                                padding: 0,
                                                zIndex: 3,
                                            }}
                                        >
                                            <Camera size={12} color="#fff" />
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            style={{ display: "none" }}
                                            onChange={(e) => {
                                                if (e.target.files?.[0]) {
                                                    onLogoUpload(e.target.files[0]);
                                                }
                                                e.target.value = "";
                                            }}
                                        />
                                    </>
                                )}
                            </div>

                            <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: INK }}>
                                    {form.firstName || form.lastName
                                        ? `${form.firstName || ""} ${form.lastName || ""}`.trim()
                                        : "-"}
                                </p>
                                <p style={{ margin: "2px 0 8px", fontSize: "13px", color: MUTED }}>
                                    {form.email || "-"}
                                </p>
                                {form.role && (
                                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                        <span
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: "4px",
                                                fontSize: "11px",
                                                fontWeight: 600,
                                                color: CRIMSON,
                                                backgroundColor: "#fdf0f1",
                                                border: "1px solid #e3b3b8",
                                                borderRadius: "20px",
                                                padding: "3px 8px",
                                            }}
                                        >
                                            {form.role}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Personal Information */}
                        <SectionLabel>Personal Information</SectionLabel>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "12px 14px" }}>
                            <FormGroup label="First Name">
                                <input
                                    type="text"
                                    name="firstName"
                                    value={form.firstName || ""}
                                    onChange={handleChange("firstName")}
                                    placeholder="First name"
                                    style={inputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Last Name">
                                <input
                                    type="text"
                                    name="lastName"
                                    value={form.lastName || ""}
                                    onChange={handleChange("lastName")}
                                    placeholder="Last name"
                                    style={inputStyle}
                                />
                            </FormGroup>
                        </div>

                        {/* Account Information */}
                        <SectionLabel>Account Information</SectionLabel>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "12px 14px" }}>
                            <FormGroup label="Email Address">
                                <input
                                    type="email"
                                    value={form.email || ""}
                                    disabled
                                    style={disabledInputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Role">
                                <input
                                    type="text"
                                    value={form.role || ""}
                                    disabled
                                    style={disabledInputStyle}
                                />
                            </FormGroup>
                        </div>

                        {/* Success */}
                        {success && (
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    backgroundColor: "#dcf0e3",
                                    border: "1px solid #a3d4b5",
                                    borderRadius: "8px",
                                    padding: "10px 12px",
                                    fontSize: "13px",
                                    color: "#145c30",
                                    marginTop: "18px",
                                }}
                            >
                                ✓ Profile updated successfully.
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div
                        className="modal-footer"
                        style={{
                            display: "flex",
                            gap: "10px",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            margin: "20px 28px 24px",
                            paddingTop: "16px",
                            borderTop: `0.5px solid ${BORDER}`,
                            flexShrink: 0,
                        }}
                    >
                        <HoverButton
                            style={{
                                minWidth: "110px",
                                height: "40px",
                                borderRadius: "8px",
                                border: `1px solid ${BORDER}`,
                                backgroundColor: "#fff",
                                fontSize: "14px",
                                fontWeight: 600,
                                color: INK,
                                cursor: "pointer",
                                fontFamily,
                                padding: "0 16px",
                            }}
                            variant="outline"
                            data-bs-dismiss="modal"
                        >
                            Cancel
                        </HoverButton>
                        <HoverButton
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                minWidth: "140px",
                                height: "40px",
                                borderRadius: "8px",
                                border: "none",
                                backgroundColor: saving || success ? "#c9a0a4" : CRIMSON,
                                fontSize: "14px",
                                fontWeight: 600,
                                color: "#fff",
                                cursor: saving || success ? "not-allowed" : "pointer",
                                fontFamily,
                                transition: "background 0.15s",
                                padding: "0 16px",
                            }}
                            variant="solid"
                            onClick={handleSubmit}
                            disabled={saving || success}
                        >
                            <Save size={15} />
                            {saving ? "Saving..." : "Save Changes"}
                        </HoverButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditProfileModal;
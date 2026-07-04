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
    <div style={{ display: "flex", alignItems: "center", gap: "8px", margin: "0 0 14px" }}>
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

/**
 * EditInstitutionModal
 *
 * Props:
 * - open: boolean - whether modal should be visible
 * - initialData: { name, systemName, address, domain, primaryColor, logoUrl }
 * - onSave: async (form) => void   // called with the edited fields
 * - onLogoUpload: (file) => void   // called immediately when a logo is picked
 * - onClose: () => void           // called when modal is closed
 * - focusPhoto: boolean           // whether to auto-open the file picker when opened
 */
const EditInstitutionModal = ({ open, initialData, onSave, onLogoUpload, onClose, focusPhoto }) => {
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef(null);
    const bsModalRef = useRef(null);

    useEffect(() => {
        setForm(initialData || {});
    }, [initialData]);

    // Show or hide Bootstrap modal when `open` changes
    useEffect(() => {
        const modalElement = document.getElementById("editInstitutionModal");
        if (!modalElement) return;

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
            if (focusPhoto) {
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
        (form.name || "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase() || "—";

    return (
        <div className="modal fade" id="editInstitutionModal" tabIndex="-1">
            <style>{`
                #editInstitutionModal .modal-dialog {
                    max-width: 660px;
                    margin: 1.75rem auto;
                }
                #editInstitutionModal .modal-body::-webkit-scrollbar { width: 0; height: 0; display: none; }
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
                            alignItems: "flex-start",
                            padding: "24px 28px 0",
                            flexShrink: 0,
                        }}
                    >
                        <div>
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
                                Edit Institution Profile
                            </h2>
                            <p style={{ margin: "4px 0 0", fontSize: "13px", color: MUTED }}>
                                Update branding and institution details
                            </p>
                        </div>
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
                            margin: "16px 28px 0",
                            flexShrink: 0,
                        }}
                    />

                    <div
                        className="modal-body"
                        style={{
                            padding: "16px 28px 0",
                            overflowY: "auto",
                            flex: 1,
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                        }}
                    >
                        {/* Top card — circular logo + name/domain summary */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "20px",
                                padding: "16px 20px",
                                backgroundColor: "#fff",
                                borderRadius: "12px",
                                border: `0.5px solid ${BORDER}`,
                                marginBottom: "20px",
                            }}
                        >
                            <div
                                style={{
                                    position: "relative",
                                    width: "72px",
                                    height: "72px",
                                    minWidth: "72px",
                                    minHeight: "72px",
                                    flex: "0 0 auto",
                                    boxSizing: "border-box",
                                }}
                            >
                                <div
                                    style={{
                                        width: "72px",
                                        height: "72px",
                                        borderRadius: "50%",
                                        backgroundColor: "#FBE8EC",
                                        border: `1px solid ${BORDER}`,
                                        overflow: "hidden",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {form.logoUrl ? (
                                        <img
                                            src={form.logoUrl}
                                            alt="Institution logo"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                display: "block",
                                            }}
                                        />
                                    ) : (
                                        <span style={{ fontSize: "18px", fontWeight: 700, color: CRIMSON }}>
                                            {initials}
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    title="Change logo"
                                    style={{
                                        position: "absolute",
                                        bottom: "-2px",
                                        right: "-2px",
                                        width: "28px",
                                        height: "28px",
                                        minWidth: "28px",
                                        minHeight: "28px",
                                        borderRadius: "50%",
                                        backgroundColor: CRIMSON,
                                        border: "2px solid #fff",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        padding: 0,
                                        boxSizing: "border-box",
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
                                            if (onLogoUpload) onLogoUpload(e.target.files[0]);
                                            setForm((prev) => ({
                                                ...prev,
                                                logoUrl: URL.createObjectURL(e.target.files[0]),
                                            }));
                                        }
                                        e.target.value = "";
                                    }}
                                />
                            </div>

                            <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: INK }}>
                                    {form.name || "-"}
                                </p>
                                <p style={{ margin: "2px 0 8px", fontSize: "13px", color: MUTED }}>
                                    {form.domain || "-"}
                                </p>
                                {form.systemName && (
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
                                            {form.systemName}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Institution Details */}
                        <SectionLabel>Institution Details</SectionLabel>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 14px" }}>
                            <FormGroup label="Institution Name">
                                <input
                                    type="text"
                                    value={form.name || ""}
                                    onChange={handleChange("name")}
                                    placeholder="Institution name"
                                    style={inputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="System Name">
                                <input
                                    type="text"
                                    value={form.systemName || ""}
                                    onChange={handleChange("systemName")}
                                    placeholder="System name"
                                    style={inputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Address" fullWidth>
                                <input
                                    type="text"
                                    value={form.address || ""}
                                    onChange={handleChange("address")}
                                    placeholder="Address"
                                    style={inputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Domain" fullWidth>
                                <input
                                    type="text"
                                    value={form.domain || ""}
                                    onChange={handleChange("domain")}
                                    placeholder="e.g. batstateu-lipa.protrack.ph"
                                    style={inputStyle}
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
                                ✓ Institution profile updated successfully.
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
                                minWidth: "150px",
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

export default EditInstitutionModal;
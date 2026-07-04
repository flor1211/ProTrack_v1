import { useState, useEffect, useRef } from "react";
import { Modal } from "bootstrap";
import { X, Pencil, Save } from "lucide-react";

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

const RequiredStar = () => <span style={{ color: CRIMSON, marginLeft: 2 }}>*</span>;

const FormGroup = ({ label, required, children, fullWidth }) => (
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
            {required && <RequiredStar />}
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

const textareaStyle = {
    ...inputStyle,
    height: "80px",
    padding: "10px",
    resize: "none",
    fontFamily,
};

const selectStyle = {
    ...inputStyle,
    appearance: "auto",
    cursor: "pointer",
};

/**
 * EditDocumentTypeModal
 *
 * Props:
 * - open: boolean
 * - initialData: { id, name, description, required, formats, status }
 * - onSave: async (form) => void
 * - onClose: () => void
 */
const EditDocumentTypeModal = ({ open, initialData, onSave, onClose }) => {
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const bsModalRef = useRef(null);

    useEffect(() => {
        setForm(initialData || {});
        setError("");
    }, [initialData]);

    useEffect(() => {
        const modalElement = document.getElementById("editDocumentTypeModal");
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
        } else {
            modal.hide();
        }

        return () => {
            modalElement.removeEventListener("hidden.bs.modal", handleHidden);
        };
    }, [open, onClose]);

    const handleChange = (field) => (e) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const closeModal = () => {
        const modal = bsModalRef.current;
        if (modal) modal.hide();
        if (onClose) onClose();
    };

    const handleSubmit = async () => {
        if (!form.name?.trim()) {
            setError("Document name is required.");
            return;
        }
        setError("");
        try {
            setSaving(true);
            await onSave(form);
            setSaving(false);
            setSuccess(true);

            setTimeout(() => {
                setSuccess(false);
                closeModal();
            }, 1000);
        } catch (err) {
            console.error(err);
            setSaving(false);
            setError("Something went wrong. Please try again.");
        }
    };

    return (
        <div className="modal fade" id="editDocumentTypeModal" tabIndex="-1">
            <style>{`
                #editDocumentTypeModal .modal-dialog {
                    max-width: 560px;
                    margin: 1.75rem auto;
                }
                #editDocumentTypeModal .modal-body::-webkit-scrollbar { width: 0; height: 0; display: none; }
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
                                Edit Document Type
                            </h2>
                            <p style={{ margin: "4px 0 0", fontSize: "13px", color: MUTED }}>
                                {initialData?.name}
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
                        <SectionLabel>Document Details</SectionLabel>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "12px 14px" }}>
                            <FormGroup label="Document Name" required>
                                <input
                                    type="text"
                                    value={form.name || ""}
                                    onChange={handleChange("name")}
                                    placeholder="e.g. Mayor's Permit"
                                    style={inputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Description">
                                <textarea
                                    value={form.description || ""}
                                    onChange={handleChange("description")}
                                    placeholder="What this document proves or certifies"
                                    style={textareaStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Required for compliance?">
                                <select
                                    value={form.required || "Mandatory"}
                                    onChange={handleChange("required")}
                                    style={selectStyle}
                                >
                                    <option value="Mandatory">Mandatory</option>
                                    <option value="Optional">Optional</option>
                                </select>
                            </FormGroup>
                            <FormGroup label="Accepted Formats">
                                <input
                                    type="text"
                                    value={form.formats || ""}
                                    onChange={handleChange("formats")}
                                    placeholder="e.g. PDF, JPG, PNG"
                                    style={inputStyle}
                                />
                            </FormGroup>
                            <FormGroup label="Status">
                                <select
                                    value={form.status || "Active"}
                                    onChange={handleChange("status")}
                                    style={selectStyle}
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </FormGroup>
                        </div>

                        {error && (
                            <div
                                style={{
                                    marginTop: "16px",
                                    backgroundColor: "#fbe8ec",
                                    border: "1px solid #f0b8c4",
                                    borderRadius: "8px",
                                    padding: "10px 12px",
                                    fontSize: "13px",
                                    color: CRIMSON,
                                }}
                            >
                                {error}
                            </div>
                        )}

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
                                ✓ Document type updated successfully.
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

export default EditDocumentTypeModal;
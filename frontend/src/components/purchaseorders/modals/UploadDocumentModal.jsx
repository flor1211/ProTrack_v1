import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, CloudUpload, File, CircleAlert } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const DOCUMENT_TYPES = [
    { value: "DELIVERY_RECEIPT", label: "Delivery Receipt" },
    { value: "INVOICE", label: "Invoice" },
    { value: "OFFICIAL_RECEIPT", label: "Official Receipt" },
    { value: "WARRANTY", label: "Warranty" },
    { value: "OTHER", label: "Other Document" },
];

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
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

const Field = ({ label, required, error, children }) => (
    <div style={{ marginBottom: "14px" }}>
        <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
            {label}{required && <span style={{ color: CRIMSON }}> *</span>}
        </label>
        {children}
        {error && <p style={{ margin: "6px 0 0", fontSize: "12px", color: CRIMSON }}>{error}</p>}
    </div>
);

const AlertModal = ({ show, onClose, title, message }) => {
    if (!show) return null;
    return createPortal(
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 10000,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily,
            }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "520px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}>
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "-8px" }}>
                    <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: "4px", display: "flex" }}>
                        <X size={18} />
                    </button>
                </div>
                <div style={{
                    width: "56px", height: "56px", borderRadius: "50%",
                    backgroundColor: "#fdf0f1", display: "flex",
                    alignItems: "center", justifyContent: "center", margin: "0 auto 14px",
                }}>
                    <CircleAlert size={26} color={CRIMSON} />
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 700, color: CRIMSON }}>{title}</h3>
                <p style={{ margin: "0 0 20px", fontSize: "13px", color: MUTED, lineHeight: 1.6 }}>{message}</p>
                <HoverButton
                    style={{ width: "100%", height: "40px", borderRadius: "8px", border: "none", backgroundColor: CRIMSON, fontSize: "14px", fontWeight: 600, color: "#fff", cursor: "pointer", fontFamily }}
                    variant="solid"
                    onClick={onClose}
                >
                    OK
                </HoverButton>
            </div>
        </div>,
        document.body
    );
};

const UploadDocumentModal = ({ show, onClose, purchaseOrder, onConfirm, loading = false }) => {
    const [documentType, setDocumentType] = useState("INVOICE");
    const [referenceNumber, setReferenceNumber] = useState("");
    const [file, setFile] = useState(null);
    const [remarks, setRemarks] = useState("");
    const [errors, setErrors] = useState({});
    const [dragOver, setDragOver] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (show) {
            setDocumentType("INVOICE");
            setReferenceNumber("");
            setFile(null);
            setRemarks("");
            setErrors({});
            setShowAlert(false);
        }
    }, [show]);

    if (!show || !purchaseOrder) return null;

    const handleFile = (f) => {
        if (!f) return;
        const allowed = ["application/pdf", "image/jpeg", "image/png"];
        if (!allowed.includes(f.type)) return setErrors((p) => ({ ...p, file: "Only PDF, JPG, JPEG and PNG files are allowed." }));
        if (f.size > 10 * 1024 * 1024) return setErrors((p) => ({ ...p, file: "Maximum file size is 10 MB." }));
        setErrors((p) => ({ ...p, file: undefined }));
        setFile(f);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const validate = () => {
        const newErrors = {};
        if (documentType === "INVOICE" && !referenceNumber.trim()) newErrors.referenceNumber = "Invoice Number is required.";
        if (!file) newErrors.file = "Please select a document.";
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) {
            setAlertMessage(Object.values(newErrors).join(" "));
            setShowAlert(true);
        }
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        await onConfirm({ documentType, referenceNumber, file, remarks });
    };

    const modal = (
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily, padding: "16px",
            }}
            onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
        >
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "520px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                maxHeight: "90vh", overflowY: "auto",
            }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>Upload Additional Document</h2>
                    <button onClick={onClose} disabled={loading} style={{ background: "none", border: "none", cursor: loading ? "not-allowed" : "pointer", color: MUTED, padding: "4px", display: "flex" }}>
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 18px" }} />

                {/* Notice */}
                <div style={{ backgroundColor: "#fdf0f1", border: "1px solid #f0d6d6", borderRadius: "10px", padding: "14px", marginBottom: "18px" }}>
                    <p style={{ margin: "0 0 6px", fontSize: "13px", fontWeight: 700, color: CRIMSON }}>Supplier Document</p>
                    <p style={{ margin: "0 0 6px", fontSize: "12.5px", color: MUTED, lineHeight: 1.6 }}>
                        Upload supporting procurement documents.
                    </p>
                    <p style={{ margin: 0, fontSize: "12.5px", color: MUTED, lineHeight: 1.6 }}>
                        These documents will be available for the Procurement Staff and Department Head during delivery verification.
                    </p>
                </div>

                <Field label="Document Type">
                    <select
                        value={documentType}
                        disabled={loading}
                        onChange={(e) => setDocumentType(e.target.value)}
                        style={{
                            width: "100%", height: "38px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "0 10px",
                            fontSize: "14px", color: INK, backgroundColor: "#fff",
                            outline: "none", fontFamily, boxSizing: "border-box",
                        }}
                    >
                        {DOCUMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                </Field>

                <Field label="Reference Number" required={documentType === "INVOICE"} error={errors.referenceNumber}>
                    <input
                        type="text"
                        value={referenceNumber}
                        disabled={loading}
                        placeholder={documentType === "INVOICE" ? "Enter Invoice Number" : "Optional"}
                        onChange={(e) => setReferenceNumber(e.target.value)}
                        style={{
                            width: "100%", height: "38px", borderRadius: "8px",
                            border: `1px solid ${errors.referenceNumber ? CRIMSON : BORDER}`, padding: "0 10px",
                            fontSize: "14px", color: INK, outline: "none", fontFamily, boxSizing: "border-box",
                        }}
                    />
                </Field>

                <Field label="Document" required error={errors.file}>
                    {!file ? (
                        <div
                            onClick={() => !loading && fileInputRef.current.click()}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            style={{
                                border: `2px dashed ${dragOver ? CRIMSON : (errors.file ? CRIMSON : BORDER)}`,
                                borderRadius: "10px", padding: "24px 16px", textAlign: "center",
                                cursor: loading ? "not-allowed" : "pointer",
                                backgroundColor: dragOver ? "#fdf0f1" : "#fafafa", transition: "all 0.15s",
                            }}
                        >
                            <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "#fdf0f1", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px" }}>
                                <CloudUpload size={20} color={CRIMSON} />
                            </div>
                            <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 600, color: INK }}>Tap to upload or drag and drop</p>
                            <p style={{ margin: 0, fontSize: "12px", color: MUTED }}>PDF, JPG, JPEG, PNG (Max 10MB)</p>
                            <input
                                ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png"
                                style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])}
                            />
                        </div>
                    ) : (
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", border: `1px solid ${BORDER}`, borderRadius: "10px", padding: "10px 12px", backgroundColor: "#fafafa" }}>
                            <div style={{ width: "34px", height: "34px", borderRadius: "8px", backgroundColor: "#fdf0f1", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <File size={16} color={CRIMSON} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</p>
                                <p style={{ margin: 0, fontSize: "11px", color: MUTED }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <button onClick={() => !loading && setFile(null)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, display: "flex", padding: 0 }}>
                                <X size={15} />
                            </button>
                        </div>
                    )}
                </Field>

                <Field label="Remarks">
                    <textarea
                        rows="4"
                        placeholder="Add optional remarks..."
                        value={remarks}
                        disabled={loading}
                        onChange={(e) => setRemarks(e.target.value)}
                        style={{
                            width: "100%", borderRadius: "8px", border: `1px solid ${BORDER}`,
                            padding: "10px", fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box", resize: "vertical",
                        }}
                    />
                </Field>

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "4px" }}>
                    <HoverButton
                        style={{ minWidth: "110px", height: "40px", borderRadius: "8px", border: `1px solid ${BORDER}`, backgroundColor: "#fff", fontSize: "14px", fontWeight: 600, color: INK, cursor: loading ? "not-allowed" : "pointer", fontFamily, padding: "0 16px" }}
                        variant="outline" onClick={onClose} disabled={loading}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        style={{ minWidth: "150px", height: "40px", borderRadius: "8px", border: "none", backgroundColor: loading ? "#c9a0a4" : CRIMSON, fontSize: "14px", fontWeight: 600, color: "#fff", cursor: loading ? "not-allowed" : "pointer", fontFamily, padding: "0 16px" }}
                        variant="solid" onClick={handleSubmit} disabled={loading}
                    >
                        {loading ? "Uploading..." : "Upload Document"}
                    </HoverButton>
                </div>
            </div>

            <AlertModal show={showAlert} title="Missing Required Fields" message={alertMessage} onClose={() => setShowAlert(false)} />
        </div>
    );

    return createPortal(modal, document.body);
};

export default UploadDocumentModal;
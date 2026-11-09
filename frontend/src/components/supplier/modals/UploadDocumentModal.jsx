import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { X, CloudUpload, File } from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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

const UploadDocumentModal = ({ requirements, onSubmit, onClose }) => {

    const [requirementId, setRequirementId] = useState("");
    const [documentNumber, setDocumentNumber] = useState("");
    const [expirationDate, setExpirationDate] = useState("");
    const [file, setFile] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef(null);

    const selectedRequirement = requirements.find(
        (item) => item.id === requirementId
    );

    const requiresExpirationDate = selectedRequirement?.requires_expiration_date;

    const handleFile = (f) => {
        if (!f) return;
        if (f.type !== "application/pdf") return alert("Only PDF files are allowed.");
        if (f.size > 5 * 1024 * 1024) return alert("File must be under 5MB.");
        setFile(f);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const handleSubmit = async () => {
        if (!requirementId || !file) {
            alert("Please complete all required fields.");
            return;
        }

        if (selectedRequirement?.document_number_label && !documentNumber) {
            alert("Please enter the document number.");
            return;
        }

        if (requiresExpirationDate && !expirationDate) {
            alert("Please select the expiration date.");
            return;
        }

        try {
            setUploading(true);

            await onSubmit({
                requirementId,
                documentNumber,
                expirationDate,
                file,
            });

            setUploading(false);
            setSuccess(true);

            setRequirementId("");
            setDocumentNumber("");
            setExpirationDate("");
            setFile(null);

            setTimeout(() => {
                setSuccess(false);
                onClose();
            }, 1200);

        } catch (error) {
            setUploading(false);
        }
    };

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
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "440px", margin: "0 16px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Upload Document
                    </h2>
                    <button onClick={onClose} style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                    }}>
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 14px" }} />

                {/* Requirement */}
                <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Requirement
                    </label>
                    <select
                        value={requirementId}
                        onChange={(e) => setRequirementId(e.target.value)}
                        style={{
                            width: "100%", height: "38px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "0 10px",
                            fontSize: "14px", color: INK, backgroundColor: "#fff",
                            outline: "none", fontFamily, boxSizing: "border-box",
                        }}
                    >
                        <option value="">Select Requirement</option>
                        {requirements.map((item) => (
                            <option key={item.id} value={item.id}>{item.name}</option>
                        ))}
                    </select>
                </div>

                {/* Document Number */}
                <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        {selectedRequirement?.document_number_label || "Document Number"}
                    </label>
                    <input
                        type="text"
                        value={documentNumber}
                        onChange={(e) => setDocumentNumber(e.target.value)}
                        placeholder="e.g. 2024-ABC-00123"
                        style={{
                            width: "100%", height: "38px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "0 10px",
                            fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box",
                        }}
                    />
                </div>

                {/* Expiration Date */}
                <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Expiration Date
                    </label>
                    <input
                        type="date"
                        value={expirationDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setExpirationDate(e.target.value)}
                        style={{
                            width: "100%", height: "38px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "0 10px",
                            fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box",
                        }}
                    />
                    <p style={{ margin: "6px 0 0", fontSize: "12px", color: MUTED }}>
                        Select the expiration date of this document.
                    </p>
                </div>

                {/* Upload File */}
                <div style={{ marginBottom: "18px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        PDF File
                    </label>
                    {!file ? (
                        <div
                            onClick={() => fileInputRef.current.click()}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            style={{
                                border: `2px dashed ${dragOver ? CRIMSON : BORDER}`,
                                borderRadius: "10px", padding: "28px 16px",
                                textAlign: "center", cursor: "pointer",
                                backgroundColor: dragOver ? "var(--brand-primary-soft)" : "#fafafa",
                                transition: "all 0.15s",
                            }}
                        >
                            <div style={{
                                width: "44px", height: "44px", borderRadius: "50%",
                                backgroundColor: "var(--brand-primary-soft)", display: "flex",
                                alignItems: "center", justifyContent: "center",
                                margin: "0 auto 10px",
                            }}>
                                <CloudUpload size={22} color={CRIMSON} />
                            </div>
                            <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 600, color: INK }}>
                                Tap to upload or drag and drop
                            </p>
                            <p style={{ margin: 0, fontSize: "12px", color: MUTED }}>
                                PDF only (Max 5MB)
                            </p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf"
                                style={{ display: "none" }}
                                onChange={(e) => handleFile(e.target.files[0])}
                            />
                        </div>
                    ) : (
                        <div style={{
                            display: "flex", alignItems: "center", gap: "10px",
                            border: `1px solid ${BORDER}`, borderRadius: "10px",
                            padding: "10px 12px", backgroundColor: "#fafafa",
                        }}>
                            <div style={{
                                width: "34px", height: "34px", borderRadius: "8px",
                                backgroundColor: "var(--brand-primary-soft)", display: "flex",
                                alignItems: "center", justifyContent: "center", flexShrink: 0,
                            }}>
                                <File size={16} color={CRIMSON} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {file.name}
                                </p>
                                <p style={{ margin: 0, fontSize: "11px", color: MUTED }}>
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                            <button onClick={() => setFile(null)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, display: "flex", padding: 0 }}>
                                <X size={15} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Success */}
                {success && (
                    <div style={{
                        display: "flex", alignItems: "center", gap: "8px",
                        backgroundColor: "#dcf0e3", border: "1px solid #a3d4b5",
                        borderRadius: "8px", padding: "10px 12px",
                        fontSize: "13px", color: "#145c30", marginBottom: "14px",
                    }}>
                        ✓ Document uploaded successfully.
                    </div>
                )}

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", alignItems: "center" }}>
                    <HoverButton
                        type="button"
                        style={{
                            minWidth: "110px", height: "40px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "14px", fontWeight: 600, color: INK,
                            cursor: "pointer", fontFamily,
                            padding: "0 16px",
                        }}
                        variant="outline"
                        onClick={onClose}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        type="button"
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "120px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: uploading || success ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "var(--brand-primary-foreground)",
                            cursor: uploading || success ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={uploading || success}
                    >
                        <CloudUpload size={16} />
                        {uploading ? "Uploading..." : "Upload"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default UploadDocumentModal;

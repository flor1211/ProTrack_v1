import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, CloudUpload, File, AlertTriangle } from "lucide-react";

/* ---------- Design tokens (matches UploadAccreditationModal) ---------- */
const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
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

const UploadInspectionReportModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
    loading = false,
}) => {

    const [referenceNumber, setReferenceNumber] = useState("");
    const [file, setFile] = useState(null);
    const [remarks, setRemarks] = useState("");
    const [errors, setErrors] = useState({});
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (show) {
            setReferenceNumber("");
            setFile(null);
            setRemarks("");
            setErrors({});
        }
    }, [show]);

    if (!show || !purchaseOrder) return null;

    const validate = () => {

        const newErrors = {};

        if (!file) {
            newErrors.file =
                "Please select an Inspection Report.";

        } else {
            const allowedTypes = [
                "application/pdf",
                "image/jpeg",
                "image/png",
            ];

            if (!allowedTypes.includes(file.type)) {
                newErrors.file =
                    "Only PDF, JPG, JPEG and PNG files are allowed.";
            }

            if (file.size > 10 * 1024 * 1024) {
                newErrors.file =
                    "Maximum file size is 10 MB.";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;

    };

    const handleSubmit = async () => {
        if (!validate()) return;
        await onConfirm({
            referenceNumber,
            file,
            remarks,
        });
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (loading) return;
        const dropped = e.dataTransfer.files[0];
        if (dropped) {
            setFile(dropped);
            setErrors((prev) => ({ ...prev, file: undefined }));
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
            onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
        >
            <div style={{
                backgroundColor: "#fff", borderRadius: "16px",
                width: "100%", maxWidth: "480px", margin: "0 16px",
                padding: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                maxHeight: "90vh", overflowY: "auto",
            }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                        Upload Inspection Report
                    </h2>
                    <button
                        onClick={() => !loading && onClose()}
                        disabled={loading}
                        style={{
                            background: "none", border: "none", cursor: loading ? "not-allowed" : "pointer",
                            color: MUTED, padding: "4px", borderRadius: "6px", display: "flex",
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 14px" }} />

                {/* Info box */}
                <div style={{
                    backgroundColor: "#fff7e6", border: "1px solid #ffe4a3",
                    borderRadius: "10px", padding: "12px 14px", marginBottom: "18px",
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                        <AlertTriangle size={18} color="#8A6D00" style={{ flexShrink: 0 }} />
                        <p style={{ margin: 0, fontSize: "13.5px", fontWeight: 700, color: "#8A6D00" }}>
                            Inspection Report
                        </p>
                    </div>
                    <p style={{ margin: "0 0 4px", fontSize: "13px", color: INK }}>
                        Inspect the delivered items before receiving the delivery.
                    </p>
                    <p style={{ margin: 0, fontSize: "13px", color: MUTED }}>
                        Upload the Inspection Report. This document will be reviewed by the Department Head before confirming the delivery.
                    </p>
                </div>

                {/* Reference Number */}
                <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Inspection Report Number <span style={{ textTransform: "none", fontWeight: 500 }}>(Optional)</span>
                    </label>
                    <input
                        type="text"
                        value={referenceNumber}
                        disabled={loading}
                        onChange={(e) => setReferenceNumber(e.target.value)}
                        placeholder="e.g. IR-2026-001"
                        style={{
                            width: "100%", height: "38px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "0 10px",
                            fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box",
                        }}
                    />
                </div>

                {/* Upload File */}
                <div style={{ marginBottom: "6px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Inspection Report
                    </label>

                    {!file ? (
                        <div
                            onClick={() => !loading && fileInputRef.current.click()}
                            onDragOver={(e) => { e.preventDefault(); if (!loading) setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            style={{
                                border: `2px dashed ${errors.file ? "#dc3545" : (dragOver ? CRIMSON : BORDER)}`,
                                borderRadius: "10px", padding: "28px 16px",
                                textAlign: "center", cursor: loading ? "not-allowed" : "pointer",
                                backgroundColor: dragOver ? "#fdf0f1" : "#fafafa",
                                transition: "all 0.15s",
                            }}
                        >
                            <div style={{
                                width: "44px", height: "44px", borderRadius: "50%",
                                backgroundColor: "#fdf0f1", display: "flex",
                                alignItems: "center", justifyContent: "center",
                                margin: "0 auto 10px",
                            }}>
                                <CloudUpload size={22} color={CRIMSON} />
                            </div>
                            <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 600, color: INK }}>
                                Tap to upload or drag and drop
                            </p>
                            <p style={{ margin: 0, fontSize: "12px", color: MUTED }}>
                                PDF, JPG, JPEG, PNG (Max 10MB)
                            </p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                style={{ display: "none" }}
                                disabled={loading}
                                onChange={(e) => {
                                    setFile(e.target.files[0]);
                                    setErrors((prev) => ({ ...prev, file: undefined }));
                                }}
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
                                backgroundColor: "#fdf0f1", display: "flex",
                                alignItems: "center", justifyContent: "center", flexShrink: 0,
                            }}>
                                <File size={16} color={CRIMSON} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {file.name}
                                </p>
                                <p style={{ margin: 0, fontSize: "11px", color: MUTED }}>
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>
                            <button
                                onClick={() => !loading && setFile(null)}
                                disabled={loading}
                                style={{ background: "none", border: "none", cursor: loading ? "not-allowed" : "pointer", color: MUTED, display: "flex", padding: 0 }}
                            >
                                <X size={15} />
                            </button>
                        </div>
                    )}

                    {errors.file && (
                        <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: "#dc3545" }}>
                            {errors.file}
                        </p>
                    )}
                </div>

                <p style={{ margin: "6px 0 18px", fontSize: "11.5px", color: MUTED }}>
                    Accepted: PDF, JPG, JPEG, PNG &middot; Maximum file size: 10 MB
                </p>

                {/* Remarks */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: MUTED, marginBottom: "6px", textTransform: "uppercase" }}>
                        Inspection Remarks
                    </label>
                    <textarea
                        rows={4}
                        value={remarks}
                        disabled={loading}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Add optional inspection remarks..."
                        style={{
                            width: "100%", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, padding: "10px",
                            fontSize: "14px", color: INK, outline: "none",
                            fontFamily, boxSizing: "border-box", resize: "vertical",
                        }}
                    />
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", alignItems: "center" }}>
                    <HoverButton
                        type="button"
                        style={{
                            minWidth: "110px", height: "40px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "14px", fontWeight: 600, color: INK,
                            cursor: loading ? "not-allowed" : "pointer", fontFamily,
                            padding: "0 16px",
                        }}
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </HoverButton>
                    <HoverButton
                        type="button"
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
                            minWidth: "190px", height: "40px", borderRadius: "8px",
                            border: "none",
                            backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                            fontSize: "14px", fontWeight: 600, color: "#fff",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontFamily, transition: "background 0.15s",
                            padding: "0 16px",
                        }}
                        variant="solid"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        <CloudUpload size={16} />
                        {loading ? "Uploading..." : "Upload Inspection Report"}
                    </HoverButton>
                </div>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default UploadInspectionReportModal;
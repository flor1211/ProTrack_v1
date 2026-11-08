import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { getDocumentDetails } from "../../../services/procurementSupplierService";

import ApproveDocumentModal from "./ApproveDocumentModal";
import RejectDocumentModal from "./RejectDocumentModal";

const CRIMSON = "var(--proc-head-primary, #7a1620)";
const CRIMSON_DARK = "var(--proc-head-primary-hover, #5e1018)";
const PRIMARY_FOREGROUND = "var(--proc-head-foreground, #ffffff)";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const formatDateOnly = (dateValue) => {
    if (!dateValue) return "No expiration date";
    const match = String(dateValue).match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
    const parsed = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "—";
    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
    },
    modal: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "960px",
        margin: "0 16px",
        padding: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        maxHeight: "88vh",
        display: "flex",
        flexDirection: "column",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "20px",
        flexShrink: 0,
    },
    title: {
        margin: 0,
        fontSize: "17px",
        fontWeight: 700,
        color: CRIMSON,
    },
    subtitle: {
        margin: "4px 0 0",
        fontSize: "12.5px",
        color: MUTED,
    },
    closeBtn: {
        background: "none",
        border: "none",
        cursor: "pointer",
        color: MUTED,
        padding: "4px",
        borderRadius: "6px",
        display: "flex",
        flexShrink: 0,
    },
    divider: {
        height: "0.5px",
        backgroundColor: BORDER,
        margin: "0 0 18px",
        flexShrink: 0,
    },
    body: {
        display: "flex",
        gap: "20px",
        overflowY: "auto",
        flex: 1,
        minHeight: 0,
    },
    previewCol: {
        flex: "1 1 75%",
        minWidth: 0,
    },
    previewFrame: {
        width: "100%",
        height: "550px",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        display: "block",
    },
    previewImage: {
        width: "100%",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        display: "block",
    },
    detailsCol: {
        flex: "1 1 25%",
        minWidth: "220px",
    },
    field: {
        marginBottom: "14px",
    },
    label: {
        display: "block",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        marginBottom: "6px",
        textTransform: "uppercase",
    },
    value: {
        fontSize: "14px",
        color: INK,
        fontWeight: 600,
    },
    statusPill: {
        display: "inline-block",
        padding: "4px 12px",
        borderRadius: "20px",
        fontSize: "11.5px",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.3px",
        backgroundColor: "#fff4da",
        color: "#b8860b",
    },
    remarksBox: {
        backgroundColor: "#fdf3e7",
        border: "1px solid #f0dcb8",
        borderRadius: "8px",
        padding: "10px 12px",
        fontSize: "12.5px",
        color: "#7a5a13",
        lineHeight: 1.5,
    },
    remarksTitle: {
        fontWeight: 700,
        marginBottom: "6px",
        display: "block",
    },
    actions: {
        display: "flex",
        gap: "10px",
        justifyContent: "flex-end",
        alignItems: "center",
        marginTop: "18px",
        flexShrink: 0,
    },
    cancelBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: `1.5px solid ${CRIMSON}`,
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: CRIMSON,
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
    },
    downloadBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: PRIMARY_FOREGROUND,
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
    },
    rejectBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: "1px solid #C0392B",
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: "#C0392B",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
    approveBtn: {
        minWidth: "140px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: PRIMARY_FOREGROUND,
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
};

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

const HoverLink = ({ style, children, ...props }) => {
    const [hover, setHover] = useState(false);

    return (
        <a
            style={{ ...style, backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </a>
    );
};

const DocumentReviewModal = ({ supplierId, documentId, show, onClose, onUpdated, tenantTheme = false }) => {
    const [document, setDocument] = useState(null);
    const [showApprove, setShowApprove] = useState(false);
    const [showReject, setShowReject] = useState(false);

    useEffect(() => {
        if (show && documentId) {
            loadDocument();
        }
    }, [show, documentId]);

    const loadDocument = async () => {
        try {
            const response = await getDocumentDetails(supplierId, documentId);
            setDocument(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    if (!show) {
        return null;
    }

    if (!document) {
        return null;
    }

    const isPdf = document.file_url.toLowerCase().includes(".pdf");

    return (
        <>
            <div
                style={{
                    ...styles.overlay,
                    ...(tenantTheme ? {
                        "--proc-head-primary": "var(--brand-primary)",
                        "--proc-head-primary-hover": "var(--brand-primary-hover)",
                        "--proc-head-foreground": "var(--brand-primary-foreground)",
                    } : {}),
                }}
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <div style={styles.modal}>
                    <div style={styles.header}>
                        <div>
                            <h2 style={styles.title}>Document Review</h2>
                            <p style={styles.subtitle}>{document.requirement_name}</p>
                        </div>

                        <button type="button" style={styles.closeBtn} onClick={onClose}>
                            <X size={18} />
                        </button>
                    </div>

                    <div style={styles.divider} />

                    <div style={styles.body}>
                        <div style={styles.previewCol}>
                            {isPdf ? (
                                <iframe src={document.file_url} style={styles.previewFrame} title="document-preview" />
                            ) : (
                                <img src={document.file_url} style={styles.previewImage} alt="document-preview" />
                            )}
                        </div>

                        <div style={styles.detailsCol}>
                            <div style={styles.field}>
                                <label style={styles.label}>Supplier</label>
                                <div style={styles.value}>{document.supplier_name}</div>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Requirement</label>
                                <div style={styles.value}>{document.requirement_name}</div>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Document #</label>
                                <div style={styles.value}>{document.document_number}</div>
                            </div>

                            <div style={{
                                ...styles.field,
                                padding: "10px 12px",
                                borderRadius: "8px",
                                border: `1px solid ${document.is_expired || document.status === "EXPIRED"
                                        ? "#e8b4b4"
                                        : BORDER
                                    }`,
                                backgroundColor:
                                    document.is_expired || document.status === "EXPIRED"
                                        ? "#fff5f5"
                                        : "#faf9f7",
                            }}>
                                <label style={styles.label}>Expiration Date</label>
                                <div style={{
                                    ...styles.value,
                                    color:
                                        document.is_expired || document.status === "EXPIRED"
                                            ? CRIMSON_DARK
                                            : INK,
                                }}>
                                    {formatDateOnly(document.expiration_date)}
                                </div>
                                {(document.is_expired || document.status === "EXPIRED") && (
                                    <div style={{
                                        marginTop: "5px",
                                        fontSize: "11.5px",
                                        color: CRIMSON_DARK,
                                        lineHeight: 1.4,
                                    }}>
                                        This document has expired.
                                    </div>
                                )}
                                {document.is_expiring_soon &&
                                    !document.is_expired &&
                                    document.status !== "EXPIRED" && (
                                        <div style={{
                                            marginTop: "5px",
                                            fontSize: "11.5px",
                                            color: "#9a6700",
                                            lineHeight: 1.4,
                                        }}>
                                            This document expires soon.
                                        </div>
                                    )}
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Status</label>
                                <span style={styles.statusPill}>{document.status}</span>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Uploaded</label>
                                <div style={styles.value}>
                                    {new Date(document.uploaded_at).toLocaleString()}
                                </div>
                            </div>

                            {document.remarks ? (
                                <div style={styles.remarksBox}>
                                    <span style={styles.remarksTitle}>Previous Remarks</span>
                                    {document.remarks}
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div style={styles.actions}>
                        <HoverButton style={styles.cancelBtn} variant="outline" onClick={onClose}>
                            Close
                        </HoverButton>

                        <HoverLink
                            href={document.file_url}
                            target="_blank"
                            rel="noreferrer"
                            style={styles.downloadBtn}
                        >
                            Download
                        </HoverLink>

                        {document.status === "PENDING" ? (
                            <>
                                <HoverButton
                                    style={styles.rejectBtn}
                                    variant="outline"
                                    onClick={() => setShowReject(true)}
                                >
                                    Reject
                                </HoverButton>

                                <HoverButton
                                    style={styles.approveBtn}
                                    variant="solid"
                                    onClick={() => setShowApprove(true)}
                                >
                                    Approve
                                </HoverButton>
                            </>
                        ) : null}
                    </div>
                </div>
            </div>

            <ApproveDocumentModal
                show={showApprove}
                document={document}
                onClose={() => setShowApprove(false)}
                onUpdated={() => {
                    loadDocument();
                    onUpdated();
                }}
            />

            <RejectDocumentModal
                show={showReject}
                document={document}
                onClose={() => setShowReject(false)}
                onUpdated={() => {
                    loadDocument();
                    onUpdated();
                }}
            />
        </>
    );
};

export default DocumentReviewModal;

import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";

import { getDocumentDetails, updateDocument } from "../../services/supplierDocumentService";

import UpdateDocumentModal from "../../components/supplier/modals/UpdateDocumentModal";

import { uploadFile } from "../../services/uploadService";

import { ArrowLeft, Pencil, Download, Copy } from "lucide-react";

import { useAlert } from "../../contexts/useAlert";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* ============================================================
   RESPONSIVE STYLES
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .docdetails-container {
            container-type: inline-size;
            container-name: docdetails;
            width: 100%;
            min-width: 0;
        }

        @container docdetails (max-width: 900px) {
            .dd-main-grid {
                grid-template-columns: 1fr !important;
            }
            .dd-top-bar {
                flex-wrap: wrap !important;
                gap: 14px !important;
            }
            .dd-preview-frame {
                height: 420px !important;
            }
            .dd-preview-image {
                max-height: 480px !important;
                object-fit: contain !important;
                width: 100% !important;
            }
        }

        @container docdetails (max-width: 480px) {
            .dd-preview-frame {
                height: 320px !important;
            }
            .dd-preview-image {
                max-height: 340px !important;
            }
            .dd-top-actions {
                width: 100%;
                flex-direction: column;
            }
            .dd-top-actions > * {
                flex: 1;
                justify-content: center;
            }
        }
    `}</style>
);

const statusStyles = {
    APPROVED: { bg: "#dcf0e3", color: "#145c30", dot: "#1f8a4c", label: "APPROVED" },
    REJECTED: { bg: "#f4dede", color: CRIMSON_DARK, dot: "#c0392b", label: "REJECTED" },
    PENDING: { bg: "#fef3cd", color: "#7a5c0a", dot: "#c99a1f", label: "PENDING REVIEW" },
};

const styles = {
    page: { fontFamily },

    topBar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
    },
    topLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    backBtn: {
        width: "34px",
        height: "34px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        textDecoration: "none",
        flexShrink: 0,
    },
    pageTitle: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        margin: 0,
    },
    pageSubtitle: {
        fontSize: "14px",
        color: MUTED,
        margin: "6px 0 0",
        maxWidth: "580px",
        lineHeight: 1.5,
    },
    topActions: {
        display: "flex",
        gap: "10px",
    },
    updateBtn: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "7px",
        padding: "9px 18px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
    },
    downloadBtn: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "7px",
        padding: "9px 18px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: "#fff",
        cursor: "pointer",
        fontFamily,
        textDecoration: "none",
        whiteSpace: "nowrap",
    },

    mainGrid: {
        display: "grid",
        gridTemplateColumns: "360px minmax(320px, 1fr)",
        gap: "20px",
        alignItems: "start",
    },

    /* Left panel */
    infoPanel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        padding: "24px",
        minWidth: 0,
    },
    infoPanelTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: CRIMSON,
        margin: "0 0 20px",
    },
    fieldLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        margin: "0 0 4px",
        textTransform: "uppercase",
    },
    fieldValue: {
        fontSize: "15px",
        fontWeight: 700,
        color: INK,
        margin: "0 0 16px",
    },
    fieldValueCrimson: {
        fontSize: "14px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    copyBtn: {
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        color: MUTED,
        display: "flex",
        alignItems: "center",
    },
    docNumberRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "16px",
    },
    statusBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "12px",
        fontWeight: 700,
        padding: "5px 12px",
        borderRadius: "20px",
        margin: "0 0 16px",
    },
    statusDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
    },
    datesRow: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "16px",
    },
    divider: {
        height: "1px",
        backgroundColor: BORDER,
        margin: "4px 0 16px",
    },
    remarksBox: {
        backgroundColor: "#f6f5f2",
        borderLeft: `3px solid ${CRIMSON}`,
        borderRadius: "0 6px 6px 0",
        padding: "14px",
        fontSize: "13px",
        color: "#374151",
        lineHeight: 1.6,
        fontStyle: "italic",
        margin: 0,
    },

    /* Right panel */
    docPanel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        overflow: "hidden",
        minWidth: 0,
    },
    docPanelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 20px",
        borderBottom: `1px solid ${BORDER}`,
    },
    docHeaderLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minWidth: 0,
    },
    pdfIconBox: {
        width: "38px",
        height: "38px",
        borderRadius: "8px",
        backgroundColor: "#f4dede",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    docFileName: {
        fontSize: "15px",
        fontWeight: 700,
        color: INK,
        margin: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    docFileMeta: {
        fontSize: "12px",
        color: MUTED,
        margin: "2px 0 0",
    },

    /* Preview area */
    previewArea: {
        padding: 0,
        backgroundColor: "#fff",
        minHeight: "360px",
    },
};

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
        ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: hover ? (style.border || `1px solid #c9c9c9`) : style.border };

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

const DocumentDetails = () => {

    const { id } = useParams();

    const { showAlert } = useAlert();

    const [document, setDocument] = useState(null);
    const [updateOpen, setUpdateOpen] = useState(false);

    useEffect(() => {
        loadDocument();
    }, [id]);

    const loadDocument = async () => {
        try {
            const response = await getDocumentDetails(id);
            setDocument(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateDocument = async ({ documentNumber, expirationDate, file }) => {
        try {
            console.log("Uploading document...");
            const fileUrl = await uploadFile(file, "supplier_documents");
            await updateDocument(
                document.id,
                {
                    document_number: documentNumber,
                    expiration_date: expirationDate,
                    file_url: fileUrl
                }
            );
            showAlert({
                type: "success",
                title: "Success",
                message: "Document updated successfully"
            })

            await loadDocument();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Upload failed");
        }
    };

    if (!document) {
        return (
            <SupplierLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status" />
                    <p className="mt-3">Loading document...</p>
                </div>
            </SupplierLayout>
        );
    }

    const isPdf = document.file_url.toLowerCase().includes(".pdf");
    const fileName = decodeURIComponent(document.file_url.split("/").pop()).replace(/\s/g, "");
    const s = statusStyles[document.status] || statusStyles.PENDING;

    return (
        <SupplierLayout>
            <ResponsiveStyles />
            <div className="docdetails-container">
                <div style={styles.page}>

                    {/* Top bar */}
                    <div className="dd-top-bar" style={styles.topBar}>
                        <div style={styles.topLeft}>
                            <Link to="/supplier/requirements" style={styles.backBtn}>
                                <ArrowLeft size={16} color={CRIMSON} />
                            </Link>
                            <div>
                                <h1 style={styles.pageTitle}>Document Details</h1>
                                <p style={styles.pageSubtitle}>{document.requirement_name}</p>
                            </div>
                        </div>
                        <div className="dd-top-actions" style={styles.topActions}>
                            {document.status !== "PENDING" && (
                                <HoverButton
                                    style={styles.updateBtn}
                                    variant="outline"
                                    onClick={() => setUpdateOpen(true)}
                                >
                                    <Pencil size={14} />
                                    {document.status === "REJECTED" ? "Resubmit Document" : "Update Document"}
                                </HoverButton>
                            )}
                            <a
                                href={document.file_url}
                                target="_blank"
                                rel="noreferrer"
                                download
                                style={styles.downloadBtn}
                            >
                                <Download size={14} />
                                Download Document
                            </a>
                        </div>
                    </div>

                    {/* Main grid */}
                    <div className="dd-main-grid" style={styles.mainGrid}>

                        {/* Left — Document Information (always first, sits on top when stacked) */}
                        <div style={styles.infoPanel}>
                            <h2 style={styles.infoPanelTitle}>Document Information</h2>

                            <p style={styles.fieldLabel}>Requirement</p>
                            <p style={styles.fieldValue}>{document.requirement_name}</p>

                            <div style={styles.divider} />

                            <p style={styles.fieldLabel}>Document Number</p>
                            <div style={styles.docNumberRow}>
                                <span style={styles.fieldValueCrimson}>{document.document_number}</span>
                                <HoverButton style={styles.copyBtn} variant="outline">
                                    <Copy size={15} color={MUTED} />
                                </HoverButton>
                            </div>

                            <p style={styles.fieldLabel}>Status</p>
                            <div style={{ marginBottom: "16px" }}>
                                <span style={{ ...styles.statusBadge, backgroundColor: s.bg, color: s.color }}>
                                    <span style={{ ...styles.statusDot, backgroundColor: s.dot }} />
                                    {s.label}
                                </span>
                            </div>

                            <div style={styles.datesRow}>
                                <div>
                                    <p style={styles.fieldLabel}>Uploaded At</p>
                                    <p style={{ ...styles.fieldValue, margin: 0 }}>
                                        {new Date(document.uploaded_at).toLocaleString()}
                                    </p>
                                </div>
                                {document.reviewed_at && (
                                    <div>
                                        <p style={styles.fieldLabel}>Reviewed At</p>
                                        <p style={{ ...styles.fieldValue, margin: 0 }}>
                                            {new Date(document.reviewed_at).toLocaleString()}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {document.reviewed_by && (
                                <>
                                    <p style={styles.fieldLabel}>Reviewed By</p>
                                    <p style={styles.fieldValue}>{document.reviewed_by}</p>
                                </>
                            )}

                            {document.remarks && (
                                <>
                                    <div style={styles.divider} />
                                    <p style={styles.fieldLabel}>Reviewer Remarks</p>
                                    <p style={styles.remarksBox}>{document.remarks}</p>
                                </>
                            )}
                        </div>

                        {/* Right — Document Viewer (drops below the info panel when stacked) */}
                        <div style={styles.docPanel}>

                            <div style={styles.docPanelHeader}>
                                <div style={styles.docHeaderLeft}>
                                    <div style={styles.pdfIconBox}>
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M14 2v6h6" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M9 13h6M9 17h4" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={styles.docFileName}>{fileName}</p>
                                        <p style={styles.docFileMeta}>
                                            {isPdf ? "PDF Document" : "Image Document"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Preview area — real file. Height/size on the
                                iframe and image is overridden via the
                                dd-preview-frame / dd-preview-image classes
                                (see ResponsiveStyles) once the container
                                gets narrow, since an inline style can't be
                                changed by a container query on its own. */}
                            <div style={styles.previewArea}>
                                {isPdf ? (
                                    <iframe
                                        src={document.file_url}
                                        title="Document Preview"
                                        className="dd-preview-frame"
                                        style={{ width: "100%", height: "700px", border: "none", display: "block" }}
                                    />
                                ) : (
                                    <img
                                        src={document.file_url}
                                        alt="Document"
                                        className="dd-preview-image"
                                        style={{ width: "100%", height: "auto", display: "block" }}
                                    />
                                )}
                            </div>

                        </div>
                    </div>
                </div>

                {updateOpen && (
                    <UpdateDocumentModal
                        document={document}
                        onSubmit={handleUpdateDocument}
                        onClose={() => setUpdateOpen(false)}
                    />
                )}
            </div>
        </SupplierLayout>
    );
};

export default DocumentDetails;
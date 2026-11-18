import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import EditDocumentModal from "../../components/supplier/modals/EditAccreditation";
import { ArrowLeft, Pencil, Download, Copy, Eye, ZoomIn, ZoomOut, Printer } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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
    breadcrumb: {
        display: "none",
    },
    breadcrumbBold: {
        fontWeight: 700,
        color: INK,
    },
    topActions: {
        display: "flex",
        gap: "10px",
    },
    updateBtn: {
        display: "flex",
        alignItems: "center",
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
    },
    downloadBtn: {
        display: "flex",
        alignItems: "center",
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
    compliantBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        backgroundColor: "#dcf0e3",
        color: "#145c30",
        fontSize: "12px",
        fontWeight: 700,
        padding: "5px 12px",
        borderRadius: "20px",
        margin: "0 0 16px",
    },
    compliantDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        backgroundColor: "#1f8a4c",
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
    },
    docFileMeta: {
        fontSize: "12px",
        color: MUTED,
        margin: "2px 0 0",
    },
    previewModeBtn: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        padding: "8px 14px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
    },

    /* Document preview area */
    previewArea: {
        padding: "18px",
        backgroundColor: "#f0eeeb",
        minHeight: "360px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        position: "relative",
    },
    dashedBorder: {
        border: `2px dashed #c9a0a4`,
        borderRadius: "10px",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        alignItems: "stretch",
    },
    skeletonBar: {
        height: "14px",
        borderRadius: "4px",
        backgroundColor: "#d9d5cf",
    },
    skeletonBarShort: {
        height: "14px",
        width: "60%",
        borderRadius: "4px",
        backgroundColor: "#d9d5cf",
    },

    /* Secure preview card */
    secureCard: {
        backgroundColor: "#fff",
        borderRadius: "12px",
        padding: "28px 24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        margin: "8px 0",
        border: `1px solid ${BORDER}`,
    },
    eyeIconBox: {
        width: "60px",
        height: "60px",
        borderRadius: "12px",
        backgroundColor: "#f4dede",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "14px",
    },
    secureTitle: {
        fontSize: "17px",
        fontWeight: 700,
        color: INK,
        margin: "0 0 8px",
    },
    secureDesc: {
        fontSize: "13px",
        color: MUTED,
        margin: "0 0 18px",
        lineHeight: 1.5,
    },
    progressTrack: {
        width: "100%",
        height: "6px",
        borderRadius: "3px",
        backgroundColor: "#e8e6e1",
        marginBottom: "8px",
        overflow: "hidden",
    },
    progressFill: {
        width: "55%",
        height: "100%",
        borderRadius: "3px",
        backgroundColor: CRIMSON,
    },
    loadingText: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
    },

    /* Footer */
    docFooter: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 20px",
        borderTop: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
    },
    footerActions: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
    },
    footerBtn: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        background: "none",
        border: "none",
        padding: 0,
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
    },
    fingerprint: {
        fontSize: "12px",
        color: MUTED,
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

const ViewAccreditation = () => {
    const navigate = useNavigate();
    const [editOpen, setEditOpen] = useState(false);

    return (
        <SupplierLayout>
            <div style={styles.page}>

                {/* Top bar */}
                <div style={styles.topBar}>
                    <div style={styles.topLeft}>
                        <HoverButton
                            type="button"
                            style={styles.backBtn}
                            variant="outline"
                            onClick={() => navigate(-1)}
                        >
                            <ArrowLeft size={16} color={CRIMSON} />
                        </HoverButton>
                        <div>
                            <h1 style={styles.pageTitle}>Document Details</h1>
                            <p style={styles.pageSubtitle}>Review the document details and compliance status for this accreditation record.</p>
                        </div>
                    </div>
                    <div style={styles.topActions}>
                        <HoverButton style={styles.updateBtn} variant="outline" onClick={() => setEditOpen(true)}>
                            <Pencil size={14} />
                            Update Document
                        </HoverButton>
                        <HoverButton style={styles.downloadBtn} variant="solid">
                            <Download size={14} />
                            Download Document
                        </HoverButton>
                    </div>
                </div>

                {/* Main grid */}
                <div style={styles.mainGrid}>

                    {/* Left - Document Information */}
                    <div style={styles.infoPanel}>
                        <h2 style={styles.infoPanelTitle}>Document Information</h2>

                        <p style={styles.fieldLabel}>Requirement Name</p>
                        <p style={styles.fieldValue}>BIR Registration</p>

                        <div style={styles.divider} />

                        <p style={styles.fieldLabel}>Document Number</p>
                        <div style={styles.docNumberRow}>
                            <span style={styles.fieldValueCrimson}>BIR-2023-88921</span>
                            <HoverButton style={styles.copyBtn} variant="outline">
                                <Copy size={15} color={MUTED} />
                            </HoverButton>
                        </div>

                        <p style={styles.fieldLabel}>Compliance Status</p>
                        <div style={{ marginBottom: "16px" }}>
                            <span style={styles.compliantBadge}>
                                <span style={styles.compliantDot} />
                                COMPLIANT
                            </span>
                        </div>

                        <div style={styles.datesRow}>
                            <div>
                                <p style={styles.fieldLabel}>Uploaded At</p>
                                <p style={{ ...styles.fieldValue, margin: 0 }}>Oct 24, 2023</p>
                            </div>
                            <div>
                                <p style={styles.fieldLabel}>Reviewed At</p>
                                <p style={{ ...styles.fieldValue, margin: 0 }}>Oct 26, 2023</p>
                            </div>
                        </div>

                        <div style={styles.divider} />

                        <p style={styles.fieldLabel}>Reviewer Remarks</p>
                        <p style={styles.remarksBox}>
                            "Document is verified and compliant with current 2023 fiscal year
                            regulations. All stamps and signatures are authentic and clearly
                            visible in the provided digital scan."
                        </p>
                    </div>

                    {/* Right - Document Viewer */}
                    <div style={styles.docPanel}>

                        {/* Header */}
                        <div style={styles.docPanelHeader}>
                            <div style={styles.docHeaderLeft}>
                                <div style={styles.pdfIconBox}>
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M14 2v6h6" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M9 13h6M9 17h4" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div>
                                    <p style={styles.docFileName}>BIR_2023.pdf</p>
                                    <p style={styles.docFileMeta}>PDF Document &bull; 2.4 MB &bull; High Resolution</p>
                                </div>
                            </div>
                            <HoverButton style={styles.previewModeBtn} variant="outline">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
                                Preview Mode
                            </HoverButton>
                        </div>

                        {/* Preview area */}
                        <div style={styles.previewArea}>
                            <div style={styles.dashedBorder}>
                                {/* Top skeleton bars */}
                                <div style={styles.skeletonBar} />
                                <div style={styles.skeletonBarShort} />
                                <div style={{ height: "8px" }} />

                                {/* Secure card */}
                                <div style={styles.secureCard}>
                                    <div style={styles.eyeIconBox}>
                                        <Eye size={28} color={CRIMSON} strokeWidth={1.5} />
                                    </div>
                                    <p style={styles.secureTitle}>Secure Document Preview</p>
                                    <p style={styles.secureDesc}>
                                        You are viewing a secure procurement document. This view
                                        is audited and logged.
                                    </p>
                                    <div style={styles.progressTrack}>
                                        <div style={styles.progressFill} />
                                    </div>
                                    <p style={styles.loadingText}>LOADING HIGH-RES TEXTURES...</p>
                                </div>

                                {/* Bottom skeleton bars */}
                                <div style={{ height: "8px" }} />
                                <div style={styles.skeletonBar} />
                                <div style={styles.skeletonBarShort} />
                                <div style={styles.skeletonBar} />
                            </div>
                        </div>

                        {/* Footer */}
                        <div style={styles.docFooter}>
                            <div style={styles.footerActions}>
                                <HoverButton style={styles.footerBtn} variant="outline">
                                    <ZoomIn size={14} /> Zoom In
                                </HoverButton>
                                <HoverButton style={styles.footerBtn} variant="outline">
                                    <ZoomOut size={14} /> Zoom Out
                                </HoverButton>
                                <HoverButton style={styles.footerBtn} variant="outline">
                                    <Printer size={14} /> Print
                                </HoverButton>
                            </div>
                            <span style={styles.fingerprint}>
                                Document ID Verification Fingerprint: AX78-9902-BIR-LLC
                            </span>
                        </div>

                    </div>
                    {editOpen && (
                        <EditDocumentModal
                            onClose={() => setEditOpen(false)}
                            initialData={{ requirementName: "BIR Registration", docNumber: "BIR-2023-88921" }}
                        />
                    )}
                </div>
            </div>
        </SupplierLayout>
    );
};

export default ViewAccreditation;
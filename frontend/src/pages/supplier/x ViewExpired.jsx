import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import UploadAccreditationModal from "../../components/supplier/modals/UploadAccreditationModal";
import {
    ArrowLeft,
    Upload,
    Download,
    Copy,
    Eye,
    ZoomIn,
    ZoomOut,
    Printer,
    AlertTriangle,
    Bell,
} from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* ============================================================
   RESPONSIVE STYLES
   Same container-query approach as DocumentDetails — a browser
   media query wouldn't react to SupplierLayout's sidebar eating
   horizontal space, so this uses container queries on the page
   wrapper instead.

   Breakpoints match DocumentDetails exactly, per spec:
   - 900px: grid collapses to one column, top bar wraps, the
     mock preview area shrinks a bit. Buttons stay their normal
     size here — they just wrap onto their own line if needed.
   - 480px (true mobile): action buttons go full-width and stack,
     the "ACTION REQUIRED" pill goes full-width too, and the
     footer (zoom/print row + fingerprint text) stacks instead of
     staying on one line.
============================================================ */
const ResponsiveStyles = () => (
    <style>{`
        .viewexpired-container {
            container-type: inline-size;
            container-name: viewexpired;
            width: 100%;
            min-width: 0;
        }

        @container viewexpired (max-width: 900px) {
            .dd-main-grid {
                grid-template-columns: 1fr !important;
            }
            .dd-top-bar {
                flex-wrap: wrap !important;
                gap: 14px !important;
            }
            .dd-top-right {
                flex-wrap: wrap !important;
                width: 100%;
            }
            .dd-preview-area {
                min-height: 320px !important;
            }
        }

        @container viewexpired (max-width: 480px) {
            .dd-top-actions {
                width: 100%;
                flex-direction: column;
            }
            .dd-top-actions > * {
                flex: 1;
                justify-content: center;
            }
            .dd-action-box {
                width: 100%;
                justify-content: center;
            }
            .dd-preview-area {
                padding: 14px !important;
            }
            .dd-footer {
                flex-direction: column !important;
                align-items: flex-start !important;
                gap: 10px !important;
            }
        }
    `}</style>
);

const styles = {
    page: { fontFamily },

    /* Top bar */
    topBar: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: "20px",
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
        flexShrink: 0,
    },
    pageTitle: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        margin: 0,
    },
    breadcrumb: {
        fontSize: "13px",
        color: MUTED,
        margin: "3px 0 0",
    },
    breadcrumbBold: {
        fontWeight: 700,
        color: INK,
    },
    topRight: {
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
    },
    topActions: {
        display: "flex",
        gap: "10px",
    },
    uploadBtn: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "7px",
        padding: "9px 18px",
        borderRadius: "8px",
        border: `1.5px solid ${CRIMSON}`,
        backgroundColor: "#fff",
        fontSize: "14px",
        fontWeight: 600,
        color: CRIMSON,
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
        backgroundColor: CRIMSON_DARK,
        fontSize: "14px",
        fontWeight: 600,
        color: "#fff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
    },

    /* Alert banner */
    alertBanner: {
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        backgroundColor: "#fdf0f0",
        border: `1px solid #f5c0c0`,
        borderLeft: `4px solid ${CRIMSON}`,
        borderRadius: "10px",
        padding: "14px 18px",
        marginBottom: "20px",
    },
    alertTitle: {
        fontSize: "14px",
        fontWeight: 700,
        color: CRIMSON,
        margin: "0 0 4px",
    },
    alertDesc: {
        fontSize: "13px",
        color: "#7a3030",
        margin: 0,
        lineHeight: 1.5,
    },

    /* Main grid */
    mainGrid: {
        display: "grid",
        gridTemplateColumns: "360px minmax(320px, 1fr)",
        gap: "20px",
        alignItems: "start",
    },

    /* Left panel */
    leftCol: {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        minWidth: 0,
    },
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
    divider: {
        height: "1px",
        backgroundColor: BORDER,
        margin: "4px 0 16px",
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
    docNumberRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "16px",
    },
    fieldValueCrimson: {
        fontSize: "14px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },
    copyBtn: {
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
    },
    expiredBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        backgroundColor: CRIMSON_DARK,
        color: "#fff",
        fontSize: "12px",
        fontWeight: 700,
        padding: "5px 14px",
        borderRadius: "20px",
        marginBottom: "16px",
    },
    expiredDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        backgroundColor: "#ff8a8a",
    },
    expiryValue: {
        fontSize: "15px",
        fontWeight: 700,
        color: CRIMSON,
        margin: "0 0 16px",
    },
    datesRow: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "16px",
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

    /* Action required box */
    actionBox: {
        borderRadius: "12px",
        border: `1px solid #f5c0c0`,
        backgroundColor: "#fdf0f0",
        padding: "9px 16px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        minHeight: "42px",
    },
    actionTitle: {
        fontSize: "12px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
        letterSpacing: "0.03em",
    },

    /* Right — Document Viewer */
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
        flexWrap: "wrap",
        gap: "10px",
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
        border: `1.5px solid ${BORDER}`,
        backgroundColor: "#fff",
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
    },

    /* Preview area */
    previewArea: {
        padding: "20px",
        backgroundColor: "#f0eeeb",
        minHeight: "400px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    },
    dashedBorder: {
        border: `2px dashed #c9a0a4`,
        borderRadius: "10px",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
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
    secureCard: {
        backgroundColor: "#fff",
        borderRadius: "12px",
        padding: "28px 24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        border: `1px solid ${BORDER}`,
        margin: "8px 0",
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
        flexWrap: "wrap",
    },
    footerActions: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        flexWrap: "wrap",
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
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: hover ? style.border : style.border };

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

const ViewExpired = () => {
    const navigate = useNavigate();
    const [uploadModalOpen, setUploadModalOpen] = useState(false);

    return (
        <SupplierLayout>
            <ResponsiveStyles />
            <div className="viewexpired-container">
                <div style={styles.page}>

                    {/* Top bar */}
                    <div className="dd-top-bar" style={styles.topBar}>
                        <div style={styles.topLeft}>
                            <HoverButton style={styles.backBtn} variant="outline" onClick={() => navigate(-1)}>
                                <ArrowLeft size={16} color={INK} />
                            </HoverButton>
                            <div>
                                <h1 style={styles.pageTitle}>Document Details</h1>
                                <p style={styles.breadcrumb}>
                                    Compliance &amp; Regulatory &nbsp;›&nbsp;{" "}
                                    <span style={styles.breadcrumbBold}>BIR Registration</span>
                                </p>
                            </div>
                        </div>
                        <div className="dd-top-right" style={styles.topRight}>
                            <div className="dd-action-box" style={styles.actionBox}>
                                <Bell size={16} color={CRIMSON} style={{ flexShrink: 0 }} />
                                <p style={styles.actionTitle}>ACTION REQUIRED</p>
                            </div>
                            <div className="dd-top-actions" style={styles.topActions}>
                                <HoverButton style={styles.uploadBtn} variant="outline" onClick={() => setUploadModalOpen(true)}>
                                    <Upload size={14} />
                                    Upload Document
                                </HoverButton>
                                <HoverButton style={styles.downloadBtn} variant="solid">
                                    <Download size={14} />
                                    Download Document
                                </HoverButton>
                            </div>
                        </div>
                    </div>

                    {/* Compliance Alert */}
                    <div style={styles.alertBanner}>
                        <AlertTriangle size={18} color={CRIMSON} style={{ flexShrink: 0, marginTop: "1px" }} />
                        <div>
                            <p style={styles.alertTitle}>Compliance Alert</p>
                            <p style={styles.alertDesc}>
                                This document has expired as of Dec 31, 2022. A valid replacement is required
                                immediately to maintain regulatory compliance and avoid service interruptions.
                            </p>
                        </div>
                    </div>

                    {/* Main grid */}
                    <div className="dd-main-grid" style={styles.mainGrid}>

                        {/* Left column */}
                        <div style={styles.leftCol}>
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
                                    <span style={styles.expiredBadge}>
                                        <span style={styles.expiredDot} />
                                        EXPIRED
                                    </span>
                                </div>

                                <p style={styles.fieldLabel}>Expiry Date</p>
                                <p style={styles.expiryValue}>Dec 31, 2022</p>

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

                        </div>

                        {/* Right — Document Viewer */}
                        <div style={styles.docPanel}>
                            <div style={styles.docPanelHeader}>
                                <div style={styles.docHeaderLeft}>
                                    <div style={styles.pdfIconBox}>
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M14 2v6h6" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M9 13h6M9 17h4" stroke={CRIMSON} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={styles.docFileName}>BIR_2023.pdf</p>
                                        <p style={styles.docFileMeta}>PDF Document &bull; 2.4 MB &bull; High Resolution</p>
                                    </div>
                                </div>
                                <HoverButton style={styles.previewModeBtn} variant="outline">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
                                    </svg>
                                    Preview Mode
                                </HoverButton>
                            </div>

                            {/* Preview area */}
                            <div className="dd-preview-area" style={styles.previewArea}>
                                <div style={styles.dashedBorder}>
                                    <div style={styles.skeletonBar} />
                                    <div style={styles.skeletonBarShort} />
                                    <div style={{ height: "8px" }} />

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

                                    <div style={{ height: "8px" }} />
                                    <div style={styles.skeletonBar} />
                                    <div style={styles.skeletonBarShort} />
                                    <div style={styles.skeletonBar} />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="dd-footer" style={styles.docFooter}>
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
                    </div>
                    {uploadModalOpen && (
                        <UploadAccreditationModal onClose={() => setUploadModalOpen(false)} />
                    )}
                </div>
            </div>
        </SupplierLayout>
    );
};

export default ViewExpired;

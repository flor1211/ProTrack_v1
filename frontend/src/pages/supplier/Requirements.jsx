import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { getRequirements, getMyDocuments, uploadDocument } from "../../services/supplierDocumentService";

import UploadDocumentModal from "../../components/supplier/modals/UploadDocumentModal";

import { uploadFile } from "../../services/uploadService";

import { useAlert } from "../../contexts/useAlert";

import {
    FileText,
    Search,
    SlidersHorizontal,
} from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const ResponsiveStyles = () => (
    <style>{`
        .req-container {
            container-type: inline-size;
            container-name: req;
            width: 100%;
            min-width: 0;
        }

        @container req (max-width: 700px) {
            .req-grid {
                grid-template-columns: 1fr !important;
            }
            .req-bottom-row {
                flex-direction: column !important;
                align-items: stretch !important;
            }
            .req-doc-number {
                margin-bottom: 10px;
            }
            .req-outline-btn,
            .req-solid-btn {
                width: 100% !important;
                justify-content: center !important;
            }
        }
    `}</style>
);

const statusStyles = {
    COMPLIANT: { bg: "#dcf0e3", color: "#145c30" },
    PENDING: { bg: "#fef3cd", color: "#7a5c0a" },
    REJECTED: { bg: "#f4dede", color: "#5c1018" },
    EXPIRED: { bg: "#f4dede", color: "#5c1018" },
    MISSING: { bg: "#f0f0f0", color: MUTED },
};

const getLocalDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const isDocumentExpired = (document) =>
    document?.status === "EXPIRED" ||
    Boolean(
        document?.expiration_date &&
        document.expiration_date < getLocalDateString()
    );

const formatDateOnly = (date) => {
    if (!date) return "No expiration date";
    const match = String(date).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const parsed = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";
    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const styles = {
    page: { fontFamily },

    /* Status banner */
    banner: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        padding: "22px 26px",
        marginBottom: "20px",
    },
    bannerTop: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
    },
    bannerLeft: {},
    bannerTitle: {
        fontSize: "18px",
        fontWeight: 800,
        color: INK,
        margin: "0 0 3px",
    },
    bannerSub: {
        fontSize: "13px",
        color: MUTED,
        margin: 0,
    },
    bannerRight: {
        textAlign: "right",
    },
    bannerPct: {
        fontSize: "36px",
        fontWeight: 800,
        color: CRIMSON,
        lineHeight: 1,
        margin: 0,
    },
    bannerPctLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: CRIMSON,
        margin: "2px 0 0",
    },
    progressTrack: {
        marginTop: "16px",
        height: "8px",
        borderRadius: "4px",
        backgroundColor: "#e8e6e1",
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: "4px",
        backgroundColor: CRIMSON,
    },
    bannerDivider: {
        height: "1px",
        backgroundColor: BORDER,
        margin: "18px 0 14px",
    },

    /* Search bar */
    searchRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "18px",
    },
    searchWrap: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        gap: "10px",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        padding: "10px 14px",
    },
    searchInput: {
        flex: 1,
        border: "none",
        outline: "none",
        fontSize: "14px",
        color: INK,
        backgroundColor: "transparent",
        fontFamily,
    },
    filterBtn: {
        width: "42px",
        height: "42px",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
    },

    /* Section label */
    sectionLabel: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "10px",
        width: "100%",
    },
    sectionLabelText: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
    },
    sectionCount: {
        fontSize: "11px",
        fontWeight: 700,
        backgroundColor: "#e8e6e1",
        color: MUTED,
        padding: "2px 10px",
        borderRadius: "20px",
    },

    /* Grid — 2 columns by default, collapses to 1 only via the
       container query above once there's no room for 2. */
    grid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
    },

    /* Card */
    card: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        padding: "18px",
        minWidth: 0,
    },
    cardTop: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "10px",
        marginBottom: "14px",
    },
    cardLeft: {
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        minWidth: 0,
    },
    iconBox: {
        width: "42px",
        height: "42px",
        borderRadius: "10px",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    cardTitle: {
        fontSize: "15px",
        fontWeight: 700,
        color: INK,
        margin: 0,
    },
    cardSub: {
        fontSize: "12px",
        color: MUTED,
        margin: "3px 0 0",
    },
    badge: {
        display: "inline-block",
        borderRadius: "6px",
        padding: "3px 10px",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
        flexShrink: 0,
    },

    /* Document Number + button share a row by default (original
       layout). Only the container query above stacks them. */
    docNumberRow: {
        fontSize: "12px",
        color: MUTED,
        margin: 0,
    },
    bottomRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "10px",
        marginTop: "8px",
    },
    smallOutlineBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "7px 14px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        fontSize: "12px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        textDecoration: "none",
        whiteSpace: "nowrap",
        flexShrink: 0,
    },
    smallSolidBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "7px 14px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "12px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        textDecoration: "none",
        flexShrink: 0,
    },
    emptyState: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        padding: "40px 20px",
        textAlign: "center",
        color: MUTED,
        fontSize: "14px",
    },
};

const HoverButton = ({ style, variant = "outline", children, as = "button", className, ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
        ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: hover ? `1px solid #c9c9c9` : style.border };

    const Tag = as;

    return (
        <Tag
            type={as === "button" ? "button" : undefined}
            className={className}
            style={{ ...style, ...hoverStyle }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </Tag>
    );
};

const RequirementCard = ({ requirement, uploaded, onOpenUpload }) => {
    const navigate = useNavigate();

    let status = "MISSING";
    if (uploaded) {
        if (isDocumentExpired(uploaded)) status = "EXPIRED";
        else if (uploaded.status === "APPROVED") status = "COMPLIANT";
        else if (uploaded.status === "REJECTED") status = "REJECTED";
        else status = "PENDING";
    }

    const s = statusStyles[status] || statusStyles.MISSING;

    return (
        <div style={styles.card}>
            <div style={styles.cardTop}>
                <div style={styles.cardLeft}>
                    <div style={styles.iconBox}>
                        <FileText size={20} color="var(--brand-primary-foreground)" strokeWidth={1.8} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <p style={styles.cardTitle}>{requirement.name}</p>
                        <p style={styles.cardSub}>{requirement.description}</p>
                    </div>
                </div>
                <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
                    {status}
                </span>
            </div>

            <div className="req-bottom-row" style={styles.bottomRow}>
                <span className="req-doc-number" style={styles.docNumberRow}>
                    {uploaded
                        ? `Document Number: ${uploaded.document_number}`
                        : "No submission found"}
                </span>

                {uploaded ? (
                    <HoverButton
                        as="a"
                        href={`/supplier/documents/${uploaded.id}`}
                        onClick={(e) => {
                            e.preventDefault();
                            navigate(`/supplier/documents/${uploaded.id}`);
                        }}
                        className="req-solid-btn"
                        style={styles.smallSolidBtn}
                        variant="solid"
                    >
                        View Details
                    </HoverButton>
                ) : (
                    <HoverButton
                        className="req-solid-btn"
                        style={styles.smallSolidBtn}
                        variant="solid"
                        onClick={onOpenUpload}
                    >
                        Upload Document
                    </HoverButton>
                )}
            </div>

            {uploaded && (
                <div style={{
                    marginTop: "12px",
                    paddingTop: "10px",
                    borderTop: `1px solid ${BORDER}`,
                    fontSize: "12px",
                    color: isDocumentExpired(uploaded) ? "#5c1018" : MUTED,
                    fontWeight: isDocumentExpired(uploaded) ? 700 : 500,
                }}>
                    <span style={{ fontWeight: 700 }}>Expiration Date: </span>
                    {formatDateOnly(uploaded.expiration_date)}
                    {isDocumentExpired(uploaded) && (
                        <span style={{ display: "block", marginTop: "4px" }}>
                            This document has expired. Please submit an updated document.
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

const Requirements = () => {

    const { showAlert } = useAlert();
    const [requirements, setRequirements] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [search, setSearch] = useState("");
    const [uploadOpen, setUploadOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [requirementsRes, documentsRes] = await Promise.all([
                getRequirements(),
                getMyDocuments(),
            ]);

            setRequirements(requirementsRes.data);
            setDocuments(documentsRes.data);

        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "An Error Occured",
                message: error.response?.data?.message || "Failed to fetch documents. Try again later."
            })
        }
    };

    const handleUploadDocument = async ({ requirementId, documentNumber, expirationDate, file }) => {
        try {
            console.log("Uploading document...");

            const fileUrl = await uploadFile(file, "supplier_documents");
            console.log({
                document_number: documentNumber,
                expiration_date: expirationDate,
                file_url: fileUrl,
            });

            await uploadDocument({
                requirement_id: requirementId,
                document_number: documentNumber,
                expiration_date: expirationDate,
                file_url: fileUrl,
            });

            showAlert({
                type: "success",
                title: "Success",
                message: "Document uploaded successfully"
            })
            await loadData();

        } catch (error) {
            console.error(error);
            // alert(error.response?.data?.message || "Upload failed");
            showAlert({
                type: "failed",
                title: "Upload Failed",
                message: error.response?.data?.message || "Upload failed. Please try again later"
            })
        }
    };

    const filteredRequirements = requirements.filter((r) =>
        r.name.toLowerCase().includes(search.toLowerCase())
    );

    const compliantCount = requirements.filter((r) => {
        const uploaded = documents.find((doc) => doc.requirement === r.id);
        return uploaded && uploaded.status === "APPROVED" && !isDocumentExpired(uploaded);
    }).length;

    const compliancePct = requirements.length
        ? Math.round((compliantCount / requirements.length) * 100)
        : 0;

    return (
        <SupplierLayout>
            <ResponsiveStyles />
            <div className="req-container">
                <div style={styles.page}>
                    <PageHeader
                        title="Requirements"
                        subtitle="Manage accreditation requirements"
                    />

                    {/* Status banner (status + progress + section label, one container) */}
                    <div style={styles.banner}>
                        <div style={styles.bannerTop}>
                            <div style={styles.bannerLeft}>
                                <p style={styles.bannerTitle}>Requirements Status</p>
                                <p style={styles.bannerSub}>
                                    {compliantCount} of {requirements.length} requirements compliant
                                </p>
                            </div>
                            <div style={styles.bannerRight}>
                                <p style={styles.bannerPct}>{compliancePct}%</p>
                                <p style={styles.bannerPctLabel}>COMPLIANT</p>
                            </div>
                        </div>

                        <div style={styles.progressTrack}>
                            <div style={{ ...styles.progressFill, width: `${compliancePct}%` }} />
                        </div>

                        <div style={styles.bannerDivider} />

                        <div style={styles.sectionLabel}>
                            <span style={styles.sectionLabelText}>DOCUMENT REQUIREMENTS</span>
                            <span style={styles.sectionCount}>
                                {filteredRequirements.length} Requirement{filteredRequirements.length !== 1 ? "s" : ""}
                            </span>
                        </div>
                    </div>

                    {/* Search */}
                    <div style={styles.searchRow}>
                        <div style={styles.searchWrap}>
                            <Search size={16} color={MUTED} />
                            <input
                                style={styles.searchInput}
                                placeholder="Search requirements..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <HoverButton style={styles.filterBtn} variant="outline">
                            <SlidersHorizontal size={17} color={MUTED} />
                        </HoverButton>
                    </div>

                    {/* Grid */}
                    {filteredRequirements.length > 0 ? (
                        <div className="req-grid" style={styles.grid}>
                            {filteredRequirements.map((requirement) => {
                                const uploaded = documents.find(
                                    (doc) => doc.requirement === requirement.id
                                );
                                return (
                                    <RequirementCard
                                        key={requirement.id}
                                        requirement={requirement}
                                        uploaded={uploaded}
                                        onOpenUpload={() => setUploadOpen(true)}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div style={styles.emptyState}>
                            No requirements found.
                        </div>
                    )}

                    {uploadOpen && (
                        <UploadDocumentModal
                            requirements={requirements}
                            onSubmit={handleUploadDocument}
                            onClose={() => setUploadOpen(false)}
                        />
                    )}
                </div>
            </div>
        </SupplierLayout>
    );
};

export default Requirements;

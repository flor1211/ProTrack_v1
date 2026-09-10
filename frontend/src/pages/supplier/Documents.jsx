import { useNavigate } from "react-router-dom";
import { useState } from "react";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import UploadAccreditationModal from "../../components/supplier/modals/UploadAccreditationModal";


import {
    FileText,
    Building2,
    Award,
    Store,
    FileX,
    Eye,
    History,
    Upload,
    Download,
    PlusCircle,
    Search,
    SlidersHorizontal,
} from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const SUBTLE_BG = "#f6f5f2";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const documents = [
    {
        id: 1,
        icon: FileText,
        iconBg: CRIMSON,
        iconColor: "#ffffff",
        title: "BIR Registration",
        subtitle: "Updated: 12 Jan 2024",
        status: "COMPLIANT",
        actions: [
            { label: "View", icon: Eye, variant: "outline", to: "/supplier/viewaccreditation" },
            { label: "History", icon: History, variant: "outline" },
        ],
    },
    {
        id: 2,
        icon: Building2,
        iconBg: CRIMSON,
        iconColor: "#ffffff",
        title: "SEC/DTI Registration",
        subtitle: "Submitted: 15 Oct 2023",
        status: "PENDING",
        actions: [
            { label: "View", icon: Eye, variant: "outline", to: "/supplier/viewaccreditation" },
            { label: "Re-upload", icon: Upload, variant: "outline", modal: "upload" },
        ],
    },
    {
        id: 3,
        icon: Award,
        iconBg: CRIMSON,
        iconColor: "#ffffff",
        title: "PhilGEPS Certificate",
        subtitle: "Platinum Member",
        status: "COMPLIANT",
        actions: [
            { label: "View", icon: Eye, variant: "outline", to: "/supplier/viewaccreditation" },
            { label: "Download Document", icon: Download, variant: "outline" },
        ],
    },
    {
        id: 4,
        icon: Store,
        iconBg: CRIMSON,
        iconColor: "#ffffff",
        title: "Business Permit",
        subtitle: "Expired: 01 Jan 2024",
        subtitleColor: CRIMSON,
        status: "EXPIRED",
        actions: [
            { label: "View", icon: Eye, variant: "outline", to: "/supplier/viewexpired" },
            { label: "Upload New", icon: Upload, variant: "solid", modal: "upload" },
        ],
    },
    {
        id: 5,
        icon: FileX,
        iconBg: CRIMSON,
        iconColor: "#ffffff",
        title: "Tax Clearance",
        subtitle: "No submission found",
        status: "MISSING",
        actions: [
            { label: "Add Document", icon: PlusCircle, variant: "solid", modal: "upload" },
        ],
    },
];

const statusStyles = {
    COMPLIANT: { bg: "#dcf0e3", color: "#145c30" },
    PENDING:   { bg: "#fef3cd", color: "#7a5c0a" },
    EXPIRED:   { bg: "#f4dede", color: CRIMSON_DARK },
    MISSING:   { bg: "#f0f0f0", color: MUTED },
};

const styles = {
    page: { fontFamily },

    /* Status banner */
    banner: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        padding: "22px 26px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "20px",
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
        width: "80%",
        height: "100%",
        borderRadius: "4px",
        backgroundColor: CRIMSON,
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
        marginBottom: "14px",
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

    /* Document grid.
       `repeat(auto-fit, minmax(300px, 1fr))` instead of a fixed
       `1fr 1fr`: the browser fits as many 300px-minimum columns as
       actually exist in the real available width, and falls back to
       a single column on its own when there isn't room for two. No
       breakpoint number to get wrong, and it can't force a card
       partially off-screen the way a fixed two-column grid can. */
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "14px",
    },

    /* Document card */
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

    /* Actions always stack in their own full-width column below the
       card's details — never side-by-side, never sharing a row with
       the subtitle/doc info. */
    actionsRow: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        width: "100%",
    },
    actionsCenter: {
        display: "flex",
        flexDirection: "column",
        width: "100%",
    },
    outlineBtn: {
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        padding: "10px 0",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#fff",
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
    },
    solidBtn: {
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        padding: "10px 0",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "13px",
        fontWeight: 600,
        color: "#fff",
        cursor: "pointer",
        fontFamily,
    },

    /* Full-width card (odd last item) */
    cardFull: {
        gridColumn: "1 / -1",
    },
};

const StatusBadge = ({ status }) => {
    const s = statusStyles[status] || { bg: "#f0f0f0", color: MUTED };
    return (
        <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
            {status}
        </span>
    );
};

const HoverButton = ({ style, variant = "outline", children, onClick, ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
        ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: hover ? `1px solid #c9c9c9` : style.border };

    return (
        <button
            type="button"
            style={{ ...style, ...hoverStyle }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
};

const DocCard = ({ doc, full, onOpenUpload }) => {
    const navigate = useNavigate();
    const Icon = doc.icon;
    return (
        <div style={{ ...styles.card, ...(full ? styles.cardFull : {}) }}>
            <div style={styles.cardTop}>
                <div style={styles.cardLeft}>
                    <div style={{ ...styles.iconBox, backgroundColor: doc.iconBg }}>
                        <Icon size={20} color={doc.iconColor} strokeWidth={1.8} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <p style={styles.cardTitle}>{doc.title}</p>
                        <p style={{ ...styles.cardSub, color: doc.subtitleColor || MUTED }}>
                            {doc.subtitle}
                        </p>
                    </div>
                </div>
                <StatusBadge status={doc.status} />
            </div>
            {doc.actions.length === 1 ? (
                <div style={styles.actionsCenter}>
                    {doc.actions.map((action) => {
                        const AIcon = action.icon;
                        const btn = action.variant === "solid" ? styles.solidBtn : styles.outlineBtn;
                        return (
                            <HoverButton
                                key={action.label}
                                style={btn}
                                variant={action.variant}
                                onClick={action.modal === "upload" ? onOpenUpload : action.to ? () => navigate(action.to) : undefined}
                            >
                                <AIcon size={13} strokeWidth={2} />
                                {action.label}
                            </HoverButton>
                        );
                    })}
                </div>
            ) : (
                <div style={styles.actionsRow}>
                    {doc.actions.map((action) => {
                        const AIcon = action.icon;
                        const btn = action.variant === "solid" ? styles.solidBtn : styles.outlineBtn;
                        return (
                            <HoverButton
                                key={action.label}
                                style={btn}
                                variant={action.variant}
                                onClick={action.modal === "upload" ? onOpenUpload : action.to ? () => navigate(action.to) : undefined}
                            >
                                <AIcon size={13} strokeWidth={2} />
                                {action.label}
                            </HoverButton>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const Accreditation = () => {
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [selectedRequirement, setSelectedRequirement] = useState("");

    const handleOpenUpload = (requirement) => {
        setSelectedRequirement(requirement || "");
        setUploadModalOpen(true);
    };

    return (
        <SupplierLayout>
            <div style={styles.page}>
                <PageHeader
                    title="Accreditation"
                    subtitle="Manage your accreditation records"
                />

                {/* Status banner */}
                <div style={styles.banner}>
                    <div style={styles.bannerLeft}>
                        <p style={styles.bannerTitle}>Accreditation Status</p>
                        <p style={styles.bannerSub}>Procurement ID: #8829</p>
                    </div>
                    <div style={styles.bannerRight}>
                        <p style={styles.bannerPct}>80%</p>
                        <p style={styles.bannerPctLabel}>COMPLIANT</p>
                    </div>
                </div>
                <div style={{ ...styles.banner, padding: 0, border: "none", flexWrap: "nowrap", marginTop: "-14px", marginBottom: "20px", backgroundColor: "transparent" }}>
                    <div style={{ width: "100%", ...styles.progressTrack }}>
                        <div style={styles.progressFill} />
                    </div>
                </div>

                {/* Search */}
                <div style={styles.searchRow}>
                    <div style={styles.searchWrap}>
                        <Search size={16} color={MUTED} />
                        <input
                            style={styles.searchInput}
                            placeholder="Search requirements..."
                        />
                    </div>
                    <HoverButton style={styles.filterBtn} variant="outline">
                        <SlidersHorizontal size={17} color={MUTED} />
                    </HoverButton>
                </div>

                {/* Section label */}
                <div style={styles.sectionLabel}>
                    <span style={styles.sectionLabelText}>DOCUMENT REQUIREMENTS</span>
                    <span style={styles.sectionCount}>5 Documents</span>
                </div>

                {/* Grid */}
                <div style={styles.grid}>
                    {documents.map((doc) => (
                        <DocCard key={doc.id} doc={doc} onOpenUpload={() => handleOpenUpload(doc.title)} />
                    ))}
                </div>
                {uploadModalOpen && (
                    <UploadAccreditationModal
                        onClose={() => setUploadModalOpen(false)}
                        initialRequirement={selectedRequirement}
                    />
                )}
            </div>
        </SupplierLayout>
    );
};

export default Accreditation;
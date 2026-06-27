import { useState } from "react";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import EditProfileModal from "../../components/supplier/modals/EditProfileModal";
import {
    PatchCheckFill,
    PencilFill,
    PersonFill,
    PersonCircle,
    Building,
    Key,
    ShieldCheck,
    ChevronRight,
    InfoCircle,
    Sliders,
    Award,
    CheckCircleFill,
    BoxArrowUpRight,
    Camera,
} from "react-bootstrap-icons";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";
const SUBTLE_BG = "#f6f5f2";

/* Active Status colors (matches reference) */
const GREEN = "#16a34a";
const GREEN_BG = "#eafbf1";
const GREEN_ICON_BG = "#d3f3de";
const GREEN_MUTED = "#3f9163";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- Hero card ---------- */
    heroCard: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
        padding: "20px 24px",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
    },
    heroLeft: {
        display: "flex",
        alignItems: "flex-start",
        gap: "18px",
    },
    logoBox: {
        position: "relative",
        width: "84px",
        height: "84px",
        borderRadius: "14px",
        backgroundColor: SUBTLE_BG,
        border: `1px solid ${BORDER}`,
        overflow: "visible",
        flexShrink: 0,
    },
    logoImg: {
        width: "84px",
        height: "84px",
        borderRadius: "14px",
        objectFit: "cover",
        display: "block",
    },
    logoBadge: {
        position: "absolute",
        right: "-8px",
        bottom: "-8px",
        width: "26px",
        height: "26px",
        borderRadius: "50%",
        backgroundColor: CRIMSON,
        border: "2px solid #ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
        cursor: "pointer",
        zIndex: 1,
    },
    companyName: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        margin: 0,
        letterSpacing: "-0.01em",
    },
    badgeRow: {
        display: "flex",
        gap: "8px",
        marginTop: "9px",
        flexWrap: "wrap",
    },
    badge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        backgroundColor: "#fde8e9",
        color: CRIMSON,
        border: `1px solid ${CRIMSON}`,
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.02em",
        padding: "4px 10px",
        borderRadius: "999px",
    },
    repRow: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        marginTop: "11px",
        fontSize: "13px",
        color: MUTED,
    },
    repName: {
        color: INK,
        fontWeight: 700,
    },
    editProfileBtn: {
        border: "none",
        backgroundColor: CRIMSON_DARK,
        borderRadius: "8px",
        padding: "9px 18px",
        fontSize: "13px",
        fontWeight: 700,
        color: "#ffffff",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        flexShrink: 0,
        boxShadow: "0 2px 6px rgba(122,22,32,0.2)",
    },

    /* ---------- Shared grids ---------- */
    twoColGrid: {
        display: "grid",
        gridTemplateColumns: "0.92fr 1.08fr",
        gap: "24px",
        marginTop: "24px",
    },
    threeColGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "24px",
        marginTop: "24px",
        alignItems: "start",
    },

    /* ---------- Panel (Account / Company info) ---------- */
    panel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "22px 24px",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
    },
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "18px",
    },
    panelHeaderLeft: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
    },
    panelTitle: {
        fontSize: "15px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },
    editLink: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        fontSize: "12.5px",
        fontWeight: 700,
        color: CRIMSON,
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
    },

    /* Account info */
    avatarRow: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginBottom: "16px",
    },
    avatarBox: {
        width: "44px",
        height: "44px",
        borderRadius: "10px",
        backgroundColor: SUBTLE_BG,
        border: `1px solid ${BORDER}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        fontWeight: 800,
        color: "#4b4b4b",
        flexShrink: 0,
    },
    accName: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: INK,
        margin: 0,
    },
    accMeta: {
        fontSize: "13px",
        color: MUTED,
        margin: "2px 0 0",
    },
    actionRow: {
        width: "100%",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#ffffff",
        border: `1px solid ${BORDER}`,
        borderRadius: "9px",
        padding: "11px 14px",
        cursor: "pointer",
        marginBottom: "9px",
        fontFamily,
    },
    actionRowLeft: {
        display: "flex",
        alignItems: "center",
        gap: "11px",
    },
    actionLabel: {
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        margin: 0,
        textAlign: "left",
    },
    actionSubLabel: {
        fontSize: "11px",
        fontWeight: 700,
        color: MUTED,
        margin: "2px 0 0",
        textAlign: "left",
    },

    /* Company info */
    fieldsGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
        marginBottom: "20px",
    },
    fieldLabel: {
        fontSize: "10.5px",
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: "#9a9a9a",
        margin: 0,
    },
    fieldValue: {
        fontSize: "14px",
        fontWeight: 700,
        color: INK,
        margin: "6px 0 0",
        lineHeight: 1.5,
    },
    singleField: {
        marginBottom: "20px",
    },
    singleFieldLast: {
        marginBottom: 0,
    },

    /* ---------- Bottom mini cards ---------- */
    miniCard: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "20px 22px",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
    },
    miniCardHeader: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        marginBottom: "16px",
    },
    miniCardTitle: {
        fontSize: "15px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },

    /* Accreditation — Active Status (green, matches reference) */
    statusBox: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        backgroundColor: GREEN_BG,
        border: "none",
        borderRadius: "12px",
        padding: "14px 16px",
        marginBottom: "12px",
    },
    statusIconBox: {
        width: "42px",
        height: "42px",
        borderRadius: "11px",
        backgroundColor: GREEN_ICON_BG,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    statusTitle: {
        fontSize: "15px",
        fontWeight: 600,
        color: INK,
        margin: 0,
    },
    statusSub: {
        fontSize: "13px",
        color: GREEN_MUTED,
        margin: "2px 0 0",
        fontWeight: 600,
    },
    accreditationText: {
        fontSize: "13px",
        color: MUTED,
        lineHeight: 1.5,
        margin: "0 0 14px",
    },
    viewDocsBtn: {
        width: "100%",
        boxSizing: "border-box",
        border: "none",
        backgroundColor: CRIMSON_DARK,
        color: "#ffffff",
        borderRadius: "8px",
        padding: "10px 0",
        fontSize: "13.5px",
        fontWeight: 700,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontFamily,
        boxShadow: "0 2px 6px rgba(122,22,32,0.2)",
    },

    /* Preferences / About list rows */
    listRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: "1px solid #ece9e4",
    },
    listRowLast: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 0 0",
    },
    listLabel: {
        fontSize: "13.5px",
        color: "#374151",
        margin: 0,
    },
    listValueRow: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
    },
    listValue: {
        fontSize: "13.5px",
        fontWeight: 700,
        color: INK,
        margin: 0,
    },
};

const Profile = () => {
    const [showEditModal, setShowEditModal] = useState(false);

    const openModal = () => setShowEditModal(true);
    const closeModal = () => setShowEditModal(false);

    return (
        <SupplierLayout>
            <div style={styles.page}>
                <PageHeader
                    title="My Profile"
                    subtitle="Manage and update your account here"
                />

                {/* Hero card */}
                <div style={styles.heroCard}>
                    <div style={styles.heroLeft}>
                        <div style={styles.logoBox}>
                            <img
                                src="/profile.jpg"
                                alt="ABC Supplies Co."
                                style={styles.logoImg}
                            />
                            {/* Camera badge — opens Edit Profile modal */}
                            <button
                                onClick={openModal}
                                style={styles.logoBadge}
                                title="Change photo"
                            >
                                <Camera size={12} color="#ffffff" />
                            </button>
                        </div>
                        <div>
                            <h1 style={styles.companyName}>ABC Supplies Co.</h1>
                            <div style={styles.badgeRow}>
                                <span style={styles.badge}>
                                    <CheckCircleFill size={11} color={CRIMSON} />
                                    VERIFIED SUPPLIER
                                </span>
                                <span style={styles.badge}>
                                    <Award size={11} color={CRIMSON} />
                                    PLATINUM MEMBER
                                </span>
                            </div>
                            <div style={styles.repRow}>
                                <PersonFill size={13} color="#9a9a9a" />
                                <span>
                                    Authorized Representative:{" "}
                                    <span style={styles.repName}>Roberto Silva</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Edit Profile button — opens modal */}
                    <button style={styles.editProfileBtn} onClick={openModal}>
                        <PencilFill size={12} />
                        Edit Profile
                    </button>
                </div>

                {/* Account Information + Company Information */}
                <div style={styles.twoColGrid}>
                    {/* Account Information */}
                    <div style={styles.panel}>
                        <div style={styles.panelHeader}>
                            <div style={styles.panelHeaderLeft}>
                                <PersonCircle size={18} color={CRIMSON} />
                                <h2 style={styles.panelTitle}>Account Information</h2>
                            </div>
                            {/* Edit Account — opens modal */}
                            <button style={styles.editLink} onClick={openModal}>
                                <PencilFill size={11} />
                                Edit Account
                            </button>
                        </div>

                        <div style={styles.avatarRow}>
                            <div style={styles.avatarBox}>RS</div>
                            <div>
                                <p style={styles.accName}>Roberto Silva</p>
                                <p style={styles.accMeta}>roberto.silva@abcsupplies.com</p>
                                <p style={styles.accMeta}>+63 (917) 123 4567</p>
                            </div>
                        </div>

                        <button style={styles.actionRow}>
                            <div style={styles.actionRowLeft}>
                                <Key size={16} color="#4b4b4b" />
                                <p style={styles.actionLabel}>Change Password</p>
                            </div>
                            <ChevronRight size={14} color="#9a9a9a" />
                        </button>

                        <button style={{ ...styles.actionRow, marginBottom: 0 }}>
                            <div style={styles.actionRowLeft}>
                                <ShieldCheck size={16} color="#4b4b4b" />
                                <div>
                                    <p style={styles.actionLabel}>Two-Factor Authentication</p>
                                    <p style={styles.actionSubLabel}>ENABLED</p>
                                </div>
                            </div>
                            <ChevronRight size={14} color="#9a9a9a" />
                        </button>
                    </div>

                    {/* Company Information */}
                    <div style={styles.panel}>
                        <div style={styles.panelHeader}>
                            <div style={styles.panelHeaderLeft}>
                                <Building size={18} color={CRIMSON} />
                                <h2 style={styles.panelTitle}>Company Information</h2>
                            </div>
                            {/* Edit Info — opens modal */}
                            <button style={styles.editLink} onClick={openModal}>
                                <PencilFill size={11} />
                                Edit Info
                            </button>
                        </div>

                        <div style={styles.fieldsGrid}>
                            <div>
                                <p style={styles.fieldLabel}>BUSINESS TYPE</p>
                                <p style={styles.fieldValue}>Corporation</p>
                            </div>
                            <div>
                                <p style={styles.fieldLabel}>PHILGEPS REG #</p>
                                <p style={styles.fieldValue}>2021-098273</p>
                            </div>
                        </div>

                        <div style={styles.singleField}>
                            <p style={styles.fieldLabel}>TAX IDENTIFICATION NUMBER (TIN)</p>
                            <p style={styles.fieldValue}>008-241-552-000</p>
                        </div>

                        <div style={styles.singleField}>
                            <p style={styles.fieldLabel}>BUSINESS ADDRESS</p>
                            <p style={styles.fieldValue}>
                                12th Floor, Trade Center Plaza, Ayala Ave, Makati City, 1226
                                Philippines
                            </p>
                        </div>

                        <div style={styles.singleFieldLast}>
                            <p style={styles.fieldLabel}>PRIMARY CONTACT</p>
                            <p style={styles.fieldValue}>+63 (2) 8888 1234</p>
                        </div>
                    </div>
                </div>

                {/* Accreditation / Preferences / About */}
                <div style={styles.threeColGrid}>
                    {/* Accreditation Summary */}
                    <div style={styles.miniCard}>
                        <div style={styles.miniCardHeader}>
                            <InfoCircle size={18} color={CRIMSON} />
                            <h3 style={styles.miniCardTitle}>Accreditation Summary</h3>
                        </div>

                        <div style={styles.statusBox}>
                            <div style={styles.statusIconBox}>
                                <ShieldCheck size={20} color={GREEN} />
                            </div>
                            <div>
                                <p style={styles.statusTitle}>Active Status</p>
                                <p style={styles.statusSub}>Expires: Dec 31, 2024</p>
                            </div>
                        </div>

                        <p style={styles.accreditationText}>
                            Your business accreditation is up-to-date. You are eligible for
                            all current bidding opportunities.
                        </p>

                        <button style={styles.viewDocsBtn}>
                            View Documents
                            <BoxArrowUpRight size={13} />
                        </button>
                    </div>

                    {/* Preferences */}
                    <div style={styles.miniCard}>
                        <div style={styles.miniCardHeader}>
                            <Sliders size={18} color={CRIMSON} />
                            <h3 style={styles.miniCardTitle}>Preferences</h3>
                        </div>

                        <div style={styles.listRow}>
                            <p style={styles.listLabel}>Language</p>
                            <div style={styles.listValueRow}>
                                <p style={styles.listValue}>English</p>
                                <ChevronRight size={13} color="#9a9a9a" />
                            </div>
                        </div>
                        <div style={styles.listRowLast}>
                            <p style={styles.listLabel}>Theme</p>
                            <p style={styles.listValue}>System Default</p>
                        </div>
                    </div>

                    {/* About */}
                    <div style={styles.miniCard}>
                        <div style={styles.miniCardHeader}>
                            <InfoCircle size={18} color={CRIMSON} />
                            <h3 style={styles.miniCardTitle}>About</h3>
                        </div>

                        <div style={styles.listRow}>
                            <p style={styles.listLabel}>About ProTrack Portal</p>
                            <ChevronRight size={13} color="#9a9a9a" />
                        </div>
                        <div style={styles.listRow}>
                            <p style={styles.listLabel}>Terms and Conditions</p>
                            <ChevronRight size={13} color="#9a9a9a" />
                        </div>
                        <div style={styles.listRowLast}>
                            <p style={styles.listLabel}>Privacy Policy</p>
                            <ChevronRight size={13} color="#9a9a9a" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {showEditModal && (
                <EditProfileModal
                    onClose={closeModal}
                    initialData={{
                        firstName: "Roberto",
                        lastName: "Silva",
                        email: "roberto.silva@abcsupplies.com",
                        phone: "+63 (917) 123 4567",
                        companyName: "ABC Supplies Co.",
                        businessType: "Corporation",
                        philgepsReg: "2021-098273",
                        tin: "008-241-552-000",
                        businessAddress:
                            "12th Floor, Trade Center Plaza, Ayala Ave, Makati City, 1226 Philippines",
                        primaryContact: "+63 (2) 8888 1234",
                    }}
                />
            )}
        </SupplierLayout>
    );
};

export default Profile;
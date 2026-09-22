import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { getMyProfile } from "../../services/supplierService";
import EditProfileModal from "../../components/supplier/modals/EditProfileModal";
import { updateProfile } from "../../services/supplierService";

import { uploadSupplierLogo } from "../../services/uploadService";
import { updateLogo } from "../../services/supplierService";

import { useAlert } from "../../contexts/useAlert";

import {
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

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const ResponsiveStyles = () => (
    <style>{`
        .ptd-container {
            container-type: inline-size;
            container-name: ptd;
        }

        /* Tablet-ish range: content here is short (badges, one rep
           line, short labels), so the two-col and three-col grids
           stay as columns — only the three-col grid narrows from
           3 to 2 (its third card wraps to its own row). The Edit
           Profile button never stretches full-width; it just gets
           more compact so it doesn't look oversized. */
        @container ptd (max-width: 900px) {
            .ptd-page {
                padding: 0 4px;
            }

            /* Hero card */
            .ptd-hero-card {
                padding: 16px !important;
                gap: 12px !important;
            }
            .ptd-hero-left {
                gap: 12px !important;
            }
            .ptd-logo-box, .ptd-logo-img {
                width: 64px !important;
                height: 64px !important;
            }
            .ptd-company-name {
                font-size: 18px !important;
            }

            .ptd-panel, .ptd-mini-card {
                padding: 16px !important;
            }

            /* 3 columns -> 2 columns, third card wraps below */
            .ptd-three-col-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 16px !important;
                margin-top: 16px !important;
            }

            .ptd-fields-grid {
                gap: 14px !important;
            }

            /* Panel headers (Account Info / Company Info): when the
               title + edit link no longer fit on one row, wrap the
               edit link down to its own line instead of letting the
               title text itself break into two lines. */
            .ptd-panel-header {
                flex-wrap: wrap !important;
                row-gap: 6px !important;
            }
            .ptd-panel-title {
                white-space: nowrap !important;
            }
        }

        /* Narrower still: two columns no longer have enough room —
           titles wrap and field values get cut off on the right
           edge. Stack both grids to a single column so every panel
           gets the full container width. The Edit Profile button
           also stops fitting beside the company name at this point,
           so instead of leaving it small underneath, stretch it to
           match the card so it reads as an intentional full-width
           action rather than a leftover compact button. */
        @container ptd (max-width: 760px) {
            .ptd-two-col-grid {
                grid-template-columns: 1fr !important;
                gap: 16px !important;
                margin-top: 16px !important;
            }
            .ptd-three-col-grid {
                grid-template-columns: 1fr !important;
                gap: 16px !important;
                margin-top: 16px !important;
            }
            .ptd-edit-profile-btn {
                width: 100% !important;
                justify-content: center !important;
            }
        }

        /* True mobile: extra tightening on top of the 760px stack —
           smaller logo, tighter badges, tighter spacing. */
        @container ptd (max-width: 480px) {
            .ptd-hero-card {
                padding: 14px !important;
            }
            .ptd-logo-box, .ptd-logo-img {
                width: 56px !important;
                height: 56px !important;
            }
            .ptd-company-name {
                font-size: 16px !important;
            }
            .ptd-badge {
                font-size: 10px !important;
                padding: 3px 8px !important;
            }
            .ptd-fields-grid {
                grid-template-columns: 1fr !important;
                gap: 12px !important;
            }
            .ptd-avatar-box {
                width: 38px !important;
                height: 38px !important;
            }
            .ptd-panel-title, .ptd-mini-card-title {
                font-size: 13.5px !important;
            }
            .ptd-action-row {
                padding: 10px 12px !important;
            }
            .ptd-action-label {
                font-size: 13px !important;
            }
        }
    `}</style>
);

const styles = {
    page: {
        fontFamily,
    },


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
        flexWrap: "wrap",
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
        cursor: "pointer",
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

const verificationDisplay = (status) => {
    switch (status) {
        case "VERIFIED":
            return { label: "VERIFIED SUPPLIER", show: true };
        case "REJECTED":
            return { label: "VERIFICATION REJECTED", show: true };
        case "PENDING":
            return { label: "VERIFICATION PENDING", show: true };
        default:
            return { label: status || "UNVERIFIED", show: !!status };
    }
};

const Profile = () => {

    const { showAlert } = useAlert();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showEditProfileModal, setShowEditProfileModal] = useState(false);

    const [profile, setProfile] = useState({
        company_name: "",
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        mobile_number: "",
        business_type: "",
        address: "",
        logo_url: "",

        verification_status: "",

        profile_completion_percentage: 0,
        document_completion_percentage: 0,

        uploaded_documents_count: 0,
        required_documents_count: 0,
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const response = await getMyProfile();
            setProfile(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSaveProfile = async (updatedData) => {
        try {
            await updateProfile(updatedData);
            await loadProfile();
            showAlert({
                type: "success",
                title: "Success",
                message: "Profile updated successfully"
            })
        } catch (error) {
            console.log(error);
            showAlert({
                type: "failed",
                title: "Failed",
                message: "Failed to update profile. Try again later."
            })
        }
    };

    const handleLogoUpload = async (e) => {
        try {
            const file = e.target.files[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
                showAlert({
                    type: "warning",
                    title: "Invalid File Typr",
                    message: "Please upload an image file."
                })
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                showAlert({
                    type: "warning",
                    title: "Invalid File Size",
                    message: "Maximum file size is 2MB."
                })
                return;
            }

            setLoading(true);

            const logoUrl = await uploadSupplierLogo(file);

            await updateLogo(logoUrl);

            await loadProfile();

            showAlert({
                type: "success",
                title: "Success",
                message: "Logo updated successfully"
            })
        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "Failed",
                message: "An error occured. Try again later."
            })
        } finally {
            setLoading(false);
        }
    };

    const initials = (profile.contact_person || profile.company_name || "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("") || "—";

    const verification = verificationDisplay(profile.verification_status);

    return (
        <SupplierLayout>
            <ResponsiveStyles />
            <div className="ptd-container">
                <div className="ptd-page" style={styles.page}>
                    <PageHeader
                        title="My Profile"
                        subtitle="Manage and update your account here"
                    />

                    {/* Hero card */}
                    <div className="ptd-hero-card" style={styles.heroCard}>
                        <div className="ptd-hero-left" style={styles.heroLeft}>
                            <div className="ptd-logo-box" style={styles.logoBox}>
                                <img
                                    src={profile.logo_url || "https://via.placeholder.com/120"}
                                    alt={profile.company_name || "Company Logo"}
                                    className="ptd-logo-img"
                                    style={styles.logoImg}
                                />

                                <input
                                    id="logoUpload"
                                    type="file"
                                    accept="image/*"
                                    className="d-none"
                                    onChange={handleLogoUpload}
                                />
                                <label
                                    htmlFor="logoUpload"
                                    style={styles.logoBadge}
                                    title="Change logo"
                                >
                                    {loading ? (
                                        <span
                                            className="spinner-border spinner-border-sm"
                                            style={{ width: "10px", height: "10px", color: "#ffffff" }}
                                        />
                                    ) : (
                                        <Camera size={12} color="#ffffff" />
                                    )}
                                </label>
                            </div>
                            <div>
                                <h1 className="ptd-company-name" style={styles.companyName}>
                                    {profile.company_name || "-"}
                                </h1>
                                <div style={styles.badgeRow}>
                                    {verification.show && (
                                        <span className="ptd-badge" style={styles.badge}>
                                            <CheckCircleFill size={11} color={CRIMSON} />
                                            {verification.label}
                                        </span>
                                    )}
                                    <span className="ptd-badge" style={styles.badge}>
                                        <Award size={11} color={CRIMSON} />
                                        {profile.business_type || "MEMBER"}
                                    </span>
                                </div>
                                <div style={styles.repRow}>
                                    <PersonFill size={13} color="#9a9a9a" />
                                    <span>
                                        Contact Person:{" "}
                                        <span style={styles.repName}>
                                            {profile.first_name + " " + profile.last_name || "-"}
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            className="ptd-edit-profile-btn"
                            style={styles.editProfileBtn}
                            onClick={() => setShowEditProfileModal(true)}
                        >
                            <PencilFill size={12} />
                            Edit Profile
                        </button>
                    </div>

                    {/* Account Information + Company Information */}
                    <div className="ptd-two-col-grid" style={styles.twoColGrid}>
                        {/* Account Information */}
                        <div className="ptd-panel" style={styles.panel}>
                            <div className="ptd-panel-header" style={styles.panelHeader}>
                                <div style={styles.panelHeaderLeft}>
                                    <PersonCircle size={18} color={CRIMSON} />
                                    <h2 className="ptd-panel-title" style={styles.panelTitle}>Account Information</h2>
                                </div>
                                <button
                                    style={styles.editLink}
                                    onClick={() => setShowEditProfileModal(true)}
                                >
                                    <PencilFill size={11} />
                                    Edit Account
                                </button>
                            </div>

                            <div className="ptd-avatar-row" style={styles.avatarRow}>
                                <div className="ptd-avatar-box" style={styles.avatarBox}>{initials}</div>
                                <div>
                                    <p style={styles.accName}>
                                        {profile.first_name + " " + profile.last_name || "-"}
                                    </p>
                                    <p style={styles.accMeta}>{profile.email || "-"}</p>
                                    <p style={styles.accMeta}>
                                        {profile.mobile_number || profile.phone_number || "-"}
                                    </p>
                                </div>
                            </div>

                            <button className="ptd-action-row" style={styles.actionRow}>
                                <div style={styles.actionRowLeft}>
                                    <Key size={16} color="#4b4b4b" />
                                    <p className="ptd-action-label" style={styles.actionLabel}>Change Password</p>
                                </div>
                                <ChevronRight size={14} color="#9a9a9a" />
                            </button>

                            <button className="ptd-action-row" style={{ ...styles.actionRow, marginBottom: 0 }}>
                                <div style={styles.actionRowLeft}>
                                    <ShieldCheck size={16} color="#4b4b4b" />
                                    <div>
                                        <p className="ptd-action-label" style={styles.actionLabel}>Two-Factor Authentication</p>
                                    </div>
                                </div>
                                <ChevronRight size={14} color="#9a9a9a" />
                            </button>
                        </div>

                        {/* Company Information */}
                        <div className="ptd-panel" style={styles.panel}>
                            <div className="ptd-panel-header" style={styles.panelHeader}>
                                <div style={styles.panelHeaderLeft}>
                                    <Building size={18} color={CRIMSON} />
                                    <h2 className="ptd-panel-title" style={styles.panelTitle}>Company Information</h2>
                                </div>
                                <button
                                    style={styles.editLink}
                                    onClick={() => setShowEditProfileModal(true)}
                                >
                                    <PencilFill size={11} />
                                    Edit Info
                                </button>
                            </div>

                            <div className="ptd-fields-grid" style={styles.fieldsGrid}>
                                <div>
                                    <p style={styles.fieldLabel}>BUSINESS TYPE</p>
                                    <p style={styles.fieldValue}>
                                        {profile.business_type || "-"}
                                    </p>
                                </div>
                                <div>
                                    <p style={styles.fieldLabel}>TELEPHONE NUMBER</p>
                                    <p style={styles.fieldValue}>
                                        {profile.phone_number || "-"}
                                    </p>
                                </div>
                                <div>
                                    <p style={styles.fieldLabel}>MOBILE NUMBER</p>
                                    <p style={styles.fieldValue}>
                                        {profile.mobile_number || "-"}
                                    </p>
                                </div>
                            </div>

                            <div style={styles.singleField}>
                                <p style={styles.fieldLabel}>EMAIL ADDRESS</p>
                                <p style={styles.fieldValue}>{profile.email || "-"}</p>
                            </div>

                            <div style={styles.singleFieldLast}>
                                <p style={styles.fieldLabel}>BUSINESS ADDRESS</p>
                                <p style={styles.fieldValue}>{profile.address || "-"}</p>
                            </div>
                        </div>
                    </div>

                    {/* Accreditation / Profile completion / Documents */}
                    <div className="ptd-three-col-grid" style={styles.threeColGrid}>
                        {/* Accreditation Summary */}
                        <div className="ptd-mini-card" style={styles.miniCard}>
                            <div style={styles.miniCardHeader}>
                                <InfoCircle size={18} color={CRIMSON} />
                                <h3 className="ptd-mini-card-title" style={styles.miniCardTitle}>Accreditation Summary</h3>
                            </div>

                            <div style={styles.statusBox}>
                                <div style={styles.statusIconBox}>
                                    <ShieldCheck size={20} color={GREEN} />
                                </div>
                                <div>
                                    <p style={styles.statusTitle}>
                                        {profile.verification_status || "Status Unknown"}
                                    </p>
                                    <p style={styles.statusSub}>
                                        {profile.uploaded_documents_count || 0} /{" "}
                                        {profile.required_documents_count || 0} documents uploaded
                                    </p>
                                </div>
                            </div>

                            <p style={styles.accreditationText}>
                                {profile.verification_status === "VERIFIED"
                                    ? "Your business accreditation is up-to-date. You are eligible for all current bidding opportunities."
                                    : "Complete your document requirements to qualify for accreditation."}
                            </p>

                            <button style={styles.viewDocsBtn} onClick={() => navigate("/supplier/requirements")}>
                                View Documents
                                <BoxArrowUpRight size={13} />
                            </button>
                        </div>

                        {/* Profile Completion */}
                        <div className="ptd-mini-card" style={styles.miniCard}>
                            <div style={styles.miniCardHeader}>
                                <Sliders size={18} color={CRIMSON} />
                                <h3 className="ptd-mini-card-title" style={styles.miniCardTitle}>Profile Completion</h3>
                            </div>

                            <div style={styles.listRow}>
                                <p style={styles.listLabel}>Profile Completion</p>
                                <div style={styles.listValueRow}>
                                    <p style={styles.listValue}>
                                        {profile.profile_completion_percentage || 0}%
                                    </p>
                                </div>
                            </div>
                            <div style={styles.listRowLast}>
                                <p style={styles.listLabel}>Documents Completion</p>
                                <p style={styles.listValue}>
                                    {profile.document_completion_percentage || 0}%
                                </p>
                            </div>
                        </div>

                        {/* About */}
                        <div className="ptd-mini-card" style={styles.miniCard}>
                            <div style={styles.miniCardHeader}>
                                <InfoCircle size={18} color={CRIMSON} />
                                <h3 className="ptd-mini-card-title" style={styles.miniCardTitle}>About</h3>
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
            </div>

            <EditProfileModal
                show={showEditProfileModal}
                profile={profile}
                onSave={handleSaveProfile}
                onClose={() => setShowEditProfileModal(false)}
            />

        </SupplierLayout>
    );
};

export default Profile;
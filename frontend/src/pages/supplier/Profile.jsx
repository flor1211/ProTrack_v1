import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
    ShieldLock,
    ChevronRight,
    InfoCircle,
    Sliders,
    Award,
    CheckCircleFill,
    BoxArrowUpRight,
    Camera,
    FileEarmarkText,
    X,
} from "react-bootstrap-icons";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5c1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";
const SUBTLE_BG = "#f6f5f2";
const CRIMSON_TINT = "#fde8e9";

/* Active Status colors (matches reference) */
const GREEN = "#16a34a";
const GREEN_BG = "#eafbf1";
const GREEN_ICON_BG = "#d3f3de";
const GREEN_MUTED = "#3f9163";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* =====================================================================
   ABOUT / TERMS / PRIVACY — content
   ===================================================================== */

const ABOUT_TABS = [
    { id: "about", label: "About ProTrack", short: "About", Icon: InfoCircle },
    { id: "terms", label: "Terms and Conditions", short: "Terms", Icon: FileEarmarkText },
    { id: "privacy", label: "Privacy Policy", short: "Privacy", Icon: ShieldLock },
];

const ROLES = [
    ["Tenant Administrator", "manages system settings, user accounts, departments, fiscal years, and audit logs."],
    ["Procurement Head", "approves procurement plans and requests, manages RFQs, and finalizes supplier awards."],
    ["Procurement Staff", "reviews procurement plans and purchase requests and consolidates the Annual Procurement Plan."],
    ["Department Head", "prepares the department's procurement plan and files purchase requests."],
    ["BAC Member", "evaluates purchase requests and supplier quotations and gives award recommendations."],
    ["Supplier", "receives quotation invitations, submits bids, and fulfills purchase orders."],
];

const FEATURES = [
    "Prepare, submit, review, and approve Project Procurement Management Plans (PPMP) and the Annual Procurement Plan (APP).",
    "File purchase requests and follow their status from submission to approval.",
    "Create RFQs, invite suppliers, and collect and evaluate quotations online.",
    "Issue purchase orders and track whether suppliers accept them.",
    "Upload and manage accreditation documents such as the PhilGEPS Registration, TIN Certificate, Business Permit, Mayor's Permit, and Tax Clearance.",
    "View dashboards and exportable reports on procurement activity and supplier performance.",
    "Get AI-assisted suggestions for item classification and compliance, plus insights on items that are often purchased together.",
    "Review an audit log of the actions taken in the system.",
];

const TERMS = [
    {
        title: "Acceptance of Terms",
        body: [
            "By accessing or using the ProTrack Procurement Tracking system (\"ProTrack,\" \"the System,\" \"the Portal\"), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must discontinue use of the System. Continued access to and use of ProTrack constitutes your acceptance of any updates or revisions to these Terms.",
        ],
    },
    {
        title: "Eligibility and Account Registration",
        body: [
            "Access to ProTrack is restricted to authorized users of Batangas State University and duly accredited suppliers. Each user is assigned an account corresponding to a specific role (Tenant Administrator, Procurement Head, Procurement Staff, Department Head, BAC Member, or Supplier). Users are responsible for maintaining the confidentiality of their login credentials and for all activities that occur under their account.",
        ],
    },
    {
        title: "Use of the System",
        body: [
            "Users agree to use ProTrack solely for legitimate institutional procurement activities in accordance with their assigned role. Users shall not:",
        ],
        bullets: [
            "Access modules, records, or data outside the scope of their assigned role or permissions.",
            "Submit false, misleading, or fraudulent information in any procurement document, quotation, or accreditation record.",
            "Attempt to disrupt, reverse-engineer, or gain unauthorized access to the System or its underlying infrastructure.",
            "Use the System for any purpose that violates applicable laws, regulations, or University policies.",
        ],
    },
    {
        title: "Supplier Accreditation and Obligations",
        body: [
            "Suppliers accessing the Supplier Portal represent and warrant that all company information and accreditation documents submitted, including the PhilGEPS Registration, TIN Certificate, Business Permit, Mayor's Permit, and Tax Clearance, are true, current, and accurate. Suppliers are responsible for keeping these documents up to date and acknowledge that accreditation status directly affects their eligibility to receive Request for Quotation (RFQ) invitations and Purchase Orders (POs).",
        ],
    },
    {
        title: "Procurement Process Integrity",
        body: [
            "All procurement activities conducted through ProTrack, including the preparation of Project Procurement Management Plans (PPMPs), the Annual Procurement Plan (APP), Purchase Requests (PRs), Requests for Quotation (RFQs), and Purchase Orders (POs), must comply with applicable government procurement laws and regulations, including those governing public higher education institutions in the Philippines, as well as internal University procurement policies.",
        ],
    },
    {
        title: "AI-Assisted Features",
        body: [
            "ProTrack includes AI-assisted features that suggest item classifications, standardized-item matches, and compliance-related remarks. These results are for guidance only. They are not a legal determination and do not guarantee compliance with Republic Act No. 12009 or any other law or University policy. Authorized personnel remain responsible for reviewing the results and making the final approval, rejection, or assignment decisions.",
        ],
    },
    {
        title: "Purchase Orders and Fulfillment",
        body: [
            "Once a Purchase Order is issued to an awarded Supplier, the Supplier must formally Accept or Decline the order within the System. Acceptance of a Purchase Order constitutes agreement to the item breakdown, quantities, total amount, delivery terms, and payment terms stated therein. The University reserves the right to evaluate delivered goods or services and to record a corresponding performance score, which contributes to the Supplier's ongoing compliance and ranking record within the System.",
        ],
    },
    {
        title: "Data Accuracy and Audit Trail",
        body: [
            "All actions performed within ProTrack, including record creation, updates, approvals, and account changes, are automatically logged for audit and accountability purposes. Users acknowledge that these logs may be reviewed by authorized administrators and, where required, disclosed to appropriate University or government bodies in connection with procurement audits or investigations.",
        ],
    },
    {
        title: "System Availability",
        body: [
            "While the ProTrack Development Team endeavors to keep the System available and operating without interruption, we do not guarantee uninterrupted or error-free access. The System may be temporarily unavailable due to maintenance, upgrades, or circumstances beyond our control.",
        ],
    },
    {
        title: "Limitation of Liability",
        body: [
            "ProTrack is provided on an \"as is\" and \"as available\" basis. To the fullest extent permitted by law, the ProTrack Development Team and Batangas State University shall not be liable for any indirect, incidental, or consequential damages arising from the use of, or inability to use, the System, except where such liability arises from gross negligence or willful misconduct.",
        ],
    },
    {
        title: "Account Suspension and Termination",
        body: [
            "The University, through its Tenant Administrator, reserves the right to suspend or deactivate any user or supplier account found to be in violation of these Terms, engaged in fraudulent activity, or no longer eligible for access (e.g., expired accreditation, end of employment, or contractual relationship).",
        ],
    },
    {
        title: "Amendments",
        body: [
            "These Terms and Conditions may be revised from time to time to reflect changes in University policy, applicable law, or System functionality. Continued use of ProTrack after such changes take effect constitutes acceptance of the revised Terms.",
        ],
    },
    {
        title: "Governing Law",
        body: [
            "These Terms shall be governed by and construed in accordance with the laws of the Republic of the Philippines, including applicable government procurement regulations.",
        ],
    },
    {
        title: "Contact Information",
        body: [
            "For questions or concerns regarding these Terms and Conditions, please contact the Procurement Office of Batangas State University or the ProTrack System Administrator through the official channels designated by the institution.",
        ],
    },
];

const PRIVACY = [
    {
        title: "Introduction",
        body: [
            "ProTrack Procurement Tracking (\"ProTrack,\" \"the System\") is committed to protecting the privacy and personal data of all its users, including University personnel and accredited suppliers. This Privacy Policy explains what information we collect, how it is used, how it is protected, and the rights users have over their data, in line with the Data Privacy Act of 2012 (Republic Act No. 10173) and its Implementing Rules and Regulations.",
        ],
    },
    {
        title: "Information We Collect",
        body: [
            "Depending on your role, ProTrack may collect and process the following categories of information:",
        ],
        bullets: [
            "Account information: name, email address, contact number, assigned role, and department.",
            "Supplier company information: business type, business address, contact person, telephone number, and email address.",
            "Accreditation documents: PhilGEPS Registration, TIN Certificate, Business Permit, Mayor's Permit, and Tax Clearance.",
            "Procurement records: PPMPs, APPs, Purchase Requests, RFQs, quotations, Purchase Orders, and related financial figures.",
            "System activity data: login timestamps, IP addresses, and a record of actions performed within the System (audit logs).",
        ],
    },
    {
        title: "How We Use Your Information",
        body: [
            "Information collected through ProTrack is used exclusively for legitimate institutional procurement purposes, including to:",
        ],
        bullets: [
            "Verify user identity and enforce role-based access to System modules.",
            "Process and evaluate procurement plans, purchase requests, quotations, and purchase orders.",
            "Assess and maintain supplier accreditation status and eligibility.",
            "Generate supplier performance analytics, including compliance scores and rankings.",
            "Maintain audit logs for accountability, security monitoring, and regulatory compliance.",
            "Communicate System notifications, such as RFQ invitations, deadline reminders, and document expiry warnings.",
        ],
    },
    {
        title: "Data Sharing and Disclosure",
        body: [
            "Personal and procurement data within ProTrack is accessible only to users whose roles require it for legitimate procurement functions. The University does not sell or rent personal information to third parties. Data may be disclosed only: (a) to authorized government bodies where required by applicable procurement or audit regulations; (b) to comply with a valid legal order or subpoena; or (c) with the explicit consent of the data subject.",
        ],
    },
    {
        title: "AI-Assisted Analysis",
        body: [
            "Some procurement item information entered in the System, such as item descriptions, may be processed by a third-party AI service (Google Gemini API) to produce item classification and compliance-related suggestions. This is done only to support procurement analysis, and authorized personnel review the suggestions before any decision is made.",
        ],
    },
    {
        title: "Data Storage and Security",
        body: [
            "ProTrack implements reasonable organizational, physical, and technical security measures to protect data against unauthorized access, alteration, disclosure, or destruction. These measures include role-based access controls, session timeout policies, and comprehensive audit logging of system activity. Access to sensitive supplier documents and financial records is limited strictly to users whose role requires it.",
        ],
    },
    {
        title: "Data Retention",
        body: [
            "Procurement records, supplier documents, and audit logs are retained for as long as necessary to fulfill the purposes described in this Policy, and as required by applicable government record-retention rules for public procurement transactions. Account information is retained for the duration of the user's or supplier's active relationship with the University, and for a reasonable period thereafter for audit and legal purposes.",
        ],
    },
    {
        title: "Your Rights",
        body: [
            "In accordance with the Data Privacy Act of 2012, users and suppliers have the right to:",
        ],
        bullets: [
            "Be informed of how their personal data is being processed.",
            "Access their personal data held within the System.",
            "Request correction of inaccurate or outdated personal information.",
            "Object to certain forms of processing, subject to legitimate institutional requirements.",
            "Lodge a complaint with the University's Data Protection Officer or the National Privacy Commission.",
        ],
    },
    {
        title: "Supplier-Specific Data",
        body: [
            "Suppliers acknowledge that certain information, including company profile details, accreditation documents, quotation history, and performance evaluation scores, may be visible to authorized Procurement Office personnel and the Bids and Awards Committee as part of the standard procurement evaluation process.",
        ],
    },
    {
        title: "Cookies and System Logs",
        body: [
            "ProTrack may use session identifiers and system logs solely to maintain secure login sessions and to record user activity for audit purposes. These are not used for advertising or third-party tracking.",
        ],
    },
    {
        title: "Changes to This Policy",
        body: [
            "This Privacy Policy may be updated periodically to reflect changes in law, University policy, or System functionality. Users will be notified of material changes through the System's notification feature or official University communication channels.",
        ],
    },
    {
        title: "Contact Us",
        body: [
            "For questions, concerns, or requests regarding this Privacy Policy or the handling of your personal data, please contact the Batangas State University Data Protection Office or the ProTrack System Administrator through the official channels designated by the institution.",
        ],
    },
];

/* =====================================================================
   ABOUT MODAL
   ===================================================================== */

const AboutModalStyles = () => (
    <style>{`
        @keyframes abt-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes abt-dialog-in {
            from { opacity: 0; transform: translateY(14px) scale(0.985); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .abt-backdrop { animation: abt-backdrop-in 160ms ease-out; }
        .abt-dialog   { animation: abt-dialog-in 200ms cubic-bezier(0.2, 0.8, 0.2, 1); }

        @media (prefers-reduced-motion: reduce) {
            .abt-backdrop, .abt-dialog { animation: none !important; }
        }

        .abt-body { scrollbar-width: thin; scrollbar-color: #d6d2cb transparent; }
        .abt-body::-webkit-scrollbar { width: 8px; }
        .abt-body::-webkit-scrollbar-thumb { background: #d6d2cb; border-radius: 8px; }

        .abt-tabs { scrollbar-width: none; }
        .abt-tabs > :first-child { margin-left: auto; }
        .abt-tabs > :last-child  { margin-right: auto; }
        .abt-tabs::-webkit-scrollbar { display: none; }

        .abt-tab-short { display: none; }
        .abt-tab { transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease; }
        .abt-tab:not(.abt-tab-active):hover { background-color: ${SUBTLE_BG}; color: ${INK}; }
        .abt-tab:focus-visible,
        .abt-close:focus-visible,
        .abt-footer-btn:focus-visible { outline: 2px solid ${CRIMSON}; outline-offset: 2px; }
        .abt-close:hover { background-color: ${SUBTLE_BG}; }
        .abt-footer-btn:hover { background-color: ${CRIMSON}; }

        @media (max-width: 560px) {
            .abt-backdrop { padding: 0 !important; align-items: flex-end !important; }
            .abt-dialog {
                height: 94vh !important;
                max-height: 94vh !important;
                border-radius: 18px 18px 0 0 !important;
            }
            @supports (height: 100dvh) {
                .abt-dialog { height: 94dvh !important; max-height: 94dvh !important; }
            }

            /* Header: shorter, no long subtitle */
            .abt-header { padding: 14px 16px 10px !important; align-items: center !important; }
            .abt-header-icon { width: 34px !important; height: 34px !important; }
            .abt-header-title { font-size: 16px !important; }
            .abt-header-sub { display: none !important; }

            /* Tabs: three equal pills that always fit, no sideways scroll */
            .abt-tabs { padding: 0 16px 12px !important; gap: 6px !important; overflow-x: visible !important; }
            .abt-tab {
                flex: 1 1 0 !important;
                min-width: 0 !important;
                justify-content: center !important;
                padding: 8px 6px !important;
                font-size: 12.5px !important;
                gap: 5px !important;
            }
            .abt-tab-full { display: none; }
            .abt-tab-short { display: inline; }

            /* Reading area */
            .abt-body { padding: 0 18px 28px !important; scrollbar-gutter: auto !important; }
            .abt-body p, .abt-body li { font-size: 13.5px !important; line-height: 1.65 !important; }
            .abt-section-title { font-size: 18px !important; }

            /* Footer: just a full-width Close button, with safe-area room */
            .abt-footer {
                padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px)) !important;
            }
            .abt-footer-note { display: none !important; }
            .abt-footer-btn { width: 100% !important; padding: 11px 0 !important; }
        }
    `}</style>
);

const modalStyles = {
    backdrop: {
        position: "fixed",
        inset: 0,
        zIndex: 1080,
        backgroundColor: "rgba(26, 14, 16, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily,
    },
    dialog: {
        position: "relative",
        width: "100%",
        maxWidth: "720px",
        height: "min(760px, 90vh)",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        border: `1px solid ${BORDER}`,
        boxShadow: "0 24px 60px rgba(26, 14, 16, 0.28), 0 4px 12px rgba(26, 14, 16, 0.12)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
    },
    header: {
        padding: "20px 24px 14px",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        flexShrink: 0,
    },
    headerLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minWidth: 0,
    },
    headerIcon: {
        width: "40px",
        height: "40px",
        borderRadius: "10px",
        backgroundColor: CRIMSON_TINT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    headerTitle: {
        fontSize: "18px",
        fontWeight: 800,
        color: INK,
        margin: 0,
        letterSpacing: "-0.01em",
    },
    headerSub: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "2px 0 0",
        lineHeight: 1.4,
    },
    closeBtn: {
        border: "none",
        background: "transparent",
        width: "32px",
        height: "32px",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        color: MUTED,
    },
    tabs: {
        display: "flex",
        gap: "8px",
        padding: "0 24px 14px",
        overflowX: "auto",
        flexShrink: 0,
        borderBottom: `1px solid ${BORDER}`,
    },
    tab: {
        display: "inline-flex",
        alignItems: "center",
        gap: "7px",
        padding: "7px 14px",
        borderRadius: "999px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        color: MUTED,
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    tabActive: {
        backgroundColor: CRIMSON_DARK,
        borderColor: CRIMSON_DARK,
        color: "#ffffff",
    },
    body: {
        position: "relative",
        flex: 1,
        overflowY: "auto",
        padding: "4px 32px 40px",
        scrollbarGutter: "stable",
    },
    section: {
        padding: "24px 0 8px",
    },
    sectionDivider: {
        borderTop: `1px solid ${BORDER}`,
        marginTop: "28px",
    },
    sectionHead: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "4px",
    },
    sectionTitle: {
        fontSize: "21px",
        fontWeight: 800,
        color: CRIMSON,
        margin: 0,
        letterSpacing: "-0.01em",
    },
    sectionLead: {
        fontSize: "13.5px",
        color: MUTED,
        margin: "0 0 4px",
        lineHeight: 1.55,
    },
    effective: {
        display: "inline-block",
        fontSize: "12px",
        color: MUTED,
        backgroundColor: SUBTLE_BG,
        border: `1px solid ${BORDER}`,
        borderRadius: "8px",
        padding: "6px 10px",
        margin: "10px 0 6px",
    },
    subHeading: {
        fontSize: "15px",
        fontWeight: 700,
        color: INK,
        margin: "22px 0 6px",
    },
    clauseHeading: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: INK,
        margin: "22px 0 6px",
    },
    clauseNum: {
        color: CRIMSON,
        marginRight: "8px",
    },
    p: {
        fontSize: "14px",
        lineHeight: 1.7,
        color: "#374151",
        margin: "0 0 10px",
        textAlign: "justify",
        hyphens: "auto",
    },
    ul: {
        listStyle: "none",
        padding: 0,
        margin: "4px 0 10px",
    },
    li: {
        position: "relative",
        paddingLeft: "18px",
        fontSize: "14px",
        lineHeight: 1.65,
        color: "#374151",
        marginBottom: "7px",
        textAlign: "justify",
        hyphens: "auto",
    },
    dot: {
        position: "absolute",
        left: "2px",
        top: "0.68em",
        width: "5px",
        height: "5px",
        borderRadius: "50%",
        backgroundColor: CRIMSON,
    },
    footer: {
        padding: "12px 24px",
        borderTop: `1px solid ${BORDER}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        flexShrink: 0,
        backgroundColor: "#ffffff",
    },
    footerNote: {
        fontSize: "12px",
        color: "#9a9a9a",
        margin: 0,
    },
    footerBtn: {
        border: "none",
        backgroundColor: CRIMSON_DARK,
        color: "#ffffff",
        borderRadius: "8px",
        padding: "9px 22px",
        fontSize: "13px",
        fontWeight: 700,
        cursor: "pointer",
        fontFamily,
        boxShadow: "0 2px 6px rgba(122,22,32,0.2)",
        transition: "background-color 120ms ease",
    },
};

const Bullets = ({ items }) => (
    <ul style={modalStyles.ul}>
        {items.map((text, i) => (
            <li key={i} style={modalStyles.li}>
                <span style={modalStyles.dot} />
                {text}
            </li>
        ))}
    </ul>
);

const Clauses = ({ items }) =>
    items.map((c, i) => (
        <div key={c.title}>
            <h4 style={modalStyles.clauseHeading}>
                <span style={modalStyles.clauseNum}>{i + 1}.</span>
                {c.title}
            </h4>
            {c.body.map((text, j) => (
                <p key={j} style={modalStyles.p}>{text}</p>
            ))}
            {c.bullets && <Bullets items={c.bullets} />}
        </div>
    ));

const SectionHead = ({ Icon, title, lead }) => (
    <>
        <div style={modalStyles.sectionHead}>
            <Icon size={20} color={CRIMSON} />
            <h3 className="abt-section-title" style={modalStyles.sectionTitle}>{title}</h3>
        </div>
        <p style={modalStyles.sectionLead}>{lead}</p>
    </>
);

const AboutModal = ({ show, section, onClose }) => {
    const bodyRef = useRef(null);
    const sectionRefs = useRef({});
    const [active, setActive] = useState("about");

    /* Lock page scroll + Esc to close */
    useEffect(() => {
        if (!show) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = prevOverflow;
            document.removeEventListener("keydown", onKey);
        };
    }, [show, onClose]);

    /* On open: jump straight to whichever section was clicked */
    useEffect(() => {
        if (!show) return;

        setActive(section);

        const frame = requestAnimationFrame(() => {
            const body = bodyRef.current;
            const el = sectionRefs.current[section];
            if (!body || !el) return;
            body.scrollTo({ top: el.offsetTop, behavior: "auto" });
        });

        return () => cancelAnimationFrame(frame);
    }, [show, section]);

    const scrollToSection = (id) => {
        const body = bodyRef.current;
        const el = sectionRefs.current[id];
        if (!body || !el) return;

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        body.scrollTo({ top: el.offsetTop, behavior: reduce ? "auto" : "smooth" });
        setActive(id);
    };

    /* Keep the tab highlight in sync while scrolling */
    const handleScroll = () => {
        const body = bodyRef.current;
        if (!body) return;

        const probe = body.scrollTop + 80;
        let current = ABOUT_TABS[0].id;

        ABOUT_TABS.forEach((t) => {
            const el = sectionRefs.current[t.id];
            if (el && el.offsetTop <= probe) current = t.id;
        });

        if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) {
            current = ABOUT_TABS[ABOUT_TABS.length - 1].id;
        }

        setActive((prev) => (prev === current ? prev : current));
    };

    if (!show) return null;

    /* Portal to <body> so the page's container-type doesn't trap position: fixed */
    return createPortal(
        <>
            <AboutModalStyles />
            <div
                className="abt-backdrop"
                style={modalStyles.backdrop}
                onMouseDown={(e) => {
                    if (e.target === e.currentTarget) onClose();
                }}
            >
                <div
                    className="abt-dialog"
                    style={modalStyles.dialog}
                    lang="en"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="abt-title"
                >
                    {/* Header */}
                    <div className="abt-header" style={modalStyles.header}>
                        <div style={modalStyles.headerLeft}>
                            <div className="abt-header-icon" style={modalStyles.headerIcon}>
                                <InfoCircle size={20} color={CRIMSON} />
                            </div>
                            <div>
                                <h2 id="abt-title" className="abt-header-title" style={modalStyles.headerTitle}>ProTrack Portal</h2>
                                <p className="abt-header-sub" style={modalStyles.headerSub}>
                                    Institutional Procurement Monitoring &amp; Supplier Document Management System
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="abt-close"
                            style={modalStyles.closeBtn}
                            onClick={onClose}
                            aria-label="Close"
                        >
                            <X size={22} />
                        </button>
                    </div>

                    {/* Section tabs */}
                    <div className="abt-tabs" style={modalStyles.tabs} role="tablist">
                        {ABOUT_TABS.map(({ id, label, short, Icon }) => {
                            const isActive = active === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    className={`abt-tab${isActive ? " abt-tab-active" : ""}`}
                                    style={{ ...modalStyles.tab, ...(isActive ? modalStyles.tabActive : {}) }}
                                    onClick={() => scrollToSection(id)}
                                >
                                    <Icon size={13} />
                                    <span className="abt-tab-full">{label}</span>
                                    <span className="abt-tab-short">{short}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Scrollable content */}
                    <div
                        ref={bodyRef}
                        className="abt-body"
                        style={modalStyles.body}
                        onScroll={handleScroll}
                    >
                        {/* ---------- About ---------- */}
                        <section
                            ref={(el) => (sectionRefs.current.about = el)}
                            style={modalStyles.section}
                        >
                            <SectionHead
                                Icon={InfoCircle}
                                title="About ProTrack Portal"
                                lead="Learn more about the system, its purpose, and its features."
                            />

                            <h4 style={modalStyles.subHeading}>What is ProTrack?</h4>
                            <p style={modalStyles.p}>
                                ProTrack is a web-based procurement monitoring and supplier document management system
                                with AI-assisted features, built for Batangas State University and other state
                                universities and colleges. It puts purchase requests, supplier records, and procurement
                                reports in one place, so the Procurement Office no longer has to depend on scattered,
                                semi-manual processes.
                            </p>

                            <h4 style={modalStyles.subHeading}>Why we built it</h4>
                            <p style={modalStyles.p}>
                                Many procurement offices still deal with delayed purchase requests, requests that are
                                hard to track, inconsistent records, and supplier documents that take time to verify.
                                ProTrack was made to address these problems. Staff can see where a request stands in
                                real time, suppliers can submit and update their documents through one portal, and the
                                office can produce reports without encoding everything by hand. It also supports the
                                University in keeping its procurement in line with Republic Act No. 12009, the New
                                Government Procurement Act.
                            </p>

                            <h4 style={modalStyles.subHeading}>Who uses ProTrack</h4>
                            <p style={modalStyles.p}>
                                ProTrack has six user roles. Each role gets its own portal based on what that person
                                does in the procurement process.
                            </p>
                            <ul style={modalStyles.ul}>
                                {ROLES.map(([role, desc]) => (
                                    <li key={role} style={modalStyles.li}>
                                        <span style={modalStyles.dot} />
                                        <strong style={{ color: INK }}>{role}:</strong> {desc}
                                    </li>
                                ))}
                            </ul>

                            <h4 style={modalStyles.subHeading}>What you can do here</h4>
                            <Bullets items={FEATURES} />

                            <h4 style={modalStyles.subHeading}>How AI is used</h4>
                            <p style={modalStyles.p}>
                                ProTrack uses AI to help procurement staff classify items, match them to standardized
                                items, and check them against procurement requirements, including RA 12009. These are
                                suggestions only. Authorized personnel still review the results and make the final
                                decision to approve, reject, or assign. The AI does not give a legal ruling or
                                guarantee full compliance.
                            </p>

                            <h4 style={modalStyles.subHeading}>Our commitment</h4>
                            <p style={modalStyles.p}>
                                The ProTrack team will keep improving the system so that procurement at the University
                                stays transparent, accountable, and easier for everyone involved, from the departments
                                that file requests to the suppliers who fulfill them.
                            </p>
                        </section>

                        {/* ---------- Terms ---------- */}
                        <section
                            ref={(el) => (sectionRefs.current.terms = el)}
                            style={{ ...modalStyles.section, ...modalStyles.sectionDivider }}
                        >
                            <SectionHead
                                Icon={FileEarmarkText}
                                title="Terms and Conditions"
                                lead="Please read these terms carefully before using ProTrack."
                            />
                            <span style={modalStyles.effective}>
                                Effective Date: [To be filled in upon deployment] &nbsp;|&nbsp; Last Updated: [To be filled in upon deployment]
                            </span>
                            <Clauses items={TERMS} />
                        </section>

                        {/* ---------- Privacy ---------- */}
                        <section
                            ref={(el) => (sectionRefs.current.privacy = el)}
                            style={{ ...modalStyles.section, ...modalStyles.sectionDivider }}
                        >
                            <SectionHead
                                Icon={ShieldLock}
                                title="Privacy Policy"
                                lead="How ProTrack collects, uses, and protects your information."
                            />
                            <span style={modalStyles.effective}>
                                Effective Date: [To be filled in upon deployment] &nbsp;|&nbsp; Last Updated: [To be filled in upon deployment]
                            </span>
                            <Clauses items={PRIVACY} />
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="abt-footer" style={modalStyles.footer}>
                        <p className="abt-footer-note" style={modalStyles.footerNote}>ProTrack is a Capstone Project of the ProTrack Development Team, Batangas State University.</p>
                        <button type="button" className="abt-footer-btn" style={modalStyles.footerBtn} onClick={onClose}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </>,
        document.body
    );
};

/* =====================================================================
   PROFILE PAGE
   ===================================================================== */

const ResponsiveStyles = () => (
    <style>{`
        .ptd-container {
            container-type: inline-size;
            container-name: ptd;
        }

        /* About rows: subtle hover + keyboard focus */
        .ptd-about-row svg { transition: transform 140ms ease; }
        .ptd-about-row:hover svg { fill: ${CRIMSON} !important; transform: translateX(2px); }
        .ptd-about-row:hover p { color: ${INK}; }
        .ptd-about-row:focus-visible {
            outline: 2px solid ${CRIMSON};
            outline-offset: 2px;
            border-radius: 6px;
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

    /* About / Terms / Privacy modal — `section` decides where it opens */
    const [aboutModal, setAboutModal] = useState({ show: false, section: "about" });
    const openAbout = (section) => setAboutModal({ show: true, section });
    const closeAbout = () => setAboutModal((prev) => ({ ...prev, show: false }));

    const handleRowKey = (section) => (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openAbout(section);
        }
    };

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
                    title: "Invalid File Type",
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
                message: "An error occurred. Try again later."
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
        .join("") || "-";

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

                            <div
                                className="ptd-about-row"
                                style={styles.listRow}
                                role="button"
                                tabIndex={0}
                                onClick={() => openAbout("about")}
                                onKeyDown={handleRowKey("about")}
                            >
                                <p style={styles.listLabel}>About ProTrack Portal</p>
                                <ChevronRight size={13} color="#9a9a9a" />
                            </div>
                            <div
                                className="ptd-about-row"
                                style={styles.listRow}
                                role="button"
                                tabIndex={0}
                                onClick={() => openAbout("terms")}
                                onKeyDown={handleRowKey("terms")}
                            >
                                <p style={styles.listLabel}>Terms and Conditions</p>
                                <ChevronRight size={13} color="#9a9a9a" />
                            </div>
                            <div
                                className="ptd-about-row"
                                style={{ ...styles.listRowLast, cursor: "pointer" }}
                                role="button"
                                tabIndex={0}
                                onClick={() => openAbout("privacy")}
                                onKeyDown={handleRowKey("privacy")}
                            >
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

            <AboutModal
                show={aboutModal.show}
                section={aboutModal.section}
                onClose={closeAbout}
            />

        </SupplierLayout>
    );
};

export default Profile;
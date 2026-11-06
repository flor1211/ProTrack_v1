
import { useEffect, useState } from "react";
import { acceptLegalDocument } from "../../services/legalService";
import { logout } from "../../utils/auth";

export const TERMS_SECTIONS = [
    {
        heading: "1. Introduction",
        paragraphs: [
            "ProTrack is a multi-tenant Procurement Tracking System designed to support institutional procurement planning, tracking, documentation, and supplier-related activities.",
            "These Terms apply to all individual account holders, including Tenant Administrators, Procurement Heads, Procurement Staff, BAC Members, Department Heads, Suppliers, and SuperAdmins.",
            "These Terms are separate from the Institutional Service Agreement between ProTrack and your institution."
        ]
    },
    {
        heading: "2. Account and Access",
        paragraphs: [
            "You may access ProTrack only through an authorized account. You must provide accurate account information, keep your credentials confidential, avoid sharing your account, and report suspected unauthorized access.",
            "ProTrack uses role-based access controls to restrict access according to assigned responsibilities and tenant membership."
        ]
    },
    {
        heading: "3. Acceptable Use",
        paragraphs: [
            "You must use ProTrack only for legitimate and authorized purposes.",
            "You must not submit false procurement information, impersonate another user, access another tenant's information without authorization, disclose confidential information, bypass security controls, upload malicious files, or disrupt platform operations."
        ]
    },
    {
        heading: "4. User Responsibilities",
        paragraphs: [
            "You are responsible for the accuracy and authorization of information and documents you submit.",
            "Institutional users must follow their institution's procurement procedures. Suppliers must ensure that their submitted information, quotations, and documents are accurate and authentic.",
            "ProTrack supports procurement administration and tracking but does not replace applicable laws, institutional policies, or authorized procurement decisions."
        ]
    },
    {
        heading: "5. AI-Assisted Features",
        paragraphs: [
            "ProTrack may use AI to assist with procurement item categorization. AI-generated results are suggestions and must be reviewed by authorized personnel.",
            "AI does not independently approve Purchase Requests, select procurement methods, award contracts, or make final procurement decisions."
        ]
    },
    {
        heading: "6. Confidentiality and Intellectual Property",
        paragraphs: [
            "You must protect confidential information accessed through ProTrack and use it only for authorized purposes.",
            "The ProTrack software, source code, designs, branding, and related platform materials remain the property of their respective rights holders.",
            "Institutional procurement records remain subject to the rights and policies of the applicable institution."
        ]
    },
    {
        heading: "7. Platform Availability and Account Suspension",
        paragraphs: [
            "ProTrack may undergo maintenance, updates, or temporary interruptions.",
            "Access may be restricted or suspended when necessary due to security concerns, violation of these Terms, loss of authorization, institutional requests, or legal requirements.",
            "Account suspension or termination does not automatically mean associated institutional records will be deleted."
        ]
    },
    {
        heading: "8. Privacy",
        paragraphs: [
            "Your use of ProTrack is also governed by the applicable Privacy Notice.",
            "Acknowledging the Privacy Notice does not automatically constitute consent to every processing activity. Separate consent will be requested when required."
        ]
    },
    {
        heading: "9. Changes, Governing Law, and Contact",
        paragraphs: [
            "ProTrack may update these Terms to reflect changes in platform operations, features, security requirements, or applicable laws. Material updates may require renewed acceptance.",
            "These Terms are governed by the laws of the Republic of the Philippines.",
            "For questions, contact the ProTrack service operator through its official contact details."
        ]
    }
];

export const PRIVACY_SECTIONS = [
    {
        heading: "1. Introduction",
        paragraphs: [
            "ProTrack respects your privacy and is committed to protecting personal information processed through the platform.",
            "This Notice explains what personal data may be collected, how it is used, who may access it, how it is protected, and how you may exercise your privacy rights.",
            "Processing is subject to the Philippine Data Privacy Act of 2012 (Republic Act No. 10173), its Implementing Rules and Regulations, and applicable National Privacy Commission issuances."
        ]
    },
    {
        heading: "2. Who Processes Your Personal Data?",
        paragraphs: [
            "For institutional procurement information, the applicable institution may act as the Personal Information Controller (PIC), while the ProTrack service operator may act as its Personal Information Processor (PIP).",
            "For platform operations where the ProTrack operator independently determines the purposes and means of processing, it may act as a separate PIC.",
            "The actual roles depend on the parties' processing arrangements."
        ]
    },
    {
        heading: "3. Personal Data We May Collect",
        paragraphs: [
            "Account information may include your name, username, email address, account status, assigned role, department, and institution.",
            "Supplier information may include business details, authorized representatives, contact information, verification documents, and supplier submissions.",
            "Procurement records may include Purchase Requests, PPMP and APP records, quotations, supplier information, Purchase Orders, approvals, and supporting documents.",
            "System information may include login activity, audit logs, timestamps, notification information, and relevant technical data.",
            "ProTrack may also retain records of your acceptance of the Terms and acknowledgement of this Notice."
        ]
    },
    {
        heading: "4. Why We Process Your Information",
        paragraphs: [
            "Personal data may be processed for account management, authentication, role assignment, procurement planning and tracking, supplier participation, document management, notifications, audit monitoring, platform security, AI-assisted item categorization, and compliance with legal obligations."
        ]
    },
    {
        heading: "5. Lawful Basis for Processing",
        paragraphs: [
            "Personal data is processed only when an applicable lawful basis exists under the Data Privacy Act. Depending on the activity, this may include consent, contractual necessity, legal obligation, public authority functions, protection of vital interests, or legitimate interests.",
            "Acknowledging this Notice does not automatically mean that you consent to every processing activity. Separate consent will be obtained when consent is the applicable lawful basis."
        ]
    },
    {
        heading: "6. AI-Assisted Item Categorization",
        paragraphs: [
            "ProTrack uses AI-assisted item categorization to help authorized users classify procurement items. Relevant procurement item descriptions and categorization inputs may be processed through an AI service provider.",
            "AI results require human review and validation. They do not independently approve procurement transactions, select procurement methods, or make final procurement decisions."
        ]
    },
    {
        heading: "7. Who May Access Your Information?",
        paragraphs: [
            "When necessary and authorized, personal data may be accessed by authorized institutional personnel, relevant suppliers and procurement participants, authorized ProTrack administrators and support personnel, technology and infrastructure providers, and government or regulatory authorities when required or permitted by law.",
            "Access is subject to applicable permissions, processing purposes, and security requirements."
        ]
    },
    {
        heading: "8. Storage, Security, and Retention",
        paragraphs: [
            "ProTrack uses database, file-storage, hosting, notification, and other technology services to operate the platform.",
            "Reasonable technical and organizational safeguards are implemented to protect personal data against unauthorized access, disclosure, alteration, loss, or misuse.",
            "Information is retained only as long as necessary for its declared purposes, institutional requirements, and applicable legal obligations. Different record categories may have different retention periods.",
            "Some technology providers may process or store information outside the Philippines. Applicable processing locations and safeguards should be identified in the relevant service-provider information."
        ]
    },
    {
        heading: "9. Your Privacy Rights",
        paragraphs: [
            "Under the Data Privacy Act, you may exercise applicable rights, including the right to be informed, access your personal data, object to certain processing, request correction, request erasure or blocking where applicable, data portability where applicable, seek damages under applicable law, and lodge a complaint with the National Privacy Commission.",
            "These rights are subject to applicable legal conditions and limitations, including lawful record-retention requirements."
        ]
    },
    {
        heading: "10. How to Contact Us",
        paragraphs: [
            "For institutional procurement information, contact your institution's designated Data Protection Officer or privacy office.",
            "For platform-related privacy concerns, contact the ProTrack service operator through its official privacy contact details.",
            "You may also visit the National Privacy Commission at https://privacy.gov.ph/."
        ]
    },
    {
        heading: "11. Updates to This Notice",
        paragraphs: [
            "This Privacy Notice may be updated when ProTrack's services, data-processing activities, or applicable legal requirements change.",
            "Updated versions will include their corresponding version numbers and effective dates. You may be required to acknowledge receipt of a revised Notice.",
            "Where separate consent is required for a processing activity, it will be requested independently."
        ]
    }
];

const PolicyCard = ({
    documentType,
    policy,
    sections,
    checked,
    onCheck,
    disabled
}) => {
    const isTerms = documentType === "TERMS";

    return (
        <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">

                <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                    <div>
                        <h4 className="fw-bold mb-1">
                            {policy?.title || (
                                isTerms
                                    ? "Terms and Conditions"
                                    : "Privacy Notice"
                            )}
                        </h4>

                        <small className="text-muted">
                            Version {policy?.version || "1.0"}
                        </small>
                    </div>

                    {policy?.completed && (
                        <span className="badge text-bg-success">
                            Completed
                        </span>
                    )}
                </div>

                <div
                    style={{
                        maxHeight: "390px",
                        overflowY: "auto",
                        border: "1px solid #e5e7eb",
                        borderRadius: "10px",
                        padding: "18px",
                        background: "#fafafa"
                    }}
                >
                    {sections.map((section, index) => (
                        <section key={section.heading} className="mb-3">
                            <h6 className="fw-bold">
                                {section.heading}
                            </h6>

                            {section.paragraphs.map((paragraph, pIndex) => (
                                <p
                                    key={pIndex}
                                    className="text-secondary"
                                    style={{
                                        fontSize: "13px",
                                        lineHeight: 1.7
                                    }}
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </section>
                    ))}
                </div>

                <div className="form-check mt-3">
                    <input
                        id={`legal-${documentType}`}
                        type="checkbox"
                        className="form-check-input"
                        checked={policy?.completed ? true : checked}
                        disabled={policy?.completed || disabled}
                        onChange={(event) => onCheck(event.target.checked)}
                    />

                    <label
                        htmlFor={`legal-${documentType}`}
                        className="form-check-label"
                        style={{
                            fontSize: "13px",
                            lineHeight: 1.6
                        }}
                    >
                        {isTerms
                            ? "I have read and agree to the ProTrack End-User Terms and Conditions."
                            : "I acknowledge that I have received and read the ProTrack Privacy Notice."}
                    </label>
                </div>

            </div>
        </div>
    );
};

const LegalAgreement = ({ policies = [], onCompleted, user }) => {
    const termsPolicy = policies.find(
        (item) => item.document_type === "TERMS"
    );

    const privacyPolicy = policies.find(
        (item) => item.document_type === "PRIVACY"
    );

    const [termsChecked, setTermsChecked] = useState(false);
    const [privacyChecked, setPrivacyChecked] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setTermsChecked(Boolean(termsPolicy?.completed));
        setPrivacyChecked(Boolean(privacyPolicy?.completed));
    }, [
        termsPolicy?.completed,
        privacyPolicy?.completed
    ]);

    const canContinue =
        (termsPolicy?.completed || termsChecked) &&
        (privacyPolicy?.completed || privacyChecked);

    const handleSubmit = async () => {
        if (!canContinue || saving) return;

        try {
            setSaving(true);
            setError("");

            if (!termsPolicy?.completed) {
                const result = await acceptLegalDocument("TERMS");

                if (!result?.success) {
                    throw new Error(
                        result?.message || "Unable to record Terms acceptance."
                    );
                }
            }

            if (!privacyPolicy?.completed) {
                const result = await acceptLegalDocument("PRIVACY");

                if (!result?.success) {
                    throw new Error(
                        result?.message || "Unable to record Privacy acknowledgement."
                    );
                }
            }

            if (typeof onCompleted === "function") {
                await onCompleted();
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to save your legal acknowledgement. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        logout();

        const loginPath =
            user?.role === "SUPPLIER"
                ? "/supplier/login"
                : user?.role === "SUPER_ADMIN"
                    ? "/super/login"
                    : "/login";

        window.location.assign(loginPath);
    };

    return (
        <div
            className="min-vh-100"
            style={{
                background: "#f8fafc",
                fontFamily: "'Inter', 'Segoe UI', sans-serif"
            }}
        >
            <div
                className="container py-5"
                style={{ maxWidth: "900px" }}
            >

                <div className="text-center mb-4">
                    <img
                        src="/protrack-logo.png"
                        alt="ProTrack"
                        style={{
                            height: "65px",
                            objectFit: "contain",
                            marginBottom: "15px"
                        }}
                    />

                    <h2 className="fw-bold mb-2">
                        Welcome to ProTrack
                    </h2>

                    <p className="text-muted">
                        Please review and complete the required legal
                        acknowledgements before continuing.
                    </p>
                </div>

                <div
                    className="alert alert-light border"
                    role="alert"
                    style={{ fontSize: "13px" }}
                >
                    Your account is authenticated, but access to the
                    platform is paused until the required actions below
                    are completed.
                </div>

                <PolicyCard
                    documentType="TERMS"
                    policy={termsPolicy}
                    sections={TERMS_SECTIONS}
                    checked={termsChecked}
                    onCheck={setTermsChecked}
                    disabled={saving}
                />

                <PolicyCard
                    documentType="PRIVACY"
                    policy={privacyPolicy}
                    sections={PRIVACY_SECTIONS}
                    checked={privacyChecked}
                    onCheck={setPrivacyChecked}
                    disabled={saving}
                />

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 mt-4">

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={handleLogout}
                        disabled={saving}
                    >
                        Log Out
                    </button>

                    <button
                        type="button"
                        className="btn text-white px-4"
                        style={{
                            background: "#8B0000",
                            borderColor: "#8B0000",
                            minWidth: "190px"
                        }}
                        onClick={handleSubmit}
                        disabled={!canContinue || saving}
                    >
                        {saving
                            ? "Saving..."
                            : "Agree and Continue"}
                    </button>

                </div>

                <p
                    className="text-muted text-center mt-4 mb-0"
                    style={{ fontSize: "11px" }}
                >
                    ProTrack · Secure Institutional Procurement Platform
                </p>

            </div>
        </div>
    );
};

export default LegalAgreement;

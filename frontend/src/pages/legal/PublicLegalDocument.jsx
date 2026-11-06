import { Link, useParams, useSearchParams } from "react-router-dom";
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from "./LegalAgreement";

const PublicLegalDocument = () => {
    const { documentType } = useParams();
    const [searchParams] = useSearchParams();

    const isTerms = documentType === "terms";
    const isPrivacy = documentType === "privacy";

    if (!isTerms && !isPrivacy) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: "#f8fafc" }}>
                <div className="text-center">
                    <h2 className="fw-bold">Document not found</h2>
                    <p className="text-muted">The requested legal document is unavailable.</p>
                    <Link to="/login" className="btn btn-outline-secondary">Back to Login</Link>
                </div>
            </div>
        );
    }

    const title = isTerms ? "Terms and Conditions" : "Privacy Notice";
    const sections = isTerms ? TERMS_SECTIONS : PRIVACY_SECTIONS;
    const from = searchParams.get("from");
    const loginPath = from === "supplier" ? "/supplier/login" : "/login";

    return (
        <div
            className="min-vh-100"
            style={{
                background: "#f8fafc",
                fontFamily: "'Inter', 'Segoe UI', sans-serif"
            }}
        >
            <div className="container py-5" style={{ maxWidth: "900px" }}>
                <div className="text-center mb-4">
                    <img
                        src="/protrack-logo.png"
                        alt="ProTrack"
                        style={{ height: "65px", objectFit: "contain", marginBottom: "15px" }}
                    />
                    <h2 className="fw-bold mb-2">{title}</h2>
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                        ProTrack · Secure Institutional Procurement Platform
                    </p>
                </div>

                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                            <h5 className="fw-bold mb-0">{title}</h5>
                            <span className="badge text-bg-light border text-secondary">Version 1.0</span>
                        </div>

                        {sections.map((section) => (
                            <section key={section.heading} className="mb-4">
                                <h6 className="fw-bold">{section.heading}</h6>
                                {section.paragraphs.map((paragraph, index) => (
                                    <p
                                        key={index}
                                        className="text-secondary mb-2"
                                        style={{ fontSize: "13px", lineHeight: 1.75 }}
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                            </section>
                        ))}

                        <div className="border-top pt-3 mt-4 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                            <Link to={loginPath} className="btn btn-outline-secondary">
                                Back to Login
                            </Link>
                            <div className="d-flex flex-wrap gap-3">
                                <Link
                                    to={`/legal/terms?from=${from === "supplier" ? "supplier" : "institutional"}`}
                                    className="small text-decoration-none"
                                    style={{ color: "#8B0000", fontWeight: 600 }}
                                >
                                    Terms and Conditions
                                </Link>
                                <Link
                                    to={`/legal/privacy?from=${from === "supplier" ? "supplier" : "institutional"}`}
                                    className="small text-decoration-none"
                                    style={{ color: "#8B0000", fontWeight: 600 }}
                                >
                                    Privacy Notice
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicLegalDocument;

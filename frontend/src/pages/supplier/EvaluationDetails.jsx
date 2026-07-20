import { useNavigate, useParams } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const MAROON = "#8B0000";

// ---- Inline SVG icons ----

const IconChevronLeft = () => (
    <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconInfo = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="#9CA3AF" strokeWidth="1.6"/>
        <path d="M12 11v5" stroke="#9CA3AF" strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="12" cy="8" r="0.9" fill="#9CA3AF"/>
    </svg>
);

const IconNotes = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconShield = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

// ---- Status badge (same as EvaluationHistory.jsx) ----

const StatusBadge = ({ status }) => {
    const styles = {
        EXCELLENT: { bg: "#EFF6FF", color: "#2563EB", border: "#BFDBFE" },
        "ABOVE AVERAGE": { bg: "#F0FDF4", color: "#16A34A", border: "#BBF7D0" },
        STANDARD: { bg: "#FFFBEB", color: "#D97706", border: "#FDE68A" },
        "BELOW AVERAGE": { bg: "#FEF2F2", color: "#DC2626", border: "#FECACA" },
    };
    const s = styles[status] || { bg: "#F3F4F6", color: "#374151", border: "#E5E7EB" };
    return (
        <span
            style={{
                display: "inline-block",
                backgroundColor: s.bg,
                color: s.color,
                border: `1px solid ${s.border}`,
                fontSize: "0.72rem",
                fontWeight: 600,
                padding: "0.25em 0.75em",
                borderRadius: 999,
                letterSpacing: "0.03em",
            }}
        >
            {status}
        </span>
    );
};

// ---- Progress row (same as Performance.jsx) ----

const ProgressRow = ({ label, value }) => (
    <div className="mb-4">
        <div className="d-flex justify-content-between mb-2">
            <span style={{ fontSize: "0.92rem", color: "#1F2329" }}>{label}</span>
            <span className="fw-semibold" style={{ fontSize: "0.92rem", color: "#1F2329" }}>{value}%</span>
        </div>
        <div className="rounded-pill" style={{ height: 8, backgroundColor: "#E9D5D5", overflow: "hidden" }}>
            <div
                className="rounded-pill"
                style={{ height: "100%", width: `${value}%`, backgroundColor: MAROON, transition: "width 0.4s ease" }}
            />
        </div>
    </div>
);

// ---- Hardcoded evaluation records (keyed by PO number) ----

const evaluationRecords = {
    "PO-2024-013": {
        date: "May 12, 2024",
        score: 94,
        status: "EXCELLENT",
        metrics: [
            { label: "Delivery Timeliness", value: 98 },
            { label: "Quality of Goods", value: 96 },
            { label: "Document Compliance", value: 95 },
            { label: "Responsiveness", value: 92 },
        ],
        officerNotes:
            "Outstanding performance across all evaluation criteria. Delivery was ahead of schedule and documentation was fully compliant with no revisions needed.",
        officerName: "Jameson Sterling",
        officerRole: "Lead Procurement Officer",
        authId: "8X-991A",
    },
    "PO-2024-014": {
        date: "May 15, 2024",
        score: 85,
        status: "ABOVE AVERAGE",
        metrics: [
            { label: "Delivery Timeliness", value: 95 },
            { label: "Quality of Goods", value: 97 },
            { label: "Document Compliance", value: 98 },
            { label: "Responsiveness", value: 94 },
        ],
        officerNotes:
            "Supplier maintained exceptional lead times throughout the manufacturing phase. Quality control documentation was pristine. A slight delay in the final dispatch response was noted, though it did not impact the overall delivery deadline.",
        officerName: "Jameson Sterling",
        officerRole: "Lead Procurement Officer",
        authId: "8X-992L",
    },
    "PO-2024-012": {
        date: "May 08, 2024",
        score: 72,
        status: "STANDARD",
        metrics: [
            { label: "Delivery Timeliness", value: 78 },
            { label: "Quality of Goods", value: 80 },
            { label: "Document Compliance", value: 70 },
            { label: "Responsiveness", value: 60 },
        ],
        officerNotes:
            "Delivery met the required deadline with acceptable product quality. Documentation had minor gaps that required one round of clarification before approval.",
        officerName: "Marissa Uy",
        officerRole: "Procurement Officer",
        authId: "8X-990C",
    },
    "PO-2024-011": {
        date: "May 02, 2024",
        score: 48,
        status: "BELOW AVERAGE",
        metrics: [
            { label: "Delivery Timeliness", value: 40 },
            { label: "Quality of Goods", value: 55 },
            { label: "Document Compliance", value: 45 },
            { label: "Responsiveness", value: 52 },
        ],
        officerNotes:
            "Delivery was delayed beyond the agreed timeline and required multiple follow-ups. Document compliance also needed revisions before final acceptance.",
        officerName: "Marissa Uy",
        officerRole: "Procurement Officer",
        authId: "8X-988F",
    },
};

// ---- Main component ----

const EvaluationDetails = () => {
    const navigate = useNavigate();
    const { po } = useParams();
    const evaluation = evaluationRecords[po];

    if (!evaluation) {
        return (
            <SupplierLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <button
                        type="button"
                        onClick={() => navigate("/supplier/evaluation-history")}
                        style={{
                            background: "none",
                            border: "1px solid #D1D5DB",
                            borderRadius: 6,
                            width: 34,
                            height: 34,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            flexShrink: 0,
                        }}
                    >
                        <IconChevronLeft />
                    </button>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329" }}>Evaluation Details</h4>
                </div>
                <div className="border rounded p-5 text-center" style={{ color: "#9CA3AF" }}>
                    <p className="mb-3">No evaluation record found for "{po}".</p>
                    <button
                        onClick={() => navigate("/supplier/evaluation-history")}
                        className="btn fw-semibold"
                        style={{ backgroundColor: MAROON, color: "#fff", border: "none", padding: "0.5rem 1.2rem", fontSize: "0.88rem" }}
                    >
                        Back to Evaluation History
                    </button>
                </div>
            </SupplierLayout>
        );
    }

    const { score, status, date, metrics, officerNotes, officerName, officerRole, authId } = evaluation;

    return (
        <SupplierLayout>
            {/* Back to Evaluation History */}
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate("/supplier/evaluation-history")}
                    style={{
                        background: "none",
                        border: "1px solid #D1D5DB",
                        borderRadius: 6,
                        width: 34,
                        height: 34,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        flexShrink: 0,
                    }}
                >
                    <IconChevronLeft />
                </button>
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329" }}>Evaluation Details</h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem" }}>
                        Review performance metrics and procurement officer feedback for contract {po}.
                    </p>
                </div>
            </div>

            {/* Score summary card */}
            <div className="bg-white border rounded shadow-sm p-4 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <span className="fw-bold" style={{ fontSize: "1.15rem", color: MAROON }}>{po}</span>
                        <StatusBadge status={status} />
                    </div>
                    <div className="d-flex align-items-center gap-2" style={{ fontSize: "0.85rem", color: "#6B7280" }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="3" y="4" width="18" height="18" rx="2" stroke="#6B7280" strokeWidth="2"/>
                            <line x1="16" y1="2" x2="16" y2="6" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/>
                            <line x1="8" y1="2" x2="8" y2="6" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/>
                            <line x1="3" y1="10" x2="21" y2="10" stroke="#6B7280" strokeWidth="2"/>
                        </svg>
                        <span>Evaluation Date: {date}</span>
                    </div>
                </div>

                <div className="d-flex align-items-baseline gap-2" style={{ borderLeft: "1px solid #E5E7EB", paddingLeft: "1.5rem" }}>
                    <span className="fw-bold" style={{ fontSize: "2.75rem", lineHeight: 1, color: MAROON }}>{score}</span>
                    <span style={{ fontSize: "1rem", color: "#9CA3AF" }}>/ 100</span>
                </div>
            </div>

            {/* Bottom row: Performance Breakdown + Officer Notes */}
            <div className="row g-4">
                <div className="col-lg-6">
                    <div className="bg-white rounded-4 p-4 shadow-sm h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0" style={{ color: "#1F2329" }}>Performance Breakdown</h5>
                            <IconInfo />
                        </div>
                        {metrics.map((m) => (
                            <ProgressRow key={m.label} label={m.label} value={m.value} />
                        ))}
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="bg-white rounded-4 p-4 shadow-sm h-100 d-flex flex-column">
                        <div className="d-flex align-items-center gap-2 mb-4">
                            <IconNotes />
                            <h5 className="fw-bold mb-0" style={{ color: "#1F2329" }}>Officer Notes</h5>
                        </div>

                        <blockquote
                            className="mb-4"
                            style={{
                                backgroundColor: "#F9FAFB",
                                borderLeft: `3px solid ${MAROON}`,
                                borderRadius: 6,
                                padding: "1rem 1.1rem",
                                fontSize: "0.9rem",
                                fontStyle: "italic",
                                color: "#4B5563",
                                lineHeight: 1.7,
                                margin: 0,
                            }}
                        >
                            "{officerNotes}"
                        </blockquote>

                        <div className="d-flex align-items-center gap-3 mt-auto pt-3 border-top">
                            <div
                                className="d-flex align-items-center justify-content-center fw-bold"
                                style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: "#F3E5E5", color: MAROON, fontSize: "0.85rem", flexShrink: 0 }}
                            >
                                {officerName.split(" ").map((n) => n[0]).join("")}
                            </div>
                            <div className="flex-fill">
                                <p className="fw-semibold mb-0" style={{ fontSize: "0.88rem", color: "#1F2329" }}>{officerName}</p>
                                <p className="mb-0 text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.04em", color: "#9CA3AF" }}>{officerRole}</p>
                            </div>
                            <div className="d-flex flex-column align-items-center gap-1" style={{ flexShrink: 0 }}>
                                <IconShield />
                                <span style={{ fontSize: "0.62rem", color: "#9CA3AF", whiteSpace: "nowrap" }}>ID: {authId}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SupplierLayout>
    );
};

export default EvaluationDetails;
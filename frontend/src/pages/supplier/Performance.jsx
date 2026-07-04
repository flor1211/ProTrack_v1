import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const MAROON = "#8B0000";

// ---- Inline SVG icons ----

const IconInfo = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="#9CA3AF" strokeWidth="1.6"/>
        <path d="M12 11v5" stroke="#9CA3AF" strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="12" cy="8" r="0.9" fill="#9CA3AF"/>
    </svg>
);

const IconCheckCircle = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8.5 12.5l2.3 2.3 4.7-5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconClockKpi = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconShieldKpi = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 12l2 2 4-4" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconFolderKpi = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconHistory = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 12a9 9 0 1 0 3-6.7" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3 4v5h5" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 8v4l3 2" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconTrendUp = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 17l5-5 4 4 8-8" stroke="#1E8E3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M15 8h5v5" stroke="#1E8E3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconMedal = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="15" r="5" stroke="#fff" strokeWidth="1.6"/>
        <path d="M9 4l3 6 3-6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const StarIcon = ({ filled }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "#F5B700" : "none"} xmlns="http://www.w3.org/2000/svg">
        <path
            d="M12 2.5l2.9 6.1 6.6.6-5 4.5 1.5 6.6L12 16.9l-5.9 3.4 1.5-6.6-5-4.5 6.6-.6L12 2.5z"
            stroke="#F5B700"
            strokeWidth="1.4"
            strokeLinejoin="round"
        />
    </svg>
);

// ---- Reusable pieces ----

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

const statusStyles = {
    "ABOVE AVERAGE": { bg: "#DCFCE7", color: "#15803D" },
    STANDARD: { bg: "#DBEAFE", color: "#1D4ED8" },
    EXCEPTIONAL: { bg: "#FEF9C3", color: "#A16207" },
};

// ---- Main component ----

const Performance = () => {
    const navigate = useNavigate();

    const stats = [
        { label: "Completed Contracts", value: 25, icon: <IconCheckCircle /> },
        { label: "On-Time Delivery", value: "96%", icon: <IconClockKpi /> },
        { label: "Compliance Score", value: "98%", icon: <IconShieldKpi /> },
        { label: "Active POs", value: 3, icon: <IconFolderKpi /> },
    ];

    const breakdown = [
        { label: "Delivery Timeliness", value: 95 },
        { label: "Quality of Goods", value: 97 },
        { label: "Document Compliance", value: 98 },
        { label: "Responsiveness", value: 94 },
    ];

    const evaluations = [
        { po: "PO-2024-014", date: "May 15, 2024", score: 85, status: "ABOVE AVERAGE" },
        { po: "PO-2024-013", date: "May 10, 2024", score: 80, status: "STANDARD" },
        { po: "PO-2024-011", date: "May 02, 2024", score: 92, status: "EXCEPTIONAL" },
    ];

    return (
        <SupplierLayout>
            <PageHeader
                title="My Performance"
                subtitle="Real-time procurement efficiency and compliance analytics."
            />

            {/* KPI cards — matches PurchaseOrders.jsx */}
            <div className="row mb-4 g-3">
                {stats.map((s) => (
                    <div className="col-md-3" key={s.label}>
                        <div className="border rounded-3 p-3 h-100">
                            <div className="d-flex align-items-center gap-2 mb-2">
                                {s.icon}
                                <span
                                    className="text-uppercase small fw-bold"
                                    style={{ color: MAROON, letterSpacing: "0.5px" }}
                                >
                                    {s.label}
                                </span>
                            </div>
                            <div className="fw-bold" style={{ fontSize: "1.75rem", color: "#1F2329" }}>{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>


            {/* Global Rank Index hero */}
            <div className="rounded-4 p-4 mb-4 position-relative" style={{ backgroundColor: MAROON, color: "#fff" }}>
                <div className="d-flex justify-content-between align-items-start mb-3">
                    <span
                        className="text-uppercase fw-semibold"
                        style={{ fontSize: "0.7rem", letterSpacing: "0.06em", color: "#E8B4B4" }}
                    >
                        Global Rank Index
                    </span>
                    <span
                        className="badge d-flex align-items-center gap-1 fw-semibold"
                        style={{ backgroundColor: "rgba(255,255,255,0.15)", fontSize: "0.75rem", padding: "0.45em 0.8em" }}
                    >
                        <IconMedal /> Excellent Tier
                    </span>
                </div>

                <div className="d-flex align-items-baseline gap-2 mb-2">
                    <span className="fw-bold" style={{ fontSize: "2.75rem", lineHeight: 1 }}>4.6</span>
                    <span style={{ fontSize: "1rem", color: "#E8B4B4" }}>/ 5.0</span>
                </div>

                <div className="d-flex align-items-center gap-2 mb-4">
                    <div className="d-flex gap-1">
                        {[1, 2, 3, 4].map((i) => <StarIcon key={i} filled />)}
                        <StarIcon filled={false} />
                    </div>
                    <span style={{ fontSize: "0.85rem", color: "#E8B4B4" }}>(258 Reviews)</span>
                </div>

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span style={{ fontSize: "0.88rem", color: "#F0D5D5" }}>
                        You are in the <u className="fw-semibold">Top 5%</u> of global manufacturers for quality.
                    </span>
                    <span
                        className="badge d-flex align-items-center gap-1 fw-semibold"
                        style={{ backgroundColor: "#1E8E3E", fontSize: "0.75rem", padding: "0.4em 0.7em" }}
                    >
                        <IconTrendUp /> +0.2%
                    </span>
                </div>
            </div>

            {/* Bottom row: Performance Breakdown + Recent Evaluations */}
            <div className="row g-4">
                <div className="col-lg-6">
                    <div className="bg-white rounded-4 p-4 shadow-sm h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0" style={{ color: "#1F2329" }}>Performance Breakdown</h5>
                            <IconInfo />
                        </div>
                        {breakdown.map((b) => (
                            <ProgressRow key={b.label} label={b.label} value={b.value} />
                        ))}
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="border rounded h-100 d-flex flex-column">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: MAROON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <IconHistory />
                            <span className="fw-bold">Recent Evaluations</span>
                        </div>

                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: MAROON }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: MAROON }}>
                                        Purchase Order
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: MAROON }}>
                                        Score
                                    </th>
                                    <th className="text-uppercase small fw-semibold py-3 pe-3 text-white" style={{ backgroundColor: MAROON }}>
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {evaluations.map((e) => (
                                    <tr key={e.po}>
                                        <td className="ps-3">
                                            <div className="fw-semibold" style={{ fontSize: "0.88rem", color: "#1F2329" }}>{e.po}</div>
                                            <div style={{ fontSize: "0.75rem", color: "#9CA3AF" }}>{e.date}</div>
                                        </td>
                                        <td>
                                            <span className="fw-bold" style={{ fontSize: "0.92rem", color: "#1F2329" }}>{e.score}</span>
                                            <span style={{ fontSize: "0.75rem", color: "#9CA3AF" }}> /100</span>
                                        </td>
                                        <td className="pe-3">
                                            <span
                                                className="badge rounded-pill fw-semibold"
                                                style={{
                                                    backgroundColor: statusStyles[e.status]?.bg,
                                                    color: statusStyles[e.status]?.color,
                                                    fontSize: "0.68rem",
                                                    padding: "0.35em 0.7em",
                                                }}
                                            >
                                                {e.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="d-flex justify-content-center py-3 mt-auto border-top">
                            <button
                                onClick={() => navigate("/supplier/evaluation-history")}
                                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                                style={{ backgroundColor: MAROON, color: "#fff", border: "none", padding: "0.5rem 1.1rem", fontSize: "0.88rem" }}
                            >
                                View All Evaluations
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </SupplierLayout>
    );
};

export default Performance;
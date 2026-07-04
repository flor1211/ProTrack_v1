import { useState } from "react";
import { Link } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import { Building2, ArrowUpDown, LayoutGrid } from "lucide-react";

const CRIMSON = "#7a1620";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const TABS = ["All", "Under Review", "Awarded", "Not Awarded", "Cancelled"];

const QUOTATIONS = [
    {
        id: "RFQ-2026-001",
        title: "Office Supplies and Materials",
        agency: "Batangas State University - Lipa",
        status: "UNDER REVIEW",
        abc: 250000,
        submittedDate: "Jun 20, 2026",
        avatars: [],
        extra: 0,
        bottomLeft: { type: "info", value: "3 suppliers invited" },
        bottomRight: { label: "View Details" },
    },
    {
        id: "RFQ-2026-002",
        title: "IT Equipment and Accessories",
        agency: "National Power Corporation",
        status: "AWARDED",
        abc: 550000,
        submittedDate: "Jun 15, 2026",
        avatars: [],
        extra: 0,
        bottomLeft: { type: "won" },
        bottomRight: { label: "View Details" },
    },
    {
        id: "RFQ-2026-003",
        title: "Janitorial Supplies",
        agency: "Philippine Science High School",
        status: "NOT AWARDED",
        abc: 120000,
        submittedDate: "Jun 10, 2026",
        avatars: [],
        extra: 0,
        bottomLeft: { type: "competition", value: "Competition: 12 Bidders" },
        bottomRight: { label: "View Detail" },
    },
    {
        id: "RFQ-2026-004",
        title: "Printing Services",
        agency: "City Government of Manila",
        status: "CANCELLED",
        abc: 80000,
        submittedDate: "Jun 8, 2026",
        avatars: [],
        extra: 0,
        bottomLeft: { type: "terminated", value: "Bidding Terminated by Agency" },
        bottomRight: { label: "View Detail" },
    },
];

const statusStyles = {
    "UNDER REVIEW": { bg: "#fff4e0", color: "#a05c00", border: "#f5d080" },
    "AWARDED":      { bg: "#e6f9f0", color: "#1a7a45", border: "#7dd4a8" },
    "NOT AWARDED":  { bg: "#fde8e8", color: "#7a1620", border: "#f0a0a0" },
    "CANCELLED":    { bg: "#f0f0f0", color: "#4b5563", border: "#d1d5db" },
};

const formatPeso = (n) =>
    "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const AvatarStack = ({ colors, extra }) => (
    <div style={{ display: "flex", alignItems: "center" }}>
        {colors.map((c, i) => (
            <div key={i} style={{
                width: "28px", height: "28px", borderRadius: "50%",
                backgroundColor: c, border: "2px solid #fff",
                marginLeft: i === 0 ? 0 : "-8px", zIndex: colors.length - i,
            }} />
        ))}
        {extra > 0 && (
            <div style={{
                width: "28px", height: "28px", borderRadius: "50%",
                backgroundColor: "#e8e6e1", border: "2px solid #fff",
                marginLeft: "-8px", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "10px", fontWeight: 700, color: MUTED,
            }}>
                +{extra}
            </div>
        )}
    </div>
);

/* Fixed grid template shared by every row: RFQ | Status | ABC | Submitted | Note | View */
const ROW_GRID = "minmax(200px, 1fr) 130px 140px 120px 190px 180px";

const QuotationCard = ({ q }) => {
    const st = statusStyles[q.status];
    return (
        <div style={{
            position: "relative",
            backgroundColor: "#fff", borderRadius: "16px",
            border: `1px solid ${BORDER}`, overflow: "hidden",
            boxShadow: "0 10px 24px rgba(122,22,32,0.06)",
            fontFamily,
        }}>
            {/* Card edge — always maroon */}
            <div style={{
                position: "absolute", left: 0, top: 0, bottom: 0,
                width: "5px", backgroundColor: CRIMSON,
            }} />

            <div style={{
                display: "grid",
                gridTemplateColumns: ROW_GRID,
                columnGap: "20px",
                alignItems: "center",
                padding: "18px 24px 18px 28px",
            }}>
                {/* RFQ: ID + title + agency */}
                <div style={{ minWidth: 0 }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", color: CRIMSON, display: "block", marginBottom: "8px" }}>
                        {q.id}
                    </span>
                    <p style={{ margin: "0 0 5px", fontSize: "16px", fontWeight: 700, color: INK, lineHeight: 1.3 }}>
                        {q.title}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Building2 size={13} color={MUTED} strokeWidth={1.8} />
                        <span style={{ fontSize: "12.5px", color: MUTED, fontWeight: 500 }}>{q.agency}</span>
                    </div>
                </div>

                {/* Status — its own column */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    <span style={{
                        display: "inline-block",
                        fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.04em",
                        backgroundColor: st.bg, color: st.color,
                        border: `1px solid ${st.border}`,
                        borderRadius: "6px", padding: "3px 9px",
                    }}>
                        {q.status}
                    </span>
                </div>

                {/* ABC */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    <p style={{ margin: "0 0 3px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", color: MUTED }}>
                        ABC (ESTIMATED)
                    </p>
                    <p style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: CRIMSON, whiteSpace: "nowrap" }}>
                        {formatPeso(q.abc)}
                    </p>
                </div>

                {/* Submitted date */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    <p style={{ margin: "0 0 3px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", color: MUTED }}>
                        SUBMITTED
                    </p>
                    <p style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: INK, whiteSpace: "nowrap" }}>
                        {q.submittedDate}
                    </p>
                </div>

                {/* Note: avatars / won / competition / terminated */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    {q.avatars.length > 0 && (
                        <AvatarStack colors={q.avatars} extra={q.extra} />
                    )}
                    {q.bottomLeft?.type === "won" && (
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <div style={{
                                width: "18px", height: "18px", borderRadius: "50%",
                                backgroundColor: "#2f9e44", display: "flex",
                                alignItems: "center", justifyContent: "center", flexShrink: 0,
                            }}>
                                <span style={{ color: "#fff", fontSize: "11px", lineHeight: 1 }}>✓</span>
                            </div>
                            <span style={{ fontSize: "13px", fontWeight: 600, color: "#2f9e44" }}>Project Won</span>
                        </div>
                    )}
                    {q.bottomLeft?.type === "info" && (
                        <span style={{ fontSize: "12.5px", color: MUTED, lineHeight: 1.4 }}>{q.bottomLeft.value}</span>
                    )}
                    {q.bottomLeft?.type === "competition" && (
                        <span style={{ fontSize: "12.5px", color: MUTED, lineHeight: 1.4 }}>{q.bottomLeft.value}</span>
                    )}
                    {q.bottomLeft?.type === "terminated" && (
                        <span style={{ fontSize: "12.5px", color: CRIMSON, fontWeight: 600, lineHeight: 1.4 }}>{q.bottomLeft.value}</span>
                    )}
                </div>

                {/* Action — boxed outline style */}
                <Link
                    to={`/supplier/quotations/${q.id}`}
                    style={{
                        textDecoration: "none", display: "inline-flex",
                        alignItems: "center", justifyContent: "center", gap: "6px",
                        fontSize: "12px", fontWeight: 700, color: "#fff",
                        fontFamily, padding: "8px 12px", borderRadius: "8px",
                        backgroundColor: CRIMSON, border: `1.5px solid ${CRIMSON}`,
                        whiteSpace: "nowrap", minHeight: "34px",
                    }}
                >
                    {q.bottomRight.label} <span style={{ fontSize: "16px" }}>&gt;</span>
                </Link>
            </div>
        </div>
    );
};

const MyQuotations = () => {
    const [activeTab, setActiveTab] = useState("All");

    const filtered = activeTab === "All"
        ? QUOTATIONS
        : QUOTATIONS.filter((q) => q.status === activeTab.toUpperCase());

    return (
        <SupplierLayout>
            <div style={{ fontFamily }}>
                <PageHeader
                    title="My Quotations"
                    subtitle="Track and manage all your submitted quotations"
                />

                {/* Filter tabs + sort */}
                <div style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px",
                }}>
                    {/* Tabs */}
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {TABS.map((tab) => {
                            const active = activeTab === tab;
                            return (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    style={{
                                        height: "36px", borderRadius: "20px",
                                        padding: "0 18px", fontSize: "13px", fontWeight: 600,
                                        border: `1px solid ${active ? "transparent" : BORDER}`,
                                        backgroundColor: active ? CRIMSON : "#fff",
                                        color: active ? "#fff" : INK,
                                        cursor: "pointer", fontFamily,
                                        transition: "all 0.15s",
                                    }}
                                >
                                    {tab}
                                </button>
                            );
                        })}
                    </div>

                    {/* Sort + view */}
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "13px", color: MUTED }}>Sort by:</span>
                        <button style={{
                            height: "36px", borderRadius: "8px", padding: "0 14px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            fontSize: "13px", fontWeight: 600, color: INK,
                            cursor: "pointer", fontFamily, display: "flex",
                            alignItems: "center", gap: "6px",
                        }}>
                            Latest Submission
                        </button>
                        <button style={{
                            width: "36px", height: "36px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: "pointer",
                        }}>
                            <ArrowUpDown size={15} color={MUTED} />
                        </button>
                        <button style={{
                            width: "36px", height: "36px", borderRadius: "8px",
                            border: `1px solid ${BORDER}`, backgroundColor: "#fff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: "pointer",
                        }}>
                            <LayoutGrid size={15} color={MUTED} />
                        </button>
                    </div>
                </div>

                {/* List: one card per row */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: "14px",
                }}>
                    {filtered.map((q) => (
                        <QuotationCard key={q.id} q={q} />
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div style={{
                        textAlign: "center", padding: "60px 20px",
                        color: MUTED, fontSize: "14px",
                    }}>
                        No quotations found for this status.
                    </div>
                )}
            </div>
        </SupplierLayout>
    );
};

export default MyQuotations;
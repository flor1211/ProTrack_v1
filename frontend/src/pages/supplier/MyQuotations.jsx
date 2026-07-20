import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ArrowUpDown, LayoutGrid } from "lucide-react";

import { getMyQuotations } from "../../services/supplierQuotationService";

const CRIMSON = "#7a1620";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const TABS = [
    {
        label: "All",
        value: "All",
        countKey: "all"
    },
    {
        label: "Submitted",
        value: "Submitted",
        countKey: "submitted"
    },
    {
        label: "Under Evaluation",
        value: "Under Evaluation",
        countKey: "underEvaluation"
    },
    {
        label: "Awarded",
        value: "Awarded",
        countKey: "awarded"
    },
    {
        label: "Not Awarded",
        value: "Not Awarded",
        countKey: "notAwarded"
    },
    {
        label: "Cancelled",
        value: "Cancelled",
        countKey: "cancelled"
    }
];

const statusStyles = {

    SUBMITTED: {
        bg: "#eef2ff",
        color: "#4338ca",
        border: "#c7d2fe",
    },

    UNDER_EVALUATION: {
        bg: "#fff4e0",
        color: "#a05c00",
        border: "#f5d080",
    },

    RECOMMENDED: {
        bg: "#e7f3ff",
        color: "#0b63b6",
        border: "#9cc7f5",
    },

    AWARDED: {
        bg: "#e6f9f0",
        color: "#1a7a45",
        border: "#7dd4a8",
    },

    NOT_RECOMMENDED: {
        bg: "#fde8e8",
        color: "#7a1620",
        border: "#f0a0a0",
    },

    CANCELLED: {
        bg: "#f0f0f0",
        color: "#4b5563",
        border: "#d1d5db",
    }

};

const STATUS_LABELS = {
    SUBMITTED: "Submitted",
    UNDER_EVALUATION: "Under Evaluation",
    RECOMMENDED: "Recommended",
    NOT_RECOMMENDED: "Not Awarded",
    AWARDED: "Awarded",
    CANCELLED: "Cancelled"
};


const formatPeso = (n) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* Fixed grid template shared by every row: RFQ | Status | ABC | Submitted | View */
const ROW_GRID = "minmax(200px, 1fr) 130px 140px 120px 180px";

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
                        {q.rfq_number}
                    </span>
                    <p style={{ margin: "0 0 5px", fontSize: "16px", fontWeight: 700, color: INK, lineHeight: 1.3 }}>
                        {q.title}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Building2 size={13} color={MUTED} strokeWidth={1.8} />
                        <span style={{ fontSize: "12.5px", color: MUTED, fontWeight: 500 }}>Supplier Quotation</span>
                    </div>
                </div>

                {/* Status — its own column */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    <span style={{
                        display: "inline-block",
                        fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.04em",
                        borderRadius: "6px", padding: "3px 9px",
                    }}>
                        {STATUS_LABELS[q.status] || q.status}
                    </span>
                </div>

                {/* Quotation Amount */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    <p style={{ margin: "0 0 3px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", color: MUTED }}>
                        QUOTATION AMOUNT
                    </p>
                    <p style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: CRIMSON, whiteSpace: "nowrap" }}>
                        {formatPeso(q.total_amount)}
                    </p>
                </div>

                {/* Submitted date */}
                <div style={{ paddingLeft: "20px", borderLeft: `1px solid ${BORDER}` }}>
                    <p style={{ margin: "0 0 3px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", color: MUTED }}>
                        SUBMITTED
                    </p>
                    <p style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: INK, whiteSpace: "nowrap" }}>
                        {new Date(q.submitted_at).toLocaleDateString()}
                    </p>
                </div>

                {/* Action */}
                <div
                    style={{
                        textDecoration: "none", display: "inline-flex",
                        alignItems: "center", justifyContent: "center", gap: "6px",
                        fontSize: "12px", fontWeight: 700, color: "#fff",
                        fontFamily, padding: "8px 12px", borderRadius: "8px",
                        backgroundColor: CRIMSON, border: `1.5px solid ${CRIMSON}`,
                        whiteSpace: "nowrap", minHeight: "34px",
                    }}
                >
                    <Link
                        to={`/supplier/quotations/${q.id}`}
                        style={{
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "6px",
                            fontSize: "14px",
                            fontWeight: 700,
                            color: CRIMSON,
                            padding: "10px 16px",
                            borderRadius: "8px",
                            backgroundColor: "#fff",
                            border: `1.5px solid ${CRIMSON}`
                        }}
                    >
                        View Details
                        <span style={{ fontSize: "16px" }}>

                            →

                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
};


const MyQuotations = () => {

    const [activeTab, setActiveTab] = useState("All");
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);

    const stats = {
        all: quotations.length,
        submitted: quotations.filter(q => q.status === "SUBMITTED").length,
        underEvaluation: quotations.filter(q => q.status === "UNDER_EVALUATION").length,
        awarded: quotations.filter(q => q.status === "AWARDED").length,
        notAwarded: quotations.filter(q => q.status === "NOT_RECOMMENDED").length,
        cancelled: quotations.filter(q => q.status === "CANCELLED").length,
    };

    const filtered = quotations.filter(q => {
        switch (activeTab) {
            case "Submitted":
                return q.status === "SUBMITTED";
            case "Under Evaluation":
                return q.status === "UNDER_EVALUATION";
            case "Awarded":
                return q.status === "AWARDED";
            case "Not Awarded":
                return q.status === "NOT_RECOMMENDED";
            case "Cancelled":
                return q.status === "CANCELLED";
            default:
                return true;
        }
    });

    useEffect(() => {

        fetchQuotations();

    }, []);

    const fetchQuotations = async () => {
        try {
            const response = await getMyQuotations();
            setQuotations(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <SupplierLayout>
            <div style={{ fontFamily }}>
                <PageHeader
                    title="My Quotations"
                    subtitle="Track and manage all your submitted quotations"
                />
                {loading ? (

                    <div className="text-center py-5">
                        <div className="spinner-border text-danger"></div>
                    </div>

                ) : (
                    <>
                        {/* Filter tabs + sort */}
                        < div style={{
                            display: "flex", justifyContent: "space-between",
                            alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px",
                        }}>
                            {/* Tabs */}
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                {TABS.map((tab) => {
                                    const active = activeTab === tab.value;
                                    return (
                                        <button
                                            key={tab.value}
                                            onClick={() => setActiveTab(tab.value)}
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
                                            {tab.value}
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

                        {filtered.length > 0 ? (

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr",
                                    gap: "14px"
                                }}
                            >

                                {filtered.map((q) => (

                                    <QuotationCard
                                        key={q.id}
                                        q={q}
                                    />

                                ))}

                            </div>

                        ) : (

                            <div
                                style={{
                                    textAlign: "center",
                                    padding: "70px",
                                    background: "#fff",
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: 16,
                                    color: MUTED
                                }}
                            >

                                <h4>No Quotations Found</h4>

                                <p>

                                    There are no quotations under

                                    <strong> {activeTab}</strong>.

                                </p>

                            </div>

                        )}
                    </>
                )}

            </div>
        </SupplierLayout >
    );
};

export default MyQuotations;
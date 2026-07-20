import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    FileText,
    Building2,
    MailCheck,
    FileCheck2,
    Eye,
    CheckCircle2,
    AlertTriangle,
} from "lucide-react";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";
import ApproveAwardModal from "../../../components/procurement/modals/ApproveAwardModal";

import {
    getRFQComparison,
    getQuotationDetails
} from "../../../services/quotationEvaluationService";

import {
    getAwardRecommendationDetails,
    approveRecommendation
} from '../../../services/procurementService';

const CRIMSON = "#7A1620";
const BORDER = "#F0F0F0";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* -------------------------------------------------- */
/* Shared style tokens (mirrors RFQDetails) */
/* -------------------------------------------------- */

const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    border: `1px solid ${BORDER}`,
    overflow: "hidden",
};

const cardHeaderStyle = {
    padding: "12px 18px",
    borderBottom: `1px solid ${BORDER}`,
};

const cardTitleStyle = {
    margin: 0,
    fontWeight: 700,
    color: CRIMSON,
    fontSize: "15px",
};

const labelStyle = {
    fontSize: "12px",
    color: "#7A7A7A",
    fontWeight: 500,
    display: "block",
    marginBottom: "4px",
};

const valueStyle = {
    fontSize: "14px",
    fontWeight: 600,
    color: "#2B2B2B",
};

/* KPI card styles - same visual language as RFQDetails */
const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "16px",
        marginTop: "16px",
        marginBottom: "16px",
        width: "100%",
        boxSizing: "border-box",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "14px 16px",
    },
    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },
    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
    },
    statValue: {
        fontSize: "24px",
        fontWeight: 800,
        color: "#1a1a1a",
        lineHeight: 1.2,
        margin: 0,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: "#6b7280",
        margin: 0,
    },
};

/* Variant -> color palette (mirrors PurchaseRequestList's badgeColors) */
const variantColors = {
    secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
    primary: { bg: "#E0F3F8", color: "#1E86A8" },
    warning: { bg: "#FFF4DA", color: "#B8860B" },
    info: { bg: "#FDE9D7", color: "#9A4B0E" },
    success: { bg: "#E3F6E8", color: "#1E8E4C" },
    danger: { bg: "#FCE6E6", color: "#C0392B" },
    dark: { bg: "#F1F1F1", color: "#555555" },
};

const renderPill = (label, variant, size = "md") => {
    const colors = variantColors[variant] || variantColors.dark;
    return (
        <span
            style={{
                display: "inline-block",
                padding: size === "lg" ? "7px 16px" : "5px 14px",
                borderRadius: "20px",
                fontSize: size === "lg" ? "13px" : "12px",
                fontWeight: 700,
                letterSpacing: "0.3px",
                textTransform: "uppercase",
                backgroundColor: colors.bg,
                color: colors.color,
                whiteSpace: "nowrap",
            }}
        >
            {label}
        </span>
    );
};

/* Tabs */
const tabBarStyle = {
    display: "flex",
    gap: "4px",
    borderBottom: `1px solid ${BORDER}`,
    marginBottom: "16px",
    flexWrap: "wrap",
};

const tabBtnStyle = (active) => ({
    background: "none",
    border: "none",
    borderBottom: active ? `2px solid ${CRIMSON}` : "2px solid transparent",
    padding: "10px 16px",
    fontSize: "13.5px",
    fontWeight: 700,
    color: active ? CRIMSON : "#6B6B6B",
    cursor: "pointer",
    fontFamily,
    marginBottom: "-1px",
});

const primaryBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "9px 16px",
    fontWeight: 700,
    fontSize: "12.5px",
    cursor: "pointer",
    fontFamily,
};

const outlineBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: "#FFFFFF",
    color: CRIMSON,
    border: `1px solid ${CRIMSON}`,
    borderRadius: "8px",
    padding: "6px 12px",
    fontWeight: 700,
    fontSize: "11.5px",
    cursor: "pointer",
    fontFamily,
};

const warningBoxStyle = {
    backgroundColor: "#FFF4DA",
    border: "1px solid #F5DD96",
    borderRadius: "12px",
    padding: "16px",
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
};

const AwardRecommendationDetails = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [comparison, setComparison] = useState(null);
    const [loadingComparison, setLoadingComparison] = useState(false);

    const [showApproveModal, setShowApproveModal] = useState(false);
    const [approving, setApproving] = useState(false);

    // Back button + title row, mirrors RFQDetails
    const PageTitleRow = ({ subtitle }) => (

        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
            }}
        >

            <button
                type="button"
                onClick={() => navigate(-1)}
                style={{
                    background: "none",
                    border: "1px solid #D1D5DB",
                    borderRadius: "6px",
                    width: "34px",
                    height: "34px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                }}
            >
                <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2L2 8L8 14" stroke="#7A1620" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div>

                <h4
                    style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1.4rem",
                        color: "#1F2329",
                    }}
                >

                    Award Recommendation

                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                    }}
                >

                    {subtitle}

                </p>

            </div>

        </div>

    );

    useEffect(() => {
        fetchRFQ();
    }, []);

    useEffect(() => {
        if (
            activeTab === "comparison" &&
            comparison === null
        ) {
            fetchComparison();
        }
    }, [activeTab]);

    const fetchRFQ = async () => {
        try {
            setLoading(true);
            const response = await getAwardRecommendationDetails(id);
            setRFQ(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchComparison = async () => {
        try {
            setLoadingComparison(true);
            const response = await getRFQComparison(id);
            setComparison(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingComparison(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
            }
        );
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount);
    };

    const grandTotal = rfq ? rfq.items.reduce(
        (total, item) =>
            total + Number(item.estimated_total),
        0
    )
        : 0;

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";
            case "PUBLISHED":
                return "primary";
            case "CLOSED":
                return "warning";
            case "UNDER_EVALUATION":
                return "info";
            case "AWARDED":
                return "success";
            case "CANCELLED":
                return "danger";
            default:
                return "dark";
        }
    };

    const recommendedQuotation =
        rfq?.quotations?.find(
            quotation => quotation.status === "RECOMMENDED"
        );

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div style={{ textAlign: "center", padding: "80px 0" }}>
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    const getQuotationBadge = (status) => {

        switch (status) {

            case "SUBMITTED":
                return "primary";

            case "UNDER_EVALUATION":
                return "warning";

            case "RECOMMENDED":
                return "info";

            case "AWARDED":
                return "success";

            case "NOT_RECOMMENDED":
                return "secondary";

            default:
                return "dark";
        }

    }

    const handleViewQuotation = async (quotationId) => {
        try {
            setLoadingQuotation(true);
            const response = await getQuotationDetails(
                quotationId
            );
            setSelectedQuotation(response.data.data);
            setShowQuotationModal(true);
        } catch (error) {
            console.error(error);
            alert(
                "Unable to load quotation details."
            );
        } finally {
            setLoadingQuotation(false);
        }

    };

    const handleApproveRecommendation = async (data) => {
        try {
            setApproving(true);
            const response = await approveRecommendation(id, data);
            alert(response.message);
            setShowApproveModal(false);
            navigate(`/head/awarded/${id}`);
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to approve recommendation."
            );
        } finally {
            setApproving(false);
        }
    };

    return (
        <ProcurementHeadLayout>

            <PageTitleRow subtitle="Review BAC recommendation and approve the award." />

            {/* ========================= */}
            {/* RFQ Number Header */}
            {/* ========================= */}

            <div style={{ ...cardStyle, marginTop: "16px" }}>

                <div style={{ padding: "18px 20px" }}>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "12px",
                        }}
                    >

                        <div>

                            <h3
                                style={{
                                    fontWeight: 700,
                                    margin: 0,
                                    marginBottom: "4px",
                                    color: "#2B2B2B",
                                    fontSize: "22px",
                                }}
                            >
                                {rfq.rfq_number}
                            </h3>

                            <div style={{ color: "#6B6B6B", fontSize: "14px" }}>
                                {rfq.title}
                            </div>

                        </div>

                        {renderPill(rfq.status.replaceAll("_", " "), getStatusBadge(rfq.status), "lg")}

                    </div>

                </div>

            </div>

            {/* ========================= */}
            {/* KPI cards */}
            {/* ========================= */}

            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <Building2 size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>INVITED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.supplier_count}</p>
                    </div>
                    <p style={styles.statSubtext}>Suppliers invited</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <MailCheck size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>QUOTATIONS RECEIVED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.quotation_count}</p>
                    </div>
                    <p style={styles.statSubtext}>Submitted so far</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <FileCheck2 size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>RECOMMENDATION STATUS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {rfq.status === "CLOSED"
                                ? "READY FOR EVALUATION"
                                : rfq.status.replaceAll("_", " ")}
                        </p>
                    </div>
                    <p style={styles.statSubtext}>Current stage</p>
                </div>

            </div>

            {/* ========================= */}
            {/* Tabs */}
            {/* ========================= */}

            <div style={tabBarStyle}>

                <button
                    style={tabBtnStyle(activeTab === "overview")}
                    onClick={() => setActiveTab("overview")}
                >
                    Overview
                </button>

                <button
                    style={tabBtnStyle(activeTab === "items")}
                    onClick={() => setActiveTab("items")}
                >
                    Procurement Items
                </button>

                <button
                    style={tabBtnStyle(activeTab === "quotations")}
                    onClick={() => setActiveTab("quotations")}
                >
                    Submitted Quotations
                </button>

                <button
                    style={tabBtnStyle(activeTab === "comparison")}
                    onClick={() => setActiveTab("comparison")}
                >
                    Comparison
                </button>

                <button
                    style={tabBtnStyle(activeTab === "recommendation")}
                    onClick={() => setActiveTab("recommendation")}
                >
                    BAC Recommendation
                </button>

            </div>

            {/* ========================= */}
            {/* Overview: RFQ Info + PR Info */}
            {/* ========================= */}

            {activeTab === "overview" && (

                <>

                    <div style={{ ...cardStyle, marginBottom: "16px" }}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>RFQ Information</h5>
                        </div>

                        <div style={{ padding: "16px 18px" }}>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >

                                <div>
                                    <span style={labelStyle}>RFQ Number</span>
                                    <div style={valueStyle}>{rfq.rfq_number}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Status</span>
                                    <div>{renderPill(rfq.status.replaceAll("_", " "), getStatusBadge(rfq.status))}</div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>Title</span>
                                    <div style={{ fontSize: "14px", color: "#3A3A3A" }}>
                                        {rfq.title}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Closing Date</span>
                                    <div style={valueStyle}>{formatDate(rfq.closing_date)}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Published Date</span>
                                    <div style={valueStyle}>{formatDate(rfq.published_at)}</div>
                                </div>

                            </div>

                        </div>

                    </div>

                    <div style={{ ...cardStyle, marginBottom: "16px" }}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>Purchase Request Information</h5>
                        </div>

                        <div style={{ padding: "16px 18px" }}>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >

                                <div>
                                    <span style={labelStyle}>PR Number</span>
                                    <div style={valueStyle}>{rfq.purchase_request.pr_number}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Department</span>
                                    <div style={valueStyle}>{rfq.purchase_request.department}</div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>Purpose</span>
                                    <div style={{ fontSize: "14px", color: "#3A3A3A" }}>
                                        {rfq.purchase_request.purpose}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Total Budget</span>
                                    <div style={{ ...valueStyle, color: CRIMSON }}>
                                        {formatCurrency(rfq.purchase_request.total_amount)}
                                    </div>
                                </div>

                            </div>

                        </div>

                    </div>

                </>

            )}

            {/* ========================= */}
            {/* Procurement Items */}
            {/* ========================= */}

            {activeTab === "items" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div
                        style={{
                            ...cardHeaderStyle,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <h5 style={cardTitleStyle}>Procurement Items</h5>
                        <span style={{ color: "#9A9A9A", fontSize: "12.5px", fontWeight: 600 }}>
                            {rfq.items.length} Items
                        </span>
                    </div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>#</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Item Name</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Specifications</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Unit</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Quantity</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Estimated Unit Cost</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Estimated Total</th>
                                </tr>
                            </thead>

                            <tbody>

                                {rfq.items.map((item, index) => (

                                    <tr key={item.id}>

                                        <td className="ps-3">{index + 1}</td>

                                        <td className="fw-semibold" style={{ color: "#2B2B2B" }}>
                                            {item.item_name}
                                        </td>

                                        <td>{item.specification}</td>

                                        <td>{item.unit}</td>

                                        <td className="text-center">{item.quantity}</td>

                                        <td className="text-end">
                                            {formatCurrency(item.unit_cost)}
                                        </td>

                                        <td className="text-end fw-bold" style={{ color: "#2B2B2B", paddingRight: "18px" }}>
                                            {formatCurrency(item.estimated_total)}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                            <tfoot>

                                <tr style={{ borderTop: "2px solid #F0F0F0" }}>

                                    <td
                                        colSpan="6"
                                        style={{
                                            padding: "16px 18px",
                                            textAlign: "right",
                                            fontWeight: 700,
                                            fontSize: "14px",
                                            color: "#8B0000",
                                        }}
                                    >
                                        Grand Total
                                    </td>

                                    <td
                                        className="text-end"
                                        style={{
                                            padding: "16px 18px",
                                            fontWeight: 700,
                                            fontSize: "15px",
                                            color: "#8B0000",
                                        }}
                                    >
                                        {formatCurrency(grandTotal)}
                                    </td>

                                </tr>

                            </tfoot>

                        </table>

                    </div>

                </div>

            )}

            {/* ========================= */}
            {/* Quotations */}
            {/* ========================= */}

            {activeTab === "quotations" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>Submitted Quotations</h5>
                    </div>

                    {rfq.quotations.length === 0 ? (

                        <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                            <FileCheck2 size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                            <h6 style={{ fontWeight: 700, color: "#3A3A3A", marginBottom: "4px" }}>
                                No quotations submitted yet.
                            </h6>
                            <p style={{ margin: 0, fontSize: "13px" }}>
                                Invited suppliers will appear here once they submit their quotations.
                            </p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle mb-0">

                                <thead>
                                    <tr style={{ backgroundColor: "#8B0000" }}>
                                        <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Supplier</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Email</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Total Amount</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Submitted</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Status</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {rfq.quotations.map((quotation) => (

                                        <tr key={quotation.quotation_id}>

                                            <td className="ps-3 fw-semibold" style={{ color: "#2B2B2B" }}>
                                                {quotation.company_name}
                                            </td>

                                            <td>
                                                {quotation.email}
                                            </td>

                                            <td className="text-end fw-semibold">
                                                {formatCurrency(quotation.total_amount)}
                                            </td>

                                            <td>{formatDate(quotation.submitted_at)}</td>

                                            <td>
                                                {renderPill(quotation.status.replaceAll("_", " "), getQuotationBadge(quotation.status))}
                                            </td>

                                            <td className="text-center" style={{ paddingRight: "18px" }}>
                                                <button
                                                    style={{
                                                        ...primaryBtnStyle,
                                                        padding: "6px 12px",
                                                        fontSize: "11.5px",
                                                        gap: "6px",
                                                    }}
                                                    onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                    disabled={loadingQuotation}
                                                >
                                                    View
                                                </button>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            )}

            {/* ========================= */}
            {/* Comparison */}
            {/* ========================= */}

            {activeTab === "comparison" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>Quotation Comparison</h5>
                    </div>

                    <div style={{ padding: loadingComparison ? "48px 0" : 0 }}>

                        {loadingComparison ? (

                            <div style={{ textAlign: "center" }}>
                                <div className="spinner-border" style={{ color: CRIMSON }} />
                            </div>

                        ) : comparison && (

                            <div className="table-responsive">

                                <table className="table align-middle mb-0">

                                    <thead>
                                        <tr style={{ backgroundColor: "#8B0000" }}>

                                            <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", minWidth: "200px" }}>
                                                Procurement Item
                                            </th>

                                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", minWidth: "200px" }}>
                                                Description
                                            </th>

                                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", minWidth: "100px" }}>
                                                Quantity
                                            </th>

                                            {comparison.quotations.map((quotation) => (
                                                <th
                                                    key={quotation.id}
                                                    className="text-uppercase small fw-semibold py-3 text-white text-center"
                                                    style={{ backgroundColor: "#8B0000", minWidth: "180px" }}
                                                >
                                                    {quotation.company_name}
                                                </th>
                                            ))}

                                        </tr>
                                    </thead>

                                    <tbody>

                                        {(comparison.quotations[0]?.items || []).map(
                                            (item, index) => (

                                                <tr key={item.id}>

                                                    <td className="ps-3 fw-semibold" style={{ color: "#2B2B2B" }}>
                                                        {item.item_name}
                                                    </td>

                                                    <td>
                                                        {item.specifications}
                                                    </td>

                                                    <td className="text-center">
                                                        {item.quantity} {item.unit}
                                                    </td>

                                                    {comparison.quotations.map(
                                                        (quotation) => {

                                                            const supplierItem =
                                                                quotation.items[index];

                                                            return (

                                                                <td
                                                                    key={quotation.id}
                                                                    className="text-center"
                                                                >

                                                                    <div className="fw-bold" style={{ color: "#2B2B2B" }}>
                                                                        {formatCurrency(
                                                                            supplierItem.unit_price
                                                                        )}
                                                                    </div>

                                                                    <div style={{ fontSize: "11px", color: "#9A9A9A" }}>
                                                                        Line Total
                                                                    </div>

                                                                    <div style={{ fontSize: "13px", color: "#3A3A3A" }}>
                                                                        {formatCurrency(
                                                                            supplierItem.line_total
                                                                        )}
                                                                    </div>

                                                                </td>

                                                            );

                                                        }
                                                    )}

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                    <tfoot>

                                        <tr style={{ backgroundColor: "#FFFFFF", borderTop: "2px solid #F0F0F0" }}>

                                            <td
                                                colSpan="3"
                                                className="ps-3"
                                                style={{
                                                    padding: "14px 18px",
                                                    fontWeight: 700,
                                                    fontSize: "14px",
                                                    color: "#8B0000",
                                                }}
                                            >
                                                Grand Total
                                            </td>

                                            {comparison.quotations.map((quotation) => (
                                                <td
                                                    key={quotation.id}
                                                    className="text-center"
                                                    style={{
                                                        padding: "14px 18px",
                                                        fontWeight: 700,
                                                        fontSize: "14px",
                                                        color: "#8B0000",
                                                    }}
                                                >
                                                    {formatCurrency(quotation.total_amount)}
                                                </td>
                                            ))}

                                        </tr>

                                    </tfoot>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

            )}

            {/* ========================= */}
            {/* BAC Recommendation */}
            {/* ========================= */}

            {activeTab === "recommendation" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>BAC Recommendation</h5>
                        <p style={{ margin: "4px 0 0", fontSize: "12.5px", color: "#6B6B6B" }}>
                            Review the supplier recommended by the BAC before awarding.
                        </p>
                    </div>

                    <div style={{ padding: "20px" }}>

                        {!recommendedQuotation ? (

                            <div style={warningBoxStyle}>
                                <AlertTriangle size={17} color="#8A6D00" style={{ marginTop: "2px", flexShrink: 0 }} />
                                <p style={{ margin: 0, fontSize: "13.5px", color: "#8A6D00" }}>
                                    No supplier has been recommended by the BAC.
                                </p>
                            </div>

                        ) : (

                            <>

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "1fr 1fr",
                                        gap: "20px",
                                        marginBottom: "20px",
                                    }}
                                >

                                    <div>
                                        <span style={labelStyle}>Recommended Supplier</span>
                                        <div style={{ fontSize: "17px", fontWeight: 700, color: "#2B2B2B" }}>
                                            {recommendedQuotation.company_name}
                                        </div>
                                    </div>

                                    <div>
                                        <span style={labelStyle}>Recommended Amount</span>
                                        <div style={{ fontSize: "17px", fontWeight: 700, color: "#C0392B" }}>
                                            {formatCurrency(recommendedQuotation.total_amount)}
                                        </div>
                                    </div>

                                    <div>
                                        <span style={labelStyle}>Contact Person</span>
                                        <div style={valueStyle}>
                                            {recommendedQuotation.contact_person}
                                        </div>
                                    </div>

                                    <div>
                                        <span style={labelStyle}>Email</span>
                                        <div style={valueStyle}>
                                            {recommendedQuotation.email}
                                        </div>
                                    </div>

                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        paddingTop: "16px",
                                        borderTop: `1px solid ${BORDER}`,
                                    }}
                                >

                                    <button
                                        style={primaryBtnStyle}
                                        onClick={() => setShowApproveModal(true)}
                                    >
                                        <CheckCircle2 size={14} strokeWidth={2.5} />
                                        Approve &amp; Award
                                    </button>

                                </div>

                            </>

                        )}

                    </div>

                </div>

            )}

            <ViewQuotationModal
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {

                    setShowQuotationModal(false);

                    setSelectedQuotation(null);

                }}
            />

            <ApproveAwardModal
                show={showApproveModal}
                quotation={recommendedQuotation}
                loading={approving}
                onClose={() => setShowApproveModal(false)}
                onSubmit={handleApproveRecommendation}
            />

        </ProcurementHeadLayout>
    )

}

export default AwardRecommendationDetails;
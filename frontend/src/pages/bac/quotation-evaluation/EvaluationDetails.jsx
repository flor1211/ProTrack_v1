import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import BACLayout from "../../../layouts/BACLayout";

import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";
import RecommendSupplierModal from "../../../components/bac/modals/RecommendSupplierModal";

import {
    getEvaluationRFQDetails,
    getQuotationDetails,
    getRFQComparison,
    recommendSupplier,
} from "../../../services/quotationEvaluationService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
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
        fontFamily,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
    },
    statValue: {
        fontSize: "28px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "6px 0 0 0",
        fontFamily,
    },

    /* ---------- Header info card ---------- */
    headerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        padding: "20px 22px",
        marginBottom: "16px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        textTransform: "uppercase",
        margin: "0 0 4px 0",
        fontFamily,
    },
    infoValue: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: INK,
        margin: 0,
        fontFamily,
    },

    /* ---------- Tabs ---------- */
    tabBar: {
        display: "flex",
        gap: "4px",
        borderBottom: `2px solid ${BORDER}`,
        marginBottom: "16px",
        flexWrap: "wrap",
    },
    tabBtn: (active) => ({
        border: "none",
        background: "none",
        padding: "10px 16px",
        fontSize: "14px",
        fontWeight: 600,
        fontFamily,
        color: active ? CRIMSON : MUTED,
        borderBottom: active ? `2px solid ${CRIMSON}` : "2px solid transparent",
        marginBottom: "-2px",
        cursor: "pointer",
    }),

    /* ---------- Section card (Overview info blocks) ---------- */
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        marginBottom: "16px",
        overflow: "hidden",
    },
    sectionHeader: {
        padding: "14px 20px",
        borderBottom: `1px solid ${BORDER}`,
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
        fontSize: "15px",
    },
    sectionBody: {
        padding: "20px",
    },

    actionBtn: {
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
    },
    actionBtnDisabled: {
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#8A8A8A",
        backgroundColor: "#EAEAEA",
        whiteSpace: "nowrap",
        cursor: "not-allowed",
        fontFamily,
    },
};

/* ---------- Icons ---------- */
const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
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
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </button>
);

const IconBuildings = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="#8B0000" strokeWidth="1.7"/>
    </svg>
);

const IconEnvelope = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M4 6.5l8 6 8-6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconFileText = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 9h8M8 13h8M8 17h5" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconEye = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round"/>
        <circle cx="12" cy="12" r="3" stroke="#FFFFFF" strokeWidth="1.8"/>
    </svg>
);

const IconSearch = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="7" stroke="#FFFFFF" strokeWidth="2"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

/* ---------- Badge helpers (pastel pills, same pattern as FiscalYear pages) ---------- */
const rfqStatusBadge = (status) => {
    switch (status) {
        case "DRAFT":
            return { label: "Draft", bg: "#EAEAEA", color: "#555555" };
        case "PUBLISHED":
            return { label: "Published", bg: "#E3F0FF", color: "#1560BD" };
        case "CLOSED":
            return { label: "Closed", bg: "#FFF3CD", color: "#8A6D00" };
        case "UNDER_EVALUATION":
            return { label: "Under Evaluation", bg: "#FDE9D9", color: "#B15C00" };
        case "RECOMMENDED":
            return { label: "Recommended", bg: "#E6F4EA", color: "#1E7E34" };
        case "AWARDED":
            return { label: "Awarded", bg: "#E6F4EA", color: "#1E7E34" };
        case "CANCELLED":
            return { label: "Cancelled", bg: "#FDEAEA", color: "#B00020" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
};

const quotationStatusBadge = (status) => {
    switch (status) {
        case "SUBMITTED":
            return { label: "Submitted", bg: "#E3F0FF", color: "#1560BD" };
        case "UNDER_EVALUATION":
            return { label: "Under Evaluation", bg: "#FFF3CD", color: "#8A6D00" };
        case "RECOMMENDED":
            return { label: "Recommended", bg: "#E6F4EA", color: "#1E7E34" };
        case "AWARDED":
            return { label: "Awarded", bg: "#E6F4EA", color: "#1E7E34" };
        case "NOT_RECOMMENDED":
            return { label: "Not Recommended", bg: "#EAEAEA", color: "#555555" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
};

const EvaluationDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [comparison, setComparison] = useState(null);
    const [loadingComparison, setLoadingComparison] = useState(false);

    const [showRecommendModal, setShowRecommendModal] = useState(false);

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
            const response = await getEvaluationRFQDetails(id);
            setRFQ(response.data.data);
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

    const handleRecommendSupplier =
        async (data) => {
            try {
                await recommendSupplier(id, data);
                alert("Supplier successfully recommended.");
                setShowRecommendModal(false);
                fetchRFQ();
            }
            catch (error) {
                console.error(error);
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

    const grandTotal = rfq
        ? rfq.items.reduce(
            (total, item) =>
                total + Number(item.estimated_total),
            0
        )
        : 0;

    const getStatusBadge = (status) => rfqStatusBadge(status);

    if (loading) {
        return (
            <BACLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/bac/evaluation")} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Quotation Evaluation Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Review submitted quotations and evaluate supplier offers.
                        </p>
                    </div>
                </div>

                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: "#8B0000" }} />
                </div>
            </BACLayout>
        );
    }

    const getQuotationBadge = (status) => quotationStatusBadge(status);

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

    const alreadyRecommended = rfq.status === "RECOMMENDED";

    const headerBadge = getStatusBadge(rfq.status);
    const evalStatusLabel = rfq.status === "CLOSED"
        ? "READY FOR EVALUATION"
        : rfq.status.replaceAll("_", " ");
    const evalStatusBadge = getStatusBadge(rfq.status);

    return (
        <BACLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <BackButton onClick={() => navigate("/bac/evaluation")} />
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                        Quotation Evaluation Details
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        Review submitted quotations and evaluate supplier offers.
                    </p>
                </div>
            </div>

            {/* RFQ header card */}
            <div style={styles.headerCard}>

                <div className="d-flex justify-content-between align-items-start flex-wrap" style={{ gap: "10px" }}>
                    <div>
                        <div className="d-flex align-items-center mb-2" style={{ gap: "10px" }}>
                            <h4 style={{ fontWeight: 800, color: INK, margin: 0, fontFamily }}>
                                {rfq.rfq_number}
                            </h4>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: headerBadge.bg,
                                    color: headerBadge.color,
                                    fontWeight: 600,
                                    fontSize: "0.75rem",
                                }}
                            >
                                {headerBadge.label}
                            </span>
                        </div>

                        <p style={{ color: MUTED, margin: 0, fontFamily, fontSize: "14px" }}>
                            {rfq.title}
                        </p>
                    </div>
                </div>

            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconBuildings />
                        <p style={styles.statLabel}>INVITED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.supplier_count}</p>
                    </div>
                    <p style={styles.statSubtext}>Suppliers invited</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconEnvelope />
                        <p style={styles.statLabel}>QUOTATION RECEIVED</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.quotation_count}</p>
                    </div>
                    <p style={styles.statSubtext}>Submitted so far</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFileText />
                        <p style={styles.statLabel}>EVALUATION STATUS</p>
                    </div>
                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{
                            backgroundColor: evalStatusBadge.bg,
                            color: evalStatusBadge.color,
                            fontWeight: 700,
                            fontSize: "0.8rem",
                        }}
                    >
                        {evalStatusLabel}
                    </span>
                    <p style={styles.statSubtext}>Current stage</p>
                </div>

            </div>

            {/* Tabs */}
            <div style={styles.tabBar}>

                <button
                    style={styles.tabBtn(activeTab === "overview")}
                    onClick={() => setActiveTab("overview")}
                >
                    Overview
                </button>

                <button
                    style={styles.tabBtn(activeTab === "items")}
                    onClick={() => setActiveTab("items")}
                >
                    Procurement Items
                </button>

                <button
                    style={styles.tabBtn(activeTab === "quotations")}
                    onClick={() => setActiveTab("quotations")}
                >
                    Submitted Quotations
                </button>

                <button
                    style={styles.tabBtn(activeTab === "comparison")}
                    onClick={() => setActiveTab("comparison")}
                >
                    Comparison
                </button>

                <button
                    style={styles.tabBtn(activeTab === "recommendation")}
                    onClick={() => setActiveTab("recommendation")}
                >
                    Recommendation
                </button>

            </div>

            {activeTab === "overview" && (

                <>
                    {/* RFQ Information */}
                    <div style={styles.sectionCard}>

                        <div style={styles.sectionHeader}>RFQ Information</div>

                        <div style={styles.sectionBody}>

                            <div className="row g-4">

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>RFQ Number</p>
                                    <p style={styles.infoValue}>{rfq.rfq_number}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Status</p>
                                    <span
                                        className="badge rounded-pill px-3 py-2"
                                        style={{
                                            backgroundColor: headerBadge.bg,
                                            color: headerBadge.color,
                                            fontWeight: 600,
                                            fontSize: "0.75rem",
                                        }}
                                    >
                                        {headerBadge.label}
                                    </span>
                                </div>

                                <div className="col-md-12">
                                    <p style={styles.infoLabel}>Title</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{rfq.title}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Closing Date</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{formatDate(rfq.closing_date)}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Published Date</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{formatDate(rfq.published_at)}</p>
                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Purchase Request Information */}

                    <div style={styles.sectionCard}>

                        <div style={styles.sectionHeader}>Purchase Request Information</div>

                        <div style={styles.sectionBody}>

                            <div className="row g-4">

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>PR Number</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{rfq.purchase_request.pr_number}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Department</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{rfq.purchase_request.department_name}</p>
                                </div>

                                <div className="col-md-12">
                                    <p style={styles.infoLabel}>Purpose</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{rfq.purchase_request.purpose}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Total Budget</p>
                                    <p style={styles.infoValue}>{formatCurrency(rfq.purchase_request.total_amount)}</p>
                                </div>

                            </div>

                        </div>

                    </div>

                </>

            )}

            {activeTab === "items" && (

                <div className="border rounded">

                    <div
                        className="d-flex justify-content-between align-items-center px-3 py-3"
                        style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ color: "#8B0000" }}>Procurement Items</span>

                        <span className="text-muted small">
                            {rfq.items.length} Items
                        </span>
                    </div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: "#8B0000" }}>

                                    <th width="60" className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>#</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Item Name</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Specifications</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Unit</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Quantity</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Est. Unit Cost</th>

                                    <th className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Est. Total</th>

                                </tr>

                            </thead>

                            <tbody>

                                {rfq.items.map((item, index) => (

                                    <tr key={item.id}>

                                        <td className="ps-3">{index + 1}</td>

                                        <td className="fw-semibold">
                                            {item.item_name}
                                        </td>

                                        <td>
                                            {item.specification}
                                        </td>

                                        <td className="text-center">
                                            {item.unit}
                                        </td>

                                        <td className="text-center">
                                            {item.quantity}
                                        </td>

                                        <td className="text-center">
                                            {formatCurrency(item.unit_cost)}
                                        </td>

                                        <td className="text-center fw-semibold pe-3">
                                            {formatCurrency(item.estimated_total)}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                            <tfoot>

                                <tr>

                                    <th
                                        colSpan="6"
                                        className="text-end"
                                        style={{ color: "#8B0000" }}
                                    >
                                        Grand Total
                                    </th>

                                    <th className="text-end pe-3" style={{ color: "#8B0000" }}>
                                        {formatCurrency(grandTotal)}
                                    </th>

                                </tr>

                            </tfoot>

                        </table>

                    </div>

                </div>

            )}

            {/* ========================= */}
            {/* Submitted Quotations (matches AwardRecommendationDetails) */}
            {/* ========================= */}

            {activeTab === "quotations" && (

                <div className="border rounded">

                    <div
                        className="d-flex align-items-center px-3 py-3"
                        style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ color: "#8B0000" }}>Submitted Quotations</span>
                    </div>

                    {rfq.quotations.length === 0 ? (

                        <div className="text-center py-5">
                            <h6 className="fw-bold mb-1" style={{ color: "#3A3A3A" }}>
                                No quotations submitted yet.
                            </h6>
                            <p className="text-muted small mb-0">
                                Invited suppliers will appear here once they submit their quotations.
                            </p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle mb-0">

                                <thead>

                                    <tr style={{ backgroundColor: "#8B0000" }}>

                                        <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Supplier</th>

                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Email</th>

                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Total Amount</th>

                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Submitted</th>

                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Status</th>

                                        <th className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Action</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {rfq.quotations.map((quotation) => {

                                        const qBadge = getQuotationBadge(quotation.status);

                                        return (

                                        <tr key={quotation.quotation_id}>

                                            <td className="ps-3 fw-semibold">
                                                {quotation.company_name}
                                            </td>

                                            <td>
                                                {quotation.email}
                                            </td>

                                            <td className="text-center">
                                                {formatCurrency(quotation.total_amount)}
                                            </td>

                                            <td className="text-center">
                                                {formatDate(quotation.submitted_at)}
                                            </td>

                                            <td className="text-center">
                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={{
                                                        backgroundColor: qBadge.bg,
                                                        color: qBadge.color,
                                                        fontWeight: 600,
                                                        fontSize: "0.75rem",
                                                    }}
                                                >
                                                    {qBadge.label}
                                                </span>
                                            </td>

                                            <td className="text-center pe-3">
                                                <button
                                                    className="btn btn-sm"
                                                    onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                    disabled={loadingQuotation}
                                                    style={{
                                                        backgroundColor: "#8B0000",
                                                        color: "#fff",
                                                        borderRadius: "6px",
                                                        padding: "0.35rem 1.0rem",
                                                        fontSize: "0.8rem",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    View
                                                </button>
                                            </td>

                                        </tr>

                                    );})}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            )}

            {/* ========================= */}
            {/* Comparison (matches AwardRecommendationDetails) */}
            {/* ========================= */}

            {activeTab === "comparison" && (

                <div className="border rounded">

                    <div
                        className="d-flex align-items-center px-3 py-3"
                        style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ color: "#8B0000" }}>Quotation Comparison</span>
                    </div>

                    {loadingComparison ? (

                        <div className="text-center py-5">
                            <div className="spinner-border" style={{ color: "#8B0000" }} />
                        </div>

                    ) : comparison && (

                        <div className="table-responsive">

                            <table className="table align-middle mb-0">

                                <thead>

                                    <tr style={{ backgroundColor: "#8B0000" }}>

                                        <th
                                            className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                            style={{ backgroundColor: "#8B0000", minWidth: "200px" }}
                                        >
                                            Procurement Item
                                        </th>

                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white"
                                            style={{ backgroundColor: "#8B0000", minWidth: "200px" }}
                                        >
                                            Description
                                        </th>

                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-center"
                                            style={{ backgroundColor: "#8B0000", minWidth: "100px" }}
                                        >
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

                                                <td className="ps-3 fw-semibold">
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

                                                                <div className="fw-bold">
                                                                    {formatCurrency(
                                                                        supplierItem.unit_price
                                                                    )}
                                                                </div>

                                                                <small className="text-muted">
                                                                    Line Total
                                                                </small>

                                                                <div>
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

                                    <tr>

                                        <th
                                            colSpan="3"
                                            className="text-end"
                                            style={{ color: "#8B0000" }}
                                        >
                                            Grand Total
                                        </th>

                                        {comparison.quotations.map((quotation) => (
                                            <th
                                                key={quotation.id}
                                                className="text-center"
                                                style={{ color: "#8B0000" }}
                                            >
                                                {formatCurrency(quotation.total_amount)}
                                            </th>
                                        ))}

                                    </tr>

                                </tfoot>

                            </table>

                        </div>

                    )}

                </div>

            )}

            {activeTab === "recommendation" && (

                <div className="border rounded">

                    <div
                        className="d-flex align-items-center px-3 py-3"
                        style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                    >
                        <span className="fw-bold" style={{ color: "#8B0000" }}>Select Recommended Supplier</span>
                    </div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <colgroup>
                                <col style={{ width: "40%" }} />
                                <col style={{ width: "20%" }} />
                                <col style={{ width: "20%" }} />
                                <col style={{ width: "20%" }} />
                            </colgroup>

                            <thead>

                                <tr style={{ backgroundColor: "#8B0000" }}>

                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Supplier</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Total Amount</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Status</th>

                                    <th className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Action</th>

                                </tr>

                            </thead>

                            <tbody>

                                {rfq.quotations.map((quotation) => {

                                    const qBadge = getQuotationBadge(quotation.status);

                                    return (

                                    <tr key={quotation.quotation_id}>

                                        <td className="ps-3 fw-semibold">

                                            {quotation.company_name}

                                        </td>

                                        <td className="text-center">

                                            {formatCurrency(
                                                quotation.total_amount
                                            )}

                                        </td>

                                        <td className="text-center">

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    backgroundColor: qBadge.bg,
                                                    color: qBadge.color,
                                                    fontWeight: 600,
                                                    fontSize: "0.75rem",
                                                }}
                                            >
                                                {qBadge.label}
                                            </span>

                                        </td>

                                        <td className="text-center pe-3">
                                            <button
                                                style={alreadyRecommended ? styles.actionBtnDisabled : styles.actionBtn}
                                                disabled={alreadyRecommended}
                                                onClick={() => {

                                                    setSelectedQuotation(quotation);

                                                    setShowRecommendModal(true);

                                                }}
                                            >

                                                {alreadyRecommended
                                                    ? "Already Recommended"
                                                    : "Recommend"}

                                            </button>

                                        </td>

                                    </tr>

                                );})}

                            </tbody>

                        </table>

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

            <RecommendSupplierModal
                show={showRecommendModal}
                quotation={selectedQuotation}
                onClose={() => setShowRecommendModal(false)}
                onSubmit={handleRecommendSupplier}
            />

        </BACLayout>
    )

}

export default EvaluationDetails;
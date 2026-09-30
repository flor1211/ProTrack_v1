import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    FaArrowLeft,
    FaAward,
    FaCheckCircle,
    FaChevronDown,
    FaChevronUp,
    FaClipboardCheck,
    FaExternalLinkAlt,
    FaFileAlt,
    FaInfoCircle,
} from "react-icons/fa";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import {
    approveRecommendation,
    getAwardRecommendationDetails,
} from "../../../services/procurementService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E7E2DD";
const SOFT = "#F8F6F3";
const SUCCESS = "#1E7E34";
const SUCCESS_BG = "#EAF7EE";
const WARNING = "#8A6D00";
const WARNING_BG = "#FFF8DE";
const INFO = "#1560BD";
const INFO_BG = "#EDF5FF";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
    }).format(Number(amount || 0));

const formatDateTime = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const formatStatus = (status) => {
    if (!status) return "-";

    return status
        .toString()
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

const rfqStatusBadge = (status) => {
    switch (status) {
        case "RECOMMENDED":
            return {
                label: "Awaiting Approval",
                bg: SUCCESS_BG,
                color: SUCCESS,
            };
        case "AWARDED":
            return {
                label: "Awarded",
                bg: INFO_BG,
                color: INFO,
            };
        case "CLOSED":
            return {
                label: "Closed",
                bg: WARNING_BG,
                color: WARNING,
            };
        default:
            return {
                label: formatStatus(status),
                bg: "#EAEAEA",
                color: "#555555",
            };
    }
};

const quotationStatusBadge = (status) => {
    switch (status) {
        case "RECOMMENDED":
            return { bg: SUCCESS_BG, color: SUCCESS, label: "Recommended" };
        case "AWARDED":
            return { bg: INFO_BG, color: INFO, label: "Awarded" };
        case "NOT_RECOMMENDED":
            return { bg: "#F4F4F4", color: "#666", label: "Not Recommended" };
        case "UNDER_EVALUATION":
            return { bg: "#F2ECFF", color: "#6741A5", label: "Under Evaluation" };
        case "SUBMITTED":
            return { bg: "#EEF4F8", color: "#38657A", label: "Submitted" };
        default:
            return { bg: "#EAEAEA", color: "#555", label: formatStatus(status) };
    }
};

const getQuotationItemForPRItem = (quotation, prItemId) => {
    return (
        quotation?.items?.find(
            (item) => String(item.pr_item_id) === String(prItemId)
        ) || null
    );
};

const InfoField = ({ label, value, className = "" }) => (
    <div className={className}>
        <div
            className="small text-muted mb-1"
            style={{ fontWeight: 500 }}
        >
            {label}
        </div>
        <div style={{ color: INK, fontWeight: 600 }}>{value || "-"}</div>
    </div>
);

const SectionHeader = ({ icon, title, subtitle }) => (
    <div
        className="px-4 py-3"
        style={{
            borderBottom: `1px solid ${BORDER}`,
            background: "#fff",
        }}
    >
        <div className="d-flex align-items-center gap-2">
            {icon}
            <div>
                <h5
                    className="mb-0"
                    style={{ color: CRIMSON, fontWeight: 700 }}
                >
                    {title}
                </h5>
                {subtitle && (
                    <div className="small text-muted mt-1">{subtitle}</div>
                )}
            </div>
        </div>
    </div>
);

const AwardRecommendationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [approvalRemarks, setApprovalRemarks] = useState("");
    const [approving, setApproving] = useState(false);
    const [expandedQuotationId, setExpandedQuotationId] = useState("AUTO");

    useEffect(() => {
        loadRecommendation();
    }, [id]);

    const loadRecommendation = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAwardRecommendationDetails(id);
            setRFQ(response?.data || null);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load the award recommendation."
            );
        } finally {
            setLoading(false);
        }
    };

    const recommendedQuotation = useMemo(() => {
        return (
            rfq?.quotations?.find(
                (quotation) => quotation.status === "RECOMMENDED"
            ) || null
        );
    }, [rfq]);

    const items = Array.isArray(rfq?.items) ? rfq.items : [];
    const quotations = Array.isArray(rfq?.quotations) ? rfq.quotations : [];
    const summary = rfq?.summary || {};
    const recommendation = rfq?.recommendation || null;
    const award = rfq?.award || null;
    const purchaseOrder = rfq?.purchase_order || null;
    const badge = rfqStatusBadge(rfq?.status);

    const canApprove =
        rfq?.status === "RECOMMENDED" && Boolean(recommendedQuotation);

    const toggleQuotation = (quotationId) => {
        setExpandedQuotationId((current) =>
            current === quotationId ? null : quotationId
        );
    };

    const handleApprove = async () => {
        if (!recommendedQuotation) {
            alert("No recommended quotation was found for this RFQ.");
            return;
        }

        const confirmed = window.confirm(
            `Approve the supplier recommendation for ${rfq.rfq_number}?\n\nSupplier: ${recommendedQuotation.company_name}\nAmount: ${formatCurrency(recommendedQuotation.total_amount)}\n\nThis action will award the RFQ to the recommended supplier.`
        );

        if (!confirmed) return;

        try {
            setApproving(true);

            await approveRecommendation(id, {
                approval_remarks: approvalRemarks.trim(),
            });

            alert("Award recommendation approved successfully.");
            navigate("/head/awarded", { replace: true });
        } catch (err) {
            console.error(err);
            alert(
                err?.response?.data?.message ||
                "Unable to approve the award recommendation."
            );
        } finally {
            setApproving(false);
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div
                    className="d-flex justify-content-center align-items-center"
                    style={{ minHeight: "420px" }}
                >
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error || !rfq) {
        return (
            <ProcurementHeadLayout>
                <div style={{ fontFamily }}>
                    <button
                        type="button"
                        className="btn btn-sm mb-4"
                        onClick={() => navigate("/head/recommendations")}
                        style={{
                            border: `1px solid ${BORDER}`,
                            background: "#fff",
                            color: CRIMSON,
                        }}
                    >
                        <FaArrowLeft size={12} className="me-2" />
                        Back
                    </button>

                    <div className="alert alert-danger">
                        {error || "Award recommendation not found."}
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>
            <div style={{ fontFamily, color: INK }}>
                {/* Page header */}
                <div className="d-flex align-items-start gap-3 mb-4">
                    <button
                        type="button"
                        onClick={() => navigate("/head/recommendations")}
                        aria-label="Back to award recommendations"
                        style={{
                            background: "#fff",
                            border: `1px solid ${BORDER}`,
                            borderRadius: "8px",
                            width: "38px",
                            height: "38px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: CRIMSON,
                            flexShrink: 0,
                        }}
                    >
                        <FaArrowLeft size={13} />
                    </button>

                    <div className="flex-grow-1">
                        <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                            <h4 className="mb-0 fw-bold">Award Recommendation Details</h4>
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: badge.bg,
                                    color: badge.color,
                                    fontWeight: 700,
                                }}
                            >
                                {badge.label}
                            </span>
                        </div>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.9rem" }}>
                            Review the BAC recommendation, submitted quotations, and supplier offer before recording the Procurement Head decision.
                        </p>
                    </div>
                </div>

                {/* RFQ summary */}
                <div
                    className="p-4 mb-3"
                    style={{
                        background: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                    }}
                >
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                        <div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <div
                                    className="d-flex align-items-center justify-content-center"
                                    style={{
                                        width: "38px",
                                        height: "38px",
                                        borderRadius: "10px",
                                        background: SOFT,
                                        color: CRIMSON,
                                    }}
                                >
                                    <FaAward size={18} />
                                </div>
                                <div>
                                    <div className="small text-muted">Request for Quotation</div>
                                    <h4 className="mb-0 fw-bold">{rfq.rfq_number}</h4>
                                </div>
                            </div>
                            <div className="fw-semibold" style={{ color: INK }}>
                                {rfq.title || "-"}
                            </div>
                            {rfq.description && (
                                <div className="small text-muted mt-1" style={{ maxWidth: "760px", lineHeight: 1.6 }}>
                                    {rfq.description}
                                </div>
                            )}
                        </div>

                        <div className="text-end">
                            <div className="small text-muted">Closing Date</div>
                            <div className="fw-semibold mt-1">
                                {formatDateTime(rfq.closing_date)}
                            </div>
                            {rfq.published_at && (
                                <div className="small text-muted mt-2">
                                    Published {formatDateTime(rfq.published_at)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* PR information cards */}
                <div className="row g-3 mb-3">
                    <div className="col-md-3">
                        <div
                            className="p-3 h-100"
                            style={{
                                background: "#fff",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "12px",
                            }}
                        >
                            <InfoField
                                label="Purchase Request"
                                value={rfq.purchase_request?.pr_number}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div
                            className="p-3 h-100"
                            style={{
                                background: "#fff",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "12px",
                            }}
                        >
                            <InfoField
                                label="Department"
                                value={rfq.purchase_request?.department_name}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div
                            className="p-3 h-100"
                            style={{
                                background: "#fff",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "12px",
                            }}
                        >
                            <InfoField
                                label="PR Total Amount"
                                value={formatCurrency(rfq.purchase_request?.total_amount)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div
                            className="p-3 h-100"
                            style={{
                                background: "#fff",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "12px",
                            }}
                        >
                            <div className="small text-muted mb-1">Quotation Summary</div>
                            <div className="fw-bold">
                                {summary.quotation_count ?? quotations.length} quotation(s)
                            </div>
                            <div className="small text-muted mt-1">
                                {summary.supplier_count ?? quotations.length} supplier(s)
                            </div>
                        </div>
                    </div>
                </div>

                {/* Current BAC recommendation */}
                <div
                    className="mb-3"
                    style={{
                        background: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                        overflow: "hidden",
                    }}
                >
                    <SectionHeader
                        icon={<FaClipboardCheck color={CRIMSON} />}
                        title="BAC Recommendation"
                        subtitle="The supplier quotation currently recommended by the BAC for Procurement Head action."
                    />

                    <div className="p-4">
                        {recommendedQuotation ? (
                            <div
                                className="p-4"
                                style={{
                                    background: SUCCESS_BG,
                                    border: "1px solid #CFE7D5",
                                    borderRadius: "12px",
                                }}
                            >
                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <FaCheckCircle color={SUCCESS} />
                                            <span style={{ color: SUCCESS, fontWeight: 700 }}>
                                                Recommended Supplier
                                            </span>
                                        </div>
                                        <h5 className="mb-0 fw-bold">
                                            {recommendedQuotation.company_name || "-"}
                                        </h5>
                                    </div>
                                    <div className="text-end">
                                        <div className="small text-muted">Recommended Quotation</div>
                                        <div className="fs-5 fw-bold" style={{ color: CRIMSON }}>
                                            {formatCurrency(recommendedQuotation.total_amount)}
                                        </div>
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <InfoField
                                        className="col-md-3"
                                        label="Contact Person"
                                        value={recommendedQuotation.contact_person}
                                    />
                                    <InfoField
                                        className="col-md-3"
                                        label="Email"
                                        value={recommendedQuotation.email}
                                    />
                                    <InfoField
                                        className="col-md-3"
                                        label="Quotation Status"
                                        value="Recommended"
                                    />
                                    <InfoField
                                        className="col-md-3"
                                        label="Submitted"
                                        value={formatDateTime(recommendedQuotation.submitted_at)}
                                    />
                                </div>

                                {recommendation && (
                                    <div className="row g-3 mt-1">
                                        {recommendation.recommended_by && (
                                            <InfoField
                                                className="col-md-6"
                                                label="Recommended By"
                                                value={recommendation.recommended_by}
                                            />
                                        )}
                                        {recommendation.recommended_at && (
                                            <InfoField
                                                className="col-md-6"
                                                label="Recommendation Date"
                                                value={formatDateTime(recommendation.recommended_at)}
                                            />
                                        )}
                                    </div>
                                )}

                                {recommendation?.evaluation_summary && (
                                    <div
                                        className="mt-4 p-3"
                                        style={{
                                            background: "#fff",
                                            border: `1px solid #CFE7D5`,
                                            borderRadius: "10px",
                                        }}
                                    >
                                        <div className="small text-muted mb-1">BAC Evaluation Summary</div>
                                        <div style={{ lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                                            {recommendation.evaluation_summary}
                                        </div>
                                    </div>
                                )}

                                {recommendation?.recommendation_remarks && (
                                    <div
                                        className="mt-3 p-3"
                                        style={{
                                            background: "#fff",
                                            border: `1px solid #CFE7D5`,
                                            borderRadius: "10px",
                                        }}
                                    >
                                        <div className="small text-muted mb-1">BAC Recommendation Remarks</div>
                                        <div style={{ lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                                            {recommendation.recommendation_remarks}
                                        </div>
                                    </div>
                                )}

                                {recommendedQuotation.remarks && (
                                    <div
                                        className="mt-4 p-3"
                                        style={{
                                            background: "#fff",
                                            border: `1px solid #CFE7D5`,
                                            borderRadius: "10px",
                                        }}
                                    >
                                        <div className="small text-muted mb-1">Supplier Remarks</div>
                                        <div style={{ lineHeight: 1.6 }}>
                                            {recommendedQuotation.remarks}
                                        </div>
                                    </div>
                                )}

                                {recommendedQuotation.file_url && (
                                    <div className="mt-3">
                                        <a
                                            href={recommendedQuotation.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-sm"
                                            style={{
                                                border: `1px solid ${SUCCESS}`,
                                                color: SUCCESS,
                                                background: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            <FaFileAlt size={12} className="me-2" />
                                            View Recommended Quotation
                                            <FaExternalLinkAlt size={10} className="ms-2" />
                                        </a>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="alert alert-warning mb-0">
                                <strong>No recommended quotation found.</strong>
                                <div className="small mt-1">
                                    The Procurement Head cannot approve this recommendation until a recommended quotation is available.
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Procurement request items */}
                <div
                    className="mb-3"
                    style={{
                        background: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                        overflow: "hidden",
                    }}
                >
                    <SectionHeader
                        icon={<FaFileAlt color={CRIMSON} />}
                        title="Procurement Items"
                        subtitle="Original Purchase Request requirements used as the basis for supplier quotations."
                    />

                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr style={{ backgroundColor: CRIMSON }}>
                                    <th className="text-white ps-4">#</th>
                                    <th className="text-white">Requested Item</th>
                                    <th className="text-white">Required Specification</th>
                                    <th className="text-white text-center">Qty.</th>
                                    <th className="text-white text-end pe-4">Estimated Unit Cost</th>
                                    <th className="text-white text-end pe-4">Estimated Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={item.id || index}>
                                        <td className="ps-4">{index + 1}</td>
                                        <td className="fw-semibold">{item.item_name || "-"}</td>
                                        <td style={{ minWidth: "250px", lineHeight: 1.5 }}>
                                            {item.specification || "-"}
                                        </td>
                                        <td className="text-center">
                                            {item.quantity || "-"} {item.unit || ""}
                                        </td>
                                        <td className="text-end pe-4">
                                            {formatCurrency(item.unit_cost)}
                                        </td>
                                        <td className="text-end pe-4 fw-semibold">
                                            {formatCurrency(item.estimated_total)}
                                        </td>
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">
                                            No procurement items found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Supplier quotation review */}
                <div
                    className="mb-3"
                    style={{
                        background: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                        overflow: "hidden",
                    }}
                >
                    <SectionHeader
                        icon={<FaAward color={CRIMSON} />}
                        title="Supplier Quotations"
                        subtitle="Review the actual products, specifications, prices, remarks, and quotation documents submitted by suppliers."
                    />

                    <div className="p-4">
                        {quotations.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                No supplier quotations were submitted for this RFQ.
                            </div>
                        ) : (
                            quotations.map((quotation) => {
                                const quotationBadge = quotationStatusBadge(quotation.status);
                                const isRecommended = quotation.status === "RECOMMENDED";
                                const isExpanded =
                                    expandedQuotationId === quotation.quotation_id ||
                                    (expandedQuotationId === "AUTO" && isRecommended);
                                const quotationItems = Array.isArray(quotation.items)
                                    ? quotation.items
                                    : [];

                                return (
                                    <div
                                        key={quotation.quotation_id}
                                        className="mb-3"
                                        style={{
                                            border: `1px solid ${isRecommended ? "#CFE7D5" : BORDER
                                                }`,
                                            borderRadius: "12px",
                                            overflow: "hidden",
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleQuotation(quotation.quotation_id)}
                                            className="w-100 text-start border-0"
                                            style={{
                                                background: isRecommended ? SUCCESS_BG : "#fff",
                                                padding: "16px 18px",
                                            }}
                                        >
                                            <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div
                                                        className="d-flex align-items-center justify-content-center"
                                                        style={{
                                                            width: "38px",
                                                            height: "38px",
                                                            borderRadius: "10px",
                                                            background: isRecommended ? "#D9F0DF" : SOFT,
                                                            color: isRecommended ? SUCCESS : CRIMSON,
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        {isRecommended ? (
                                                            <FaCheckCircle size={17} />
                                                        ) : (
                                                            <FaFileAlt size={16} />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                                            <span className="fw-bold">
                                                                {quotation.company_name || "-"}
                                                            </span>
                                                            <span
                                                                className="badge rounded-pill px-2 py-1"
                                                                style={{
                                                                    background: quotationBadge.bg,
                                                                    color: quotationBadge.color,
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                {quotationBadge.label}
                                                            </span>
                                                        </div>
                                                        <div className="small text-muted mt-1">
                                                            Submitted {formatDateTime(quotation.submitted_at)}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="text-end">
                                                        <div className="small text-muted">Quoted Total</div>
                                                        <div className="fw-bold" style={{ color: CRIMSON }}>
                                                            {formatCurrency(quotation.total_amount)}
                                                        </div>
                                                    </div>
                                                    {isExpanded ? (
                                                        <FaChevronUp color={MUTED} />
                                                    ) : (
                                                        <FaChevronDown color={MUTED} />
                                                    )}
                                                </div>
                                            </div>
                                        </button>

                                        {isExpanded && (
                                            <div
                                                className="p-4"
                                                style={{
                                                    borderTop: `1px solid ${BORDER}`,
                                                    background: "#fff",
                                                }}
                                            >
                                                <div className="row g-3 mb-4">
                                                    <InfoField
                                                        className="col-md-4"
                                                        label="Contact Person"
                                                        value={quotation.contact_person}
                                                    />
                                                    <InfoField
                                                        className="col-md-4"
                                                        label="Email"
                                                        value={quotation.email}
                                                    />
                                                    <InfoField
                                                        className="col-md-4"
                                                        label="Status"
                                                        value={quotationBadge.label}
                                                    />
                                                </div>

                                                <div className="mb-3">
                                                    <div className="small text-muted mb-2">Quoted Items</div>
                                                    <div className="table-responsive">
                                                        <table className="table table-sm align-middle mb-0">
                                                            <thead>
                                                                <tr style={{ background: SOFT }}>
                                                                    <th style={{ minWidth: "220px" }}>Requested Item</th>
                                                                    <th style={{ minWidth: "220px" }}>Quoted Product</th>
                                                                    <th style={{ minWidth: "260px" }}>Quoted Specifications</th>
                                                                    <th className="text-center">Qty.</th>
                                                                    <th className="text-end">Unit Price</th>
                                                                    <th className="text-end">Line Total</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {items.map((requestedItem, index) => {
                                                                    const quotedItem = getQuotationItemForPRItem(
                                                                        quotation,
                                                                        requestedItem.id
                                                                    );

                                                                    return (
                                                                        <tr key={`${quotation.quotation_id}-${requestedItem.id || index}`}>
                                                                            <td>
                                                                                <div className="fw-semibold">
                                                                                    {requestedItem.item_name || "-"}
                                                                                </div>
                                                                                <div className="small text-muted mt-1">
                                                                                    {requestedItem.specification || "No specification provided."}
                                                                                </div>
                                                                            </td>
                                                                            <td>
                                                                                <div className="fw-semibold">
                                                                                    {quotedItem?.item_name || "Not quoted"}
                                                                                </div>
                                                                            </td>
                                                                            <td style={{ lineHeight: 1.5 }}>
                                                                                {quotedItem?.specifications || "-"}
                                                                            </td>
                                                                            <td className="text-center">
                                                                                {quotedItem?.quantity ?? requestedItem.quantity ?? "-"}{" "}
                                                                                {quotedItem?.unit || requestedItem.unit || ""}
                                                                            </td>
                                                                            <td className="text-end">
                                                                                {quotedItem
                                                                                    ? formatCurrency(quotedItem.unit_price)
                                                                                    : "-"}
                                                                            </td>
                                                                            <td className="text-end fw-semibold">
                                                                                {quotedItem
                                                                                    ? formatCurrency(quotedItem.line_total)
                                                                                    : "-"}
                                                                            </td>
                                                                        </tr>
                                                                    );
                                                                })}

                                                                {quotationItems.length > 0 && (
                                                                    <tr>
                                                                        <td colSpan="5" className="text-end fw-bold">
                                                                            Quotation Total
                                                                        </td>
                                                                        <td className="text-end fw-bold" style={{ color: CRIMSON }}>
                                                                            {formatCurrency(quotation.total_amount)}
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>

                                                <div className="row g-3">
                                                    {quotation.remarks && (
                                                        <div className="col-lg-8">
                                                            <div
                                                                className="h-100 p-3"
                                                                style={{
                                                                    background: SOFT,
                                                                    border: `1px solid ${BORDER}`,
                                                                    borderRadius: "10px",
                                                                }}
                                                            >
                                                                <div className="small text-muted mb-1">Supplier Remarks</div>
                                                                <div style={{ lineHeight: 1.6 }}>
                                                                    {quotation.remarks}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div className={quotation.remarks ? "col-lg-4" : "col-12"}>
                                                        {quotation.file_url ? (
                                                            <div
                                                                className="h-100 p-3"
                                                                style={{
                                                                    background: INFO_BG,
                                                                    border: `1px solid #D4E4F7`,
                                                                    borderRadius: "10px",
                                                                }}
                                                            >
                                                                <div className="small text-muted mb-2">
                                                                    Supplier Quotation Document
                                                                </div>
                                                                <a
                                                                    href={quotation.file_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="btn btn-sm"
                                                                    style={{
                                                                        background: "#fff",
                                                                        border: `1px solid ${INFO}`,
                                                                        color: INFO,
                                                                        fontWeight: 600,
                                                                    }}
                                                                >
                                                                    <FaFileAlt size={12} className="me-2" />
                                                                    View Document
                                                                    <FaExternalLinkAlt size={10} className="ms-2" />
                                                                </a>
                                                            </div>
                                                        ) : (
                                                            <div className="small text-muted">
                                                                No quotation document link was provided.
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Award record, shown when already awarded */}
                {rfq.status === "AWARDED" && award && (
                    <div
                        className="mb-3"
                        style={{
                            background: INFO_BG,
                            border: `1px solid #D4E4F7`,
                            borderRadius: "14px",
                            padding: "18px 20px",
                        }}
                    >
                        <div className="d-flex align-items-start gap-3">
                            <FaInfoCircle color={INFO} className="mt-1" />
                            <div>
                                <div className="fw-bold" style={{ color: INFO }}>
                                    Award Recorded
                                </div>
                                <div className="small mt-1">
                                    {award.supplier || recommendedQuotation?.company_name || "-"} — {formatCurrency(award.amount)}
                                </div>
                                {award.awarded_at && (
                                    <div className="small text-muted mt-1">
                                        Awarded {formatDateTime(award.awarded_at)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Approval decision */}
                <div
                    className="p-4 mb-4"
                    style={{
                        background: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                    }}
                >
                    <div className="d-flex align-items-start gap-3 mb-3">
                        <div
                            className="d-flex align-items-center justify-content-center"
                            style={{
                                width: "40px",
                                height: "40px",
                                background: SOFT,
                                borderRadius: "10px",
                                color: CRIMSON,
                                flexShrink: 0,
                            }}
                        >
                            <FaClipboardCheck size={17} />
                        </div>
                        <div>
                            <h5 className="mb-1 fw-bold">Procurement Head Decision</h5>
                            <p className="mb-0 small text-muted" style={{ lineHeight: 1.6 }}>
                                Approving this recommendation changes the RFQ to <strong>AWARDED</strong>, records the recommended supplier and quotation as the award, and advances the procurement activity.
                            </p>
                        </div>
                    </div>

                    <div
                        className="mb-3 p-3"
                        style={{
                            background: SOFT,
                            border: `1px solid ${BORDER}`,
                            borderRadius: "10px",
                        }}
                    >
                        <div className="small text-muted">Decision Summary</div>
                        <div className="row g-3 mt-1">
                            <InfoField
                                className="col-md-4"
                                label="Supplier to be Awarded"
                                value={recommendedQuotation?.company_name}
                            />
                            <InfoField
                                className="col-md-4"
                                label="Award Amount"
                                value={formatCurrency(recommendedQuotation?.total_amount)}
                            />
                            <InfoField
                                className="col-md-4"
                                label="Current RFQ Status"
                                value={formatStatus(rfq.status)}
                            />
                        </div>
                    </div>

                    <label className="form-label fw-semibold small">
                        Approval Remarks <span className="text-muted fw-normal">(Optional)</span>
                    </label>
                    <textarea
                        className="form-control mb-3"
                        rows="4"
                        maxLength={1000}
                        value={approvalRemarks}
                        onChange={(event) => setApprovalRemarks(event.target.value)}
                        placeholder="Enter any remarks or notes for the Procurement Head approval record..."
                        disabled={!canApprove || approving}
                    />
                    <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                        <div className="small text-muted">
                            {approvalRemarks.length}/1000 characters
                        </div>

                        <button
                            type="button"
                            className="btn px-4"
                            onClick={handleApprove}
                            disabled={!canApprove || approving}
                            style={{
                                backgroundColor: canApprove ? CRIMSON : "#D3D3D3",
                                color: canApprove ? "#fff" : "#777",
                                border: "none",
                                borderRadius: "8px",
                                padding: "11px 18px",
                                fontWeight: 700,
                                minWidth: "250px",
                            }}
                        >
                            {approving ? "Approving..." : "Approve Award Recommendation"}
                        </button>
                    </div>

                    {!canApprove && (
                        <div className="alert alert-warning mt-3 mb-0 py-2">
                            <small>
                                This recommendation is not currently available for approval.
                            </small>
                        </div>
                    )}
                </div>

                {purchaseOrder && (
                    <div
                        className="small text-muted mb-4"
                        style={{ textAlign: "right" }}
                    >
                        Purchase Order record: {purchaseOrder.po_number || purchaseOrder.id || "Available"}
                    </div>
                )}
            </div>
        </ProcurementHeadLayout>
    );
};

export default AwardRecommendationDetails;

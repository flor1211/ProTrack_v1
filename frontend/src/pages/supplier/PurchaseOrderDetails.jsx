import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import AcceptPOModal from "../../components/supplier/modals/AcceptPOModal";
import RejectPOModal from "../../components/supplier/modals/RejectPOModal";

import {
    getSupplierPurchaseOrderDetails,
    acceptPurchaseOrder,
    rejectPurchaseOrder,
} from "../../services/purchaseOrderService";

const CRIMSON = "var(--brand-primary)";
const INK = "#1F2329";
const MUTED = "#6B7280";
const BORDER = "#E5E1DC";
const SOFT = "#FFF8F8";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const statusStyles = {
    ISSUED: {
        background: "#E7F1FF",
        color: "#145DA0",
        label: "Awaiting Your Response",
    },
    ACCEPTED: {
        background: "#E8F7EE",
        color: "#16794F",
        label: "Accepted",
    },
    REJECTED: {
        background: "#FBE7E7",
        color: CRIMSON,
        label: "Rejected",
    },
    CANCELLED: {
        background: "#F2F2F2",
        color: "#666666",
        label: "Cancelled",
    },
    DRAFT: {
        background: "#F3F3F3",
        color: "#5F6368",
        label: "Draft",
    },
};

const formatCurrency = (value) =>
    `₱${Number(value || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const formatDateOnly = (value) => {
    if (!value) return "-";

    // Parse YYYY-MM-DD as a calendar date to avoid timezone-related date shifts.
    const match = String(value).match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
    const date = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
};

const InfoRow = ({ label, value, multiline = false }) => (
    <div
        className="d-flex justify-content-between align-items-start gap-3 py-2"
        style={{ borderBottom: `1px solid ${BORDER}` }}
    >
        <span
            style={{
                color: MUTED,
                fontSize: "0.73rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontFamily,
                flexShrink: 0,
            }}
        >
            {label}
        </span>
        <span
            className="text-end"
            style={{
                color: INK,
                fontSize: "0.88rem",
                fontWeight: 600,
                fontFamily,
                whiteSpace: multiline ? "pre-line" : "normal",
                overflowWrap: "anywhere",
            }}
        >
            {value || "-"}
        </span>
    </div>
);

const SectionCard = ({ title, children, className = "mb-4" }) => (
    <div
        className={`rounded-3 overflow-hidden ${className}`}
        style={{
            background: "#fff",
            border: `1px solid ${BORDER}`,
            boxShadow: "0 4px 18px rgba(31, 35, 41, 0.03)",
        }}
    >
        <div
            className="px-4 py-3"
            style={{
                borderBottom: `1px solid ${BORDER}`,
                color: CRIMSON,
                background: SOFT,
                fontWeight: 700,
                fontFamily,
            }}
        >
            {title}
        </div>
        {children}
    </div>
);

const TimelineStep = ({ icon, title, date, tone = "default", last = false }) => {
    const toneColor = tone === "success" ? "#16794F" : tone === "danger" ? "#7A1620" : CRIMSON;
    const completed = Boolean(date);

    return (
        <div className="d-flex gap-3 position-relative">
            <div className="d-flex flex-column align-items-center" style={{ minWidth: 24 }}>
                <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                        width: 24,
                        height: 24,
                        background: completed ? (tone === "danger" ? "#FBE7E7" : "#F2E3E3") : "#F3F3F3",
                        color: completed ? toneColor : "#9CA3AF",
                        border: completed ? "none" : "1px solid #D1D5DB",
                        flexShrink: 0,
                    }}
                >
                    <i className={`bi ${icon}`} style={{ fontSize: "0.72rem" }} />
                </div>
                {!last && (
                    <div
                        style={{
                            width: 2,
                            minHeight: 34,
                            marginTop: 4,
                            background: BORDER,
                        }}
                    />
                )}
            </div>

            <div className={last ? "pb-0" : "pb-3"}>
                <div className="fw-semibold" style={{ color: INK, fontFamily }}>
                    {title}
                </div>
                <div className="small text-muted" style={{ fontFamily }}>
                    {completed ? formatDateTime(date) : "Pending"}
                </div>
            </div>
        </div>
    );
};

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [acceptLoading, setAcceptLoading] = useState(false);
    const [rejectLoading, setRejectLoading] = useState(false);

    useEffect(() => {
        fetchPurchaseOrder();
    }, [id]);

    const fetchPurchaseOrder = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await getSupplierPurchaseOrderDetails(id);
            setPurchaseOrder(response?.data || null);
        } catch (error) {
            console.error(error);
            setPurchaseOrder(null);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to load this Purchase Order."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptPO = async () => {
        try {
            setAcceptLoading(true);
            setErrorMessage("");

            await acceptPurchaseOrder(purchaseOrder.id);
            setShowAcceptModal(false);
            await fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to accept this Purchase Order."
            );
        } finally {
            setAcceptLoading(false);
        }
    };

    const handleRejectPO = async ({ reason, remarks }) => {
        try {
            setRejectLoading(true);
            setErrorMessage("");

            await rejectPurchaseOrder(purchaseOrder.id, {
                remarks: `Reason: ${reason}\n\nRemarks: ${remarks}`,
            });

            setShowRejectModal(false);
            await fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to reject this Purchase Order."
            );
        } finally {
            setRejectLoading(false);
        }
    };

    if (loading) {
        return (
            <SupplierLayout>
                <PageHeader
                    title="Purchase Order"
                    subtitle="Review and respond to your Purchase Order."
                />

                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                    <p className="text-muted mt-3 mb-0" style={{ fontFamily }}>
                        Loading Purchase Order...
                    </p>
                </div>
            </SupplierLayout>
        );
    }

    if (!purchaseOrder) {
        return (
            <SupplierLayout>
                <PageHeader
                    title="Purchase Order"
                    subtitle="Review and respond to your Purchase Order."
                />

                <div
                    className="p-4 rounded-3"
                    style={{
                        border: `1px solid ${BORDER}`,
                        background: "#fff",
                        color: MUTED,
                        fontFamily,
                    }}
                >
                    {errorMessage || "Purchase Order not found."}
                </div>
            </SupplierLayout>
        );
    }

    const status = statusStyles[purchaseOrder.status] || statusStyles.ISSUED;
    const items = purchaseOrder.items || [];
    const documents = purchaseOrder.documents || [];
    const isActionable = purchaseOrder.status === "ISSUED";

    const quotationNumber = purchaseOrder.quotation_number;
    const quotationRemarks = purchaseOrder.quotation_remarks;
    const quotationFileUrl = purchaseOrder.quotation_file_url;
    const isDirectAcquisition = !purchaseOrder.rfq_number;

    return (
        <SupplierLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate("/supplier/po")}
                    className="btn btn-sm"
                    style={{
                        width: 36,
                        height: 36,
                        border: "1px solid #D1D5DB",
                        color: CRIMSON,
                        background: "#fff",
                        borderRadius: 8,
                    }}
                    aria-label="Back to Purchase Orders"
                >
                    <i className="bi bi-arrow-left" />
                </button>

                <div>
                    <h4
                        className="mb-0 fw-bold"
                        style={{ color: INK, fontFamily }}
                    >
                        Purchase Order Details
                    </h4>
                    <p
                        className="mb-0 text-muted"
                        style={{ fontSize: "0.88rem", fontFamily }}
                    >
                        Review your issued Purchase Order and submit your response.
                    </p>
                </div>
            </div>

            {errorMessage && (
                <div
                    className="alert mb-4"
                    style={{
                        background: "#FFF2F2",
                        border: "1px solid #F3CACA",
                        color: CRIMSON,
                        fontFamily,
                    }}
                >
                    {errorMessage}
                </div>
            )}

            {/* PO Header */}
            <div
                className="rounded-3 p-4 mb-4"
                style={{
                    background: "#fff",
                    border: `1px solid ${BORDER}`,
                    boxShadow: "0 4px 18px rgba(31, 35, 41, 0.04)",
                }}
            >
                <div className="row align-items-center g-4">
                    <div className="col-12 col-lg-8">
                        <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                            <h4
                                className="mb-0 fw-bold"
                                style={{ color: INK, fontFamily }}
                            >
                                {purchaseOrder.po_number}
                            </h4>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    background: status.background,
                                    color: status.color,
                                    fontWeight: 700,
                                    fontSize: "0.72rem",
                                }}
                            >
                                {status.label}
                            </span>
                        </div>

                        <p
                            className="mb-1"
                            style={{ color: MUTED, fontSize: "0.86rem", fontFamily }}
                        >
                            {isDirectAcquisition ? "Direct Acquisition" : `RFQ ${purchaseOrder.rfq_number}`} · {purchaseOrder.pr_number ? `PR ${purchaseOrder.pr_number}` : "Consolidated RFQ"}
                        </p>

                        <p
                            className="mb-0"
                            style={{ color: MUTED, fontSize: "0.82rem", fontFamily }}
                        >
                            Generated {formatDateTime(purchaseOrder.created_at)}
                        </p>
                    </div>

                    <div className="col-12 col-lg-4 text-lg-end">
                        <div
                            style={{
                                color: MUTED,
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                                fontFamily,
                            }}
                        >
                            Purchase Order Amount
                        </div>
                        <div
                            className="fw-bold"
                            style={{ color: CRIMSON, fontSize: "1.55rem", fontFamily }}
                        >
                            {formatCurrency(purchaseOrder.amount)}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-12 col-xl-8">
                    {/* PO Information */}
                    <SectionCard title="Purchase Order Information">
                        <div className="p-4">
                            <div className="row g-2">
                                <div className="col-md-6">
                                    <InfoRow label="PO Number" value={purchaseOrder.po_number} />
                                    <InfoRow label={isDirectAcquisition ? "Procurement Method" : "RFQ Number"} value={isDirectAcquisition ? "Direct Acquisition" : purchaseOrder.rfq_number} />
                                    <InfoRow label="Purchase Request" value={purchaseOrder.pr_number} />
                                </div>
                                <div className="col-md-6">
                                    <InfoRow label="Department" value={purchaseOrder.department} />
                                    <InfoRow label="Supplier" value={purchaseOrder.supplier} />
                                    <InfoRow label="Contact Person" value={purchaseOrder.supplier_contact} />
                                </div>
                            </div>

                            <div className="row g-2 mt-2">
                                <div className="col-md-6">
                                    <InfoRow label="Supplier Email" value={purchaseOrder.supplier_email} />
                                </div>
                                <div className="col-md-6">
                                    <InfoRow label="Issued At" value={formatDateTime(purchaseOrder.issued_at)} />
                                </div>
                            </div>
                        </div>
                    </SectionCard>

                    {/* Delivery and payment terms configured by the procurement office */}
                    <SectionCard title="Delivery & Payment Terms">
                        <div className="p-4">
                            <div
                                className="rounded-3 p-3 mb-3"
                                style={{
                                    background: "#F7F9FC",
                                    border: "1px solid #DDE5EF",
                                }}
                            >
                                <div className="d-flex align-items-start gap-2">
                                    <i
                                        className="bi bi-info-circle"
                                        style={{ color: "#145DA0", marginTop: 2 }}
                                    />
                                    <div
                                        className="small"
                                        style={{ color: MUTED, lineHeight: 1.6, fontFamily }}
                                    >
                                        Please review the delivery schedule, delivery location, and payment conditions before responding to this Purchase Order.
                                    </div>
                                </div>
                            </div>

                            <InfoRow
                                label="Delivery Term"
                                value={purchaseOrder.delivery_term}
                                multiline
                            />
                            <InfoRow
                                label="Delivery Date"
                                value={formatDateOnly(purchaseOrder.delivery_date)}
                            />
                            <InfoRow
                                label="Payment Terms"
                                value={purchaseOrder.payment_terms}
                                multiline
                            />
                            <InfoRow
                                label="Delivery Address"
                                value={purchaseOrder.delivery_address}
                                multiline
                            />
                        </div>
                    </SectionCard>

                    {/* RFQ quotation details apply only to RFQ-based Purchase Orders */}
                    {!isDirectAcquisition && <SectionCard title="Awarded Quotation">
                        <div className="p-4">
                            <div className="row g-2">
                                <div className="col-md-6">
                                    <InfoRow label="Quotation Number" value={quotationNumber} />
                                </div>
                                <div className="col-md-6">
                                    <InfoRow label="Quotation Amount" value={formatCurrency(purchaseOrder.amount)} />
                                </div>
                            </div>

                            {quotationRemarks && (
                                <div className="mt-3">
                                    <div
                                        style={{
                                            color: MUTED,
                                            fontSize: "0.73rem",
                                            fontWeight: 700,
                                            textTransform: "uppercase",
                                            letterSpacing: "0.05em",
                                            fontFamily,
                                            marginBottom: 6,
                                        }}
                                    >
                                        Supplier Quotation Remarks
                                    </div>
                                    <div
                                        className="rounded-3 p-3"
                                        style={{
                                            background: "#FAFAFA",
                                            border: `1px solid ${BORDER}`,
                                            color: INK,
                                            whiteSpace: "pre-line",
                                            fontSize: "0.86rem",
                                            lineHeight: 1.6,
                                            fontFamily,
                                        }}
                                    >
                                        {quotationRemarks}
                                    </div>
                                </div>
                            )}

                            {quotationFileUrl && (
                                <div className="mt-3">
                                    <a
                                        href={quotationFileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-sm"
                                        style={{
                                            color: CRIMSON,
                                            border: `1px solid ${CRIMSON}`,
                                            background: "#fff",
                                            borderRadius: 7,
                                            fontWeight: 700,
                                            fontFamily,
                                        }}
                                    >
                                        <i className="bi bi-file-earmark-text me-2" />
                                        View Submitted Quotation
                                    </a>
                                </div>
                            )}
                        </div>
                    </SectionCard>}

                    {/* Order Items */}
                    <SectionCard title="Order Items">
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th style={{ background: CRIMSON, color: "var(--brand-primary-foreground)", minWidth: 180 }}>
                                            {isDirectAcquisition ? "Requested Item" : "Awarded Product"}
                                        </th>
                                        <th style={{ background: CRIMSON, color: "var(--brand-primary-foreground)", minWidth: 260 }}>
                                            {isDirectAcquisition ? "Requested Specifications" : "Awarded Specifications"}
                                        </th>
                                        <th style={{ background: CRIMSON, color: "var(--brand-primary-foreground)", minWidth: 200 }}>
                                            {isDirectAcquisition ? "Unit" : "Requested Specification"}
                                        </th>
                                        <th className="text-center" style={{ background: CRIMSON, color: "var(--brand-primary-foreground)", minWidth: 90 }}>
                                            Qty
                                        </th>
                                        <th className="text-end" style={{ background: CRIMSON, color: "var(--brand-primary-foreground)", minWidth: 120 }}>
                                            Unit Price
                                        </th>
                                        <th className="text-end pe-4" style={{ background: CRIMSON, color: "var(--brand-primary-foreground)", minWidth: 125 }}>
                                            Line Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.length > 0 ? (
                                        items.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <div className="fw-semibold" style={{ fontFamily, color: INK }}>
                                                        {(isDirectAcquisition ? (item.requested_item || item.item_name) : item.item_name) || "-"}
                                                    </div>
                                                    {item.requested_item && item.requested_item !== item.item_name && (
                                                        <div className="small text-muted mt-1" style={{ fontFamily }}>
                                                            Requested: {item.requested_item}
                                                        </div>
                                                    )}
                                                </td>
                                                <td>
                                                    <div
                                                        style={{
                                                            fontFamily,
                                                            fontSize: "0.84rem",
                                                            color: INK,
                                                            whiteSpace: "pre-line",
                                                            lineHeight: 1.5,
                                                        }}
                                                    >
                                                        {item.specifications || "-"}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div
                                                        style={{
                                                            fontFamily,
                                                            fontSize: "0.82rem",
                                                            color: MUTED,
                                                            whiteSpace: "pre-line",
                                                            lineHeight: 1.5,
                                                        }}
                                                    >
                                                        {isDirectAcquisition
                                                            ? (item.unit || "-")
                                                            : (item.requested_specification || "-")}
                                                    </div>
                                                </td>
                                                <td className="text-center" style={{ fontFamily }}>
                                                    {item.quantity || "-"} {item.unit || ""}
                                                </td>
                                                <td className="text-end" style={{ fontFamily }}>
                                                    {formatCurrency(item.unit_price)}
                                                </td>
                                                <td
                                                    className="text-end fw-semibold pe-4"
                                                    style={{ color: INK, fontFamily }}
                                                >
                                                    {formatCurrency(item.line_total)}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4 text-muted" style={{ fontFamily }}>
                                                {isDirectAcquisition ? "No Purchase Request items available." : "No awarded quotation items available."}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan="5" className="text-end fw-bold" style={{ fontFamily }}>
                                            Purchase Order Total
                                        </td>
                                        <td
                                            className="text-end fw-bold pe-4"
                                            style={{ color: CRIMSON, fontFamily }}
                                        >
                                            {formatCurrency(purchaseOrder.amount)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </SectionCard>

                    {/* Documents */}
                    <SectionCard title="Documents" className="mb-0">
                        {documents.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ background: CRIMSON, color: "var(--brand-primary-foreground)" }}>Document</th>
                                            <th style={{ background: CRIMSON, color: "var(--brand-primary-foreground)" }}>Reference</th>
                                            <th style={{ background: CRIMSON, color: "var(--brand-primary-foreground)" }}>Uploaded</th>
                                            <th className="text-end pe-4" style={{ background: CRIMSON, color: "var(--brand-primary-foreground)" }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documents.map((doc) => (
                                            <tr key={doc.id}>
                                                <td style={{ fontFamily }}>
                                                    {doc.document_type_display || doc.document_type || "Document"}
                                                </td>
                                                <td style={{ fontFamily }}>{doc.reference_number || "-"}</td>
                                                <td style={{ fontFamily }}>{formatDateTime(doc.uploaded_at)}</td>
                                                <td className="text-end pe-4">
                                                    {doc.file_url ? (
                                                        <a
                                                            href={doc.file_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="btn btn-sm"
                                                            style={{
                                                                color: CRIMSON,
                                                                border: `1px solid ${CRIMSON}`,
                                                                background: "#fff",
                                                                borderRadius: 7,
                                                                fontWeight: 700,
                                                                fontFamily,
                                                            }}
                                                        >
                                                            View
                                                        </a>
                                                    ) : "-"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-4 text-muted" style={{ fontFamily }}>
                                No documents attached to this Purchase Order.
                            </div>
                        )}
                    </SectionCard>
                </div>

                <div className="col-12 col-xl-4">
                    {/* Supplier Response */}
                    <SectionCard title="Supplier Response">
                        <div className="p-4">
                            {isActionable && (
                                <>
                                    <div
                                        className="p-3 rounded-3 mb-3"
                                        style={{
                                            background: "#F7F9FC",
                                            border: "1px solid #DDE5EF",
                                        }}
                                    >
                                        <div className="d-flex align-items-start gap-2">
                                            <i className="bi bi-info-circle" style={{ color: "#145DA0", marginTop: 2 }} />
                                            <div>
                                                <div className="fw-bold mb-1" style={{ color: INK, fontFamily }}>
                                                    Review Before Responding
                                                </div>
                                                <div className="small text-muted" style={{ lineHeight: 1.55, fontFamily }}>
                                                    Verify the awarded products, specifications, quantities, pricing, and Purchase Order amount before choosing Accept or Reject.
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="d-grid gap-2">
                                        <button
                                            type="button"
                                            className="btn"
                                            style={{
                                                background: CRIMSON,
                                                color: "var(--brand-primary-foreground)",
                                                fontWeight: 700,
                                                borderRadius: 8,
                                                padding: "0.72rem 1rem",
                                            }}
                                            onClick={() => setShowAcceptModal(true)}
                                            disabled={acceptLoading || rejectLoading}
                                        >
                                            <i className="bi bi-check2-circle me-2" />
                                            Accept Purchase Order
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            style={{
                                                borderRadius: 8,
                                                padding: "0.72rem 1rem",
                                                fontWeight: 600,
                                            }}
                                            onClick={() => setShowRejectModal(true)}
                                            disabled={acceptLoading || rejectLoading}
                                        >
                                            <i className="bi bi-x-circle me-2" />
                                            Reject Purchase Order
                                        </button>
                                    </div>
                                </>
                            )}

                            {purchaseOrder.status === "ACCEPTED" && (
                                <div
                                    className="p-3 rounded-3"
                                    style={{
                                        background: "#EFFAF4",
                                        border: "1px solid #CBEAD8",
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <i className="bi bi-check-circle-fill" style={{ color: "#16794F" }} />
                                        <span className="fw-bold" style={{ color: "#16794F", fontFamily }}>
                                            Purchase Order Accepted
                                        </span>
                                    </div>
                                    <p className="mb-1 text-muted" style={{ fontSize: "0.84rem", fontFamily }}>
                                        Your response has been recorded successfully. No further action is required from you in the current workflow.
                                    </p>
                                    <small className="text-muted" style={{ fontFamily }}>
                                        Accepted: {formatDateTime(purchaseOrder.accepted_at)}
                                    </small>
                                </div>
                            )}

                            {purchaseOrder.status === "REJECTED" && (
                                <div
                                    className="p-3 rounded-3"
                                    style={{
                                        background: "#FFF4F4",
                                        border: "1px solid #F0D0D0",
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <i className="bi bi-x-circle-fill" style={{ color: "#7A1620" }} />
                                        <span className="fw-bold" style={{ color: "#7A1620", fontFamily }}>
                                            Purchase Order Rejected
                                        </span>
                                    </div>
                                    <p className="mb-2 text-muted" style={{ fontSize: "0.84rem", fontFamily }}>
                                        Your rejection has been recorded. No further action is required from you in the current workflow.
                                    </p>
                                    <div
                                        className="rounded-3 p-3"
                                        style={{
                                            background: "#fff",
                                            border: "1px solid #F0D0D0",
                                            whiteSpace: "pre-line",
                                            fontSize: "0.82rem",
                                            color: INK,
                                            fontFamily,
                                        }}
                                    >
                                        {purchaseOrder.rejection_remarks || "No rejection remarks provided."}
                                    </div>
                                    <div className="mt-2 small text-muted" style={{ fontFamily }}>
                                        Rejected: {formatDateTime(purchaseOrder.rejected_at)}
                                    </div>
                                </div>
                            )}

                            {purchaseOrder.status === "CANCELLED" && (
                                <div
                                    className="p-3 rounded-3"
                                    style={{
                                        background: "#F5F5F5",
                                        border: "1px solid #E2E2E2",
                                    }}
                                >
                                    <div className="fw-bold mb-1" style={{ color: INK, fontFamily }}>
                                        Purchase Order Cancelled
                                    </div>
                                    <p className="mb-0 text-muted" style={{ fontSize: "0.84rem", fontFamily }}>
                                        No further action is required.
                                    </p>
                                </div>
                            )}

                            {purchaseOrder.status === "DRAFT" && (
                                <div
                                    className="p-3 rounded-3"
                                    style={{
                                        background: "#F8F8F8",
                                        border: "1px solid #E5E5E5",
                                    }}
                                >
                                    <div className="fw-bold mb-1" style={{ color: INK, fontFamily }}>
                                        Purchase Order Not Yet Issued
                                    </div>
                                    <p className="mb-0 text-muted" style={{ fontSize: "0.84rem", fontFamily }}>
                                        The procurement office is still preparing this Purchase Order. Supplier response is not yet available.
                                    </p>
                                </div>
                            )}
                        </div>
                    </SectionCard>

                    {/* Timeline */}
                    <SectionCard title="Timeline" className="mb-0">
                        <div className="p-4">
                            <TimelineStep
                                icon="bi-file-earmark-text"
                                title="PO Generated"
                                date={purchaseOrder.created_at}
                            />

                            <TimelineStep
                                icon="bi-send"
                                title="PO Issued"
                                date={purchaseOrder.issued_at}
                            />

                            {purchaseOrder.status === "ACCEPTED" ? (
                                <TimelineStep
                                    icon="bi-check-lg"
                                    title="Supplier Accepted"
                                    date={purchaseOrder.accepted_at}
                                    tone="success"
                                    last
                                />
                            ) : purchaseOrder.status === "REJECTED" ? (
                                <TimelineStep
                                    icon="bi-x-lg"
                                    title="Supplier Rejected"
                                    date={purchaseOrder.rejected_at}
                                    tone="danger"
                                    last
                                />
                            ) : (
                                <TimelineStep
                                    icon="bi-hourglass-split"
                                    title="Supplier Response"
                                    date={null}
                                    last
                                />
                            )}
                        </div>
                    </SectionCard>
                </div>
            </div>

            <AcceptPOModal
                show={showAcceptModal}
                purchaseOrder={purchaseOrder}
                loading={acceptLoading}
                onClose={() => setShowAcceptModal(false)}
                onConfirm={handleAcceptPO}
            />

            <RejectPOModal
                show={showRejectModal}
                purchaseOrder={purchaseOrder}
                loading={rejectLoading}
                onClose={() => setShowRejectModal(false)}
                onConfirm={handleRejectPO}
            />
        </SupplierLayout>
    );
};

export default PurchaseOrderDetails;

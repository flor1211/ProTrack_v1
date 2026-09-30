import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import IssuePurchaseOrderModal from "../../../components/procurement/modals/IssuePurchaseOrderModal";

import {
    getPurchaseOrderDetails,
    issuePurchaseOrder,
} from "../../../services/purchaseOrderService";

/* -------------------------------------------------------------------------- */
/* Design tokens                                                              */
/* -------------------------------------------------------------------------- */
const CRIMSON = "#8B0000";
const CRIMSON_DARK = "#6F0000";
const INK = "#1A1A1A";
const MUTED = "#7A7A7A";
const BORDER = "#E5E1DC";
const SOFT_BG = "#FAF9F7";
const GREEN = "#1E7E34";
const BLUE = "#1560BD";
const RED = "#B00020";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    pageTitle: {
        fontSize: "1.4rem",
        fontWeight: 800,
        color: "#1F2329",
        fontFamily,
        margin: 0,
    },
    pageSubtitle: {
        fontSize: "0.88rem",
        color: MUTED,
        fontFamily,
        margin: 0,
    },
    headerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "16px",
        border: `1px solid ${BORDER}`,
        padding: "22px",
        marginBottom: "16px",
        boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
    },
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
        fontWeight: 800,
        color: CRIMSON,
        fontFamily,
        fontSize: "15px",
    },
    sectionBody: {
        padding: "20px",
    },
    infoLabel: {
        fontSize: "10.5px",
        fontWeight: 800,
        letterSpacing: "0.055em",
        color: MUTED,
        textTransform: "uppercase",
        margin: "0 0 5px 0",
        fontFamily,
    },
    infoValue: {
        fontSize: "14px",
        fontWeight: 700,
        color: INK,
        margin: 0,
        fontFamily,
        wordBreak: "break-word",
    },
    infoValueSoft: {
        fontSize: "14px",
        fontWeight: 500,
        color: INK,
        margin: 0,
        fontFamily,
        wordBreak: "break-word",
    },
    actionBtn: {
        border: "none",
        borderRadius: "7px",
        padding: "0.55rem 1rem",
        fontSize: "0.82rem",
        fontWeight: 700,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
        transition: "all 0.15s ease",
    },
    actionBtnDisabled: {
        border: `1px solid ${BORDER}`,
        borderRadius: "7px",
        padding: "0.55rem 1rem",
        fontSize: "0.82rem",
        fontWeight: 700,
        color: "#8A8A8A",
        backgroundColor: "#F2F2F2",
        whiteSpace: "nowrap",
        cursor: "not-allowed",
        fontFamily,
    },
};

/* -------------------------------------------------------------------------- */
/* Small reusable UI helpers                                                  */
/* -------------------------------------------------------------------------- */
const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        aria-label="Go back"
        style={{
            background: "#FFFFFF",
            border: "1px solid #D1D5DB",
            borderRadius: 7,
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
        }}
    >
        <svg
            width="10"
            height="16"
            viewBox="0 0 10 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M8 2L2 8L8 14"
                stroke={CRIMSON}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    </button>
);

const StatusBadge = ({ status, compact = false }) => {
    const config = useMemo(() => {
        switch (status) {
            case "DRAFT":
                return { label: "Draft", bg: "#ECECEC", color: "#555555", icon: "bi-file-earmark" };
            case "ISSUED":
                return { label: "Issued", bg: "#E3F0FF", color: BLUE, icon: "bi-send" };
            case "ACCEPTED":
                return { label: "Accepted", bg: "#E7F6EC", color: GREEN, icon: "bi-check-circle" };
            case "REJECTED":
                return { label: "Rejected", bg: "#FDEAEA", color: RED, icon: "bi-x-circle" };
            case "CANCELLED":
                return { label: "Cancelled", bg: "#FDEAEA", color: RED, icon: "bi-slash-circle" };
            default:
                return {
                    label: status ? String(status).replaceAll("_", " ") : "-",
                    bg: "#ECECEC",
                    color: "#555555",
                    icon: "bi-circle",
                };
        }
    }, [status]);

    return (
        <span
            className="badge rounded-pill d-inline-flex align-items-center gap-1"
            style={{
                backgroundColor: config.bg,
                color: config.color,
                fontWeight: 700,
                fontSize: compact ? "0.68rem" : "0.74rem",
                padding: compact ? "0.38rem 0.68rem" : "0.45rem 0.75rem",
                fontFamily,
            }}
        >
            <i className={`bi ${config.icon}`} />
            {config.label}
        </span>
    );
};

const InfoField = ({ label, value, muted = false, children }) => (
    <div>
        <p style={styles.infoLabel}>{label}</p>
        {children || (
            <p style={muted ? styles.infoValueSoft : styles.infoValue}>
                {value || "-"}
            </p>
        )}
    </div>
);

const formatCurrency = (value) =>
    `₱${Number(value || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const formatDateTime = (value) => {
    if (!value) return "Pending";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getItemUnitPrice = (item) =>
    item?.unit_price ?? item?.quoted_unit_price ?? item?.unit_cost ?? 0;

const getItemLineTotal = (item) => {
    if (item?.line_total != null) return item.line_total;
    if (item?.total != null) return item.total;
    if (item?.estimated_total != null) return item.estimated_total;

    const quantity = Number(item?.quantity || 0);
    const unitPrice = Number(getItemUnitPrice(item) || 0);
    return quantity * unitPrice;
};

const getItemName = (item) =>
    item?.quoted_item_name ||
    item?.offered_item_name ||
    item?.item_name ||
    item?.product_name ||
    "-";

const getItemSpecification = (item) =>
    item?.offered_specifications ||
    item?.quoted_specifications ||
    item?.specifications ||
    item?.specification ||
    "-";

const getItemRequestedSpecification = (item) =>
    item?.requested_specification ||
    item?.pr_specification ||
    null;

const getTimelineSteps = (purchaseOrder) => [
    {
        key: "generated",
        label: "Purchase Order Generated",
        date: purchaseOrder?.created_at,
        tone: "neutral",
    },
    {
        key: "issued",
        label: "Purchase Order Issued",
        date: purchaseOrder?.issued_at,
        tone: "issued",
    },
    {
        key: "accepted",
        label: "Supplier Accepted",
        date: purchaseOrder?.accepted_at,
        tone: "accepted",
    },
    {
        key: "rejected",
        label: "Supplier Rejected",
        date: purchaseOrder?.rejected_at,
        tone: "rejected",
    },
];

const getTimelineTone = (step) => {
    if (step.tone === "accepted") {
        return { bg: "#E7F6EC", border: "#B9E2C2", icon: "#1E7E34", line: "#CBE7D0" };
    }
    if (step.tone === "rejected") {
        return { bg: "#FDEAEA", border: "#F1B4B8", icon: "#B00020", line: "#F0CED1" };
    }
    if (step.tone === "issued") {
        return { bg: "#E3F0FF", border: "#BED8FA", icon: BLUE, line: "#D6E6FB" };
    }
    return { bg: "#F2F2F2", border: "#D8D8D8", icon: "#777777", line: BORDER };
};

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */
const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [activeTab, setActiveTab] = useState("overview");
    const [showIssueModal, setShowIssueModal] = useState(false);
    const [issuing, setIssuing] = useState(false);

    useEffect(() => {
        fetchPurchaseOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchPurchaseOrder = async () => {
        setLoading(true);
        setErrorMessage("");

        try {
            const response = await getPurchaseOrderDetails(id);
            setPurchaseOrder(response?.data || null);
        } catch (error) {
            console.error(error);
            setPurchaseOrder(null);
            setErrorMessage(
                error?.response?.data?.message ||
                "Failed to load the Purchase Order. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleIssuePurchaseOrder = async () => {
        try {
            setIssuing(true);
            await issuePurchaseOrder(id);
            await fetchPurchaseOrder();
            setShowIssueModal(false);
        } catch (error) {
            console.error(error);
            alert(
                error?.response?.data?.message ||
                "Failed to issue Purchase Order."
            );
        } finally {
            setIssuing(false);
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/head/po")} />
                    <div>
                        <h4 style={styles.pageTitle}>Purchase Order</h4>
                        <p style={styles.pageSubtitle}>
                            Manage and track the PO through supplier response.
                        </p>
                    </div>
                </div>

                <div style={styles.sectionCard}>
                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            role="status"
                            style={{ color: CRIMSON }}
                        />
                        <p
                            className="mt-3 mb-0"
                            style={{ color: MUTED, fontFamily }}
                        >
                            Loading Purchase Order...
                        </p>
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!purchaseOrder) {
        return (
            <ProcurementHeadLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/head/po")} />
                    <div>
                        <h4 style={styles.pageTitle}>Purchase Order</h4>
                        <p style={styles.pageSubtitle}>
                            Manage and track the PO through supplier response.
                        </p>
                    </div>
                </div>

                <div style={styles.sectionCard}>
                    <div className="text-center py-5 px-3">
                        <div
                            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                            style={{
                                width: 50,
                                height: 50,
                                backgroundColor: "#FDEAEA",
                                color: RED,
                            }}
                        >
                            <i className="bi bi-file-earmark-x fs-4" />
                        </div>
                        <h6
                            className="fw-bold mb-2"
                            style={{ color: INK, fontFamily }}
                        >
                            Purchase Order not found
                        </h6>
                        <p
                            className="mb-3"
                            style={{ color: MUTED, fontFamily, fontSize: 13 }}
                        >
                            {errorMessage ||
                                "The requested Purchase Order could not be loaded."}
                        </p>
                        <button
                            type="button"
                            style={styles.actionBtn}
                            onClick={fetchPurchaseOrder}
                        >
                            <i className="bi bi-arrow-clockwise me-2" />
                            Retry
                        </button>
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    const items = purchaseOrder.items || [];
    const documents = purchaseOrder.documents || [];
    const timeline = purchaseOrder.timeline || {};
    const status = purchaseOrder.status;
    const timelineSteps = getTimelineSteps(purchaseOrder);

    const hasSupplierResponse = Boolean(
        purchaseOrder.accepted_at || purchaseOrder.rejected_at
    );

    const nextActionText = {
        DRAFT: "Review the Purchase Order details, then issue it to the awarded supplier.",
        ISSUED: "The Purchase Order has been issued and is waiting for the supplier to accept or reject it.",
        ACCEPTED: "The supplier accepted the Purchase Order. The procurement activity is complete.",
        REJECTED: "The supplier rejected the Purchase Order. The procurement activity has been cancelled.",
        CANCELLED: "The Purchase Order has been cancelled.",
    }[status] || "Review the current Purchase Order status and available actions.";

    return (
        <ProcurementHeadLayout>
            {/* Page heading */}
            <div className="d-flex align-items-center justify-content-between gap-3 mb-4 flex-wrap">
                <div className="d-flex align-items-center gap-3">
                    <BackButton onClick={() => navigate("/head/po")} />
                    <div>
                        <h4 style={styles.pageTitle}>Purchase Order</h4>
                        <p style={styles.pageSubtitle}>
                            Manage and track the PO through supplier response.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={fetchPurchaseOrder}
                    disabled={loading}
                    style={loading ? styles.actionBtnDisabled : {
                        ...styles.actionBtnDisabled,
                        color: INK,
                        backgroundColor: "#FFFFFF",
                        cursor: "pointer",
                    }}
                >
                    <i className="bi bi-arrow-clockwise me-2" />
                    Refresh
                </button>
            </div>

            {/* ---------------------------------------------------------------- */}
            {/* Header / summary                                                  */}
            {/* ---------------------------------------------------------------- */}
            <div style={styles.headerCard}>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <div>
                        <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                            <h4
                                className="mb-0"
                                style={{
                                    fontWeight: 850,
                                    color: INK,
                                    fontFamily,
                                    fontSize: "1.25rem",
                                }}
                            >
                                {purchaseOrder.po_number || "Purchase Order"}
                            </h4>
                            <StatusBadge status={status} />
                        </div>
                        <p
                            className="mb-0"
                            style={{
                                color: MUTED,
                                fontFamily,
                                fontSize: 13,
                            }}
                        >
                            Generated from {purchaseOrder.rfq_number || "-"} for {purchaseOrder.pr_number || "-"}
                        </p>
                    </div>

                    <div className="text-lg-end">
                        <p style={styles.infoLabel}>PO Amount</p>
                        <p
                            className="mb-0"
                            style={{
                                ...styles.infoValue,
                                fontSize: "1.35rem",
                                color: CRIMSON,
                            }}
                        >
                            {formatCurrency(purchaseOrder.amount)}
                        </p>
                    </div>
                </div>

                <div
                    className="row g-3 mt-2 pt-3"
                    style={{ borderTop: `1px solid ${BORDER}` }}
                >
                    <div className="col-md-3 col-sm-6">
                        <InfoField label="RFQ Number" value={purchaseOrder.rfq_number} />
                    </div>
                    <div className="col-md-3 col-sm-6">
                        <InfoField label="Purchase Request" value={purchaseOrder.pr_number} />
                    </div>
                    <div className="col-md-3 col-sm-6">
                        <InfoField label="Department" value={purchaseOrder.department} muted />
                    </div>
                    <div className="col-md-3 col-sm-6">
                        <InfoField label="Created" value={formatDateTime(purchaseOrder.created_at)} muted />
                    </div>
                </div>
            </div>

            {/* ---------------------------------------------------------------- */}
            {/* Tabs                                                              */}
            {/* ---------------------------------------------------------------- */}
            <div
                className="d-flex"
                style={{
                    gap: 4,
                    borderBottom: `2px solid ${BORDER}`,
                    marginBottom: 16,
                    flexWrap: "wrap",
                }}
            >
                {[
                    ["overview", "Overview", "bi-layout-text-window"],
                    ["items", "PO Items", "bi-basket3"],
                    ["documents", "Documents", "bi-folder2-open"],
                    ["timeline", "Timeline", "bi-clock-history"],
                ].map(([key, label, icon]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setActiveTab(key)}
                        style={{
                            border: "none",
                            background: "none",
                            padding: "10px 15px",
                            fontSize: 13.5,
                            fontWeight: activeTab === key ? 700 : 600,
                            fontFamily,
                            color: activeTab === key ? CRIMSON : MUTED,
                            borderBottom:
                                activeTab === key
                                    ? `2px solid ${CRIMSON}`
                                    : "2px solid transparent",
                            marginBottom: -2,
                            cursor: "pointer",
                        }}
                    >
                        <i className={`bi ${icon} me-2`} />
                        {label}
                    </button>
                ))}
            </div>

            {/* ---------------------------------------------------------------- */}
            {/* Overview                                                          */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === "overview" && (
                <>
                    <div style={styles.sectionCard}>
                        <div style={styles.sectionHeader}>
                            <i className="bi bi-file-earmark-text me-2" />
                            Purchase Order Information
                        </div>
                        <div style={styles.sectionBody}>
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <InfoField label="PO Number" value={purchaseOrder.po_number} />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="PO Status">
                                        <StatusBadge status={status} compact />
                                    </InfoField>
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="RFQ Number" value={purchaseOrder.rfq_number} />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Purchase Request" value={purchaseOrder.pr_number} />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Department" value={purchaseOrder.department} muted />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Amount" value={formatCurrency(purchaseOrder.amount)} />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Generated At" value={formatDateTime(purchaseOrder.created_at)} muted />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Issued At" value={formatDateTime(purchaseOrder.issued_at)} muted />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={styles.sectionCard}>
                        <div style={styles.sectionHeader}>
                            <i className="bi bi-building me-2" />
                            Awarded Supplier
                        </div>
                        <div style={styles.sectionBody}>
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <InfoField label="Supplier" value={purchaseOrder.supplier} />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Contact Person" value={purchaseOrder.supplier_contact} muted />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Supplier Email" value={purchaseOrder.supplier_email} muted />
                                </div>
                                <div className="col-md-6">
                                    <InfoField label="Supplier Response">
                                        {hasSupplierResponse ? (
                                            <StatusBadge
                                                status={purchaseOrder.accepted_at ? "ACCEPTED" : "REJECTED"}
                                                compact
                                            />
                                        ) : (
                                            <span
                                                className="badge rounded-pill"
                                                style={{
                                                    backgroundColor: status === "ISSUED" ? "#E3F0FF" : "#ECECEC",
                                                    color: status === "ISSUED" ? BLUE : "#666666",
                                                    fontWeight: 700,
                                                    fontSize: "0.68rem",
                                                    padding: "0.38rem 0.68rem",
                                                }}
                                            >
                                                {status === "ISSUED" ? "Awaiting Response" : "Not Yet Issued"}
                                            </span>
                                        )}
                                    </InfoField>
                                </div>
                            </div>
                        </div>
                    </div>

                    {status === "REJECTED" && purchaseOrder.rejection_remarks && (
                        <div style={styles.sectionCard}>
                            <div style={{
                                ...styles.sectionHeader,
                                color: RED,
                            }}>
                                <i className="bi bi-exclamation-circle me-2" />
                                Supplier Rejection
                            </div>
                            <div style={styles.sectionBody}>
                                <div
                                    style={{
                                        backgroundColor: "#FFF5F5",
                                        border: "1px solid #F1D0D3",
                                        borderRadius: 10,
                                        padding: 14,
                                    }}
                                >
                                    <p style={styles.infoLabel}>Rejection Remarks</p>
                                    <p
                                        className="mb-0"
                                        style={{
                                            ...styles.infoValueSoft,
                                            lineHeight: 1.65,
                                        }}
                                    >
                                        {purchaseOrder.rejection_remarks}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={styles.sectionCard}>
                        <div style={styles.sectionHeader}>
                            <i className="bi bi-signpost-2 me-2" />
                            Current Supplier Response
                        </div>
                        <div style={styles.sectionBody}>
                            {status === "DRAFT" && (
                                <div className="d-flex align-items-start gap-3">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 42, height: 42, backgroundColor: "#F2F2F2", color: "#666" }}
                                    >
                                        <i className="bi bi-pencil-square" />
                                    </div>
                                    <div>
                                        <p style={{ ...styles.infoValue, marginBottom: 4 }}>
                                            PO is ready for issuance
                                        </p>
                                        <p style={{ ...styles.infoValueSoft, lineHeight: 1.6 }}>
                                            The awarded supplier has not received this PO yet. Issue the Purchase Order after reviewing the details.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {status === "ISSUED" && (
                                <div className="d-flex align-items-start gap-3">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 42, height: 42, backgroundColor: "#E3F0FF", color: BLUE }}
                                    >
                                        <i className="bi bi-hourglass-split" />
                                    </div>
                                    <div>
                                        <p style={{ ...styles.infoValue, marginBottom: 4 }}>
                                            Waiting for supplier response
                                        </p>
                                        <p style={{ ...styles.infoValueSoft, lineHeight: 1.6 }}>
                                            The supplier can now review the issued Purchase Order and choose to accept or reject it.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {status === "ACCEPTED" && (
                                <div className="d-flex align-items-start gap-3">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 42, height: 42, backgroundColor: "#E7F6EC", color: GREEN }}
                                    >
                                        <i className="bi bi-check-lg" />
                                    </div>
                                    <div>
                                        <p style={{ ...styles.infoValue, marginBottom: 4, color: GREEN }}>
                                            Supplier accepted the Purchase Order
                                        </p>
                                        <p style={{ ...styles.infoValueSoft, lineHeight: 1.6 }}>
                                            Accepted on {formatDateTime(purchaseOrder.accepted_at)}. The procurement activity is now complete.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {status === "REJECTED" && (
                                <div className="d-flex align-items-start gap-3">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 42, height: 42, backgroundColor: "#FDEAEA", color: RED }}
                                    >
                                        <i className="bi bi-x-lg" />
                                    </div>
                                    <div>
                                        <p style={{ ...styles.infoValue, marginBottom: 4, color: RED }}>
                                            Supplier rejected the Purchase Order
                                        </p>
                                        <p style={{ ...styles.infoValueSoft, lineHeight: 1.6 }}>
                                            Rejected on {formatDateTime(purchaseOrder.rejected_at)}. The procurement activity has been cancelled.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {status === "CANCELLED" && (
                                <div className="d-flex align-items-start gap-3">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 42, height: 42, backgroundColor: "#FDEAEA", color: RED }}
                                    >
                                        <i className="bi bi-slash-circle" />
                                    </div>
                                    <div>
                                        <p style={{ ...styles.infoValue, marginBottom: 4, color: RED }}>
                                            Purchase Order cancelled
                                        </p>
                                        <p style={{ ...styles.infoValueSoft, lineHeight: 1.6 }}>
                                            No further action is available for this Purchase Order.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* Items                                                             */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === "items" && (
                <div style={styles.sectionCard}>
                    <div style={styles.sectionHeader}>
                        <i className="bi bi-basket3 me-2" />
                        Purchase Order Items
                    </div>
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th
                                        className="py-3 ps-3 text-white"
                                        style={{ backgroundColor: CRIMSON, fontSize: 12, fontWeight: 700 }}
                                    >
                                        PRODUCT
                                    </th>
                                    <th
                                        className="py-3 text-white"
                                        style={{ backgroundColor: CRIMSON, fontSize: 12, fontWeight: 700 }}
                                    >
                                        SPECIFICATION
                                    </th>
                                    <th
                                        className="py-3 text-white text-center"
                                        style={{ backgroundColor: CRIMSON, fontSize: 12, fontWeight: 700 }}
                                    >
                                        QTY
                                    </th>
                                    <th
                                        className="py-3 text-white text-center"
                                        style={{ backgroundColor: CRIMSON, fontSize: 12, fontWeight: 700 }}
                                    >
                                        UNIT
                                    </th>
                                    <th
                                        className="py-3 text-white text-end"
                                        style={{ backgroundColor: CRIMSON, fontSize: 12, fontWeight: 700 }}
                                    >
                                        UNIT PRICE
                                    </th>
                                    <th
                                        className="py-3 pe-3 text-white text-end"
                                        style={{ backgroundColor: CRIMSON, fontSize: 12, fontWeight: 700 }}
                                    >
                                        LINE TOTAL
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.length > 0 ? (
                                    items.map((item, index) => {
                                        const requestedSpecification = getItemRequestedSpecification(item);
                                        const specification = getItemSpecification(item);

                                        return (
                                            <tr key={item.id || index}>
                                                <td className="ps-3" style={{ minWidth: 210 }}>
                                                    <p className="mb-1" style={{ ...styles.infoValue, fontSize: 13.5 }}>
                                                        {getItemName(item)}
                                                    </p>
                                                    {item?.product_code && (
                                                        <span style={{ color: MUTED, fontSize: 11, fontFamily }}>
                                                            {item.product_code}
                                                        </span>
                                                    )}
                                                </td>
                                                <td style={{ minWidth: 280 }}>
                                                    <p
                                                        className="mb-1"
                                                        style={{
                                                            ...styles.infoValueSoft,
                                                            fontSize: 13,
                                                            lineHeight: 1.5,
                                                        }}
                                                    >
                                                        {specification}
                                                    </p>
                                                    {requestedSpecification &&
                                                        requestedSpecification !== specification && (
                                                            <div
                                                                style={{
                                                                    marginTop: 7,
                                                                    padding: "7px 9px",
                                                                    backgroundColor: SOFT_BG,
                                                                    borderRadius: 7,
                                                                    border: `1px solid ${BORDER}`,
                                                                }}
                                                            >
                                                                <p
                                                                    style={{
                                                                        ...styles.infoLabel,
                                                                        marginBottom: 2,
                                                                        fontSize: 9,
                                                                    }}
                                                                >
                                                                    Requested Specification
                                                                </p>
                                                                <p
                                                                    className="mb-0"
                                                                    style={{
                                                                        color: MUTED,
                                                                        fontSize: 11.5,
                                                                        fontFamily,
                                                                    }}
                                                                >
                                                                    {requestedSpecification}
                                                                </p>
                                                            </div>
                                                        )}
                                                </td>
                                                <td className="text-center" style={{ fontFamily, fontSize: 13.5 }}>
                                                    {item.quantity ?? "-"}
                                                </td>
                                                <td className="text-center" style={{ fontFamily, fontSize: 13.5 }}>
                                                    {item.unit || "-"}
                                                </td>
                                                <td className="text-end" style={{ fontFamily, fontSize: 13.5 }}>
                                                    {formatCurrency(getItemUnitPrice(item))}
                                                </td>
                                                <td
                                                    className="text-end pe-3"
                                                    style={{ fontFamily, fontSize: 13.5, fontWeight: 750 }}
                                                >
                                                    {formatCurrency(getItemLineTotal(item))}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <div className="text-muted" style={{ fontFamily, fontSize: 13 }}>
                                                No PO items available.
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            {items.length > 0 && (
                                <tfoot>
                                    <tr>
                                        <td colSpan="5" className="text-end py-3" style={{ fontFamily, fontWeight: 700 }}>
                                            PO Total
                                        </td>
                                        <td className="text-end pe-3 py-3" style={{ fontFamily, fontWeight: 800, color: CRIMSON }}>
                                            {formatCurrency(purchaseOrder.amount)}
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* Documents                                                         */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === "documents" && (
                <div style={styles.sectionCard}>
                    <div style={styles.sectionHeader}>
                        <i className="bi bi-folder2-open me-2" />
                        Purchase Order Documents
                    </div>
                    <div style={styles.sectionBody}>
                        {documents.length > 0 ? (
                            <div className="row g-3">
                                {documents.map((document) => (
                                    <div className="col-lg-6" key={document.id || document.file_url}>
                                        <div
                                            className="h-100"
                                            style={{
                                                border: `1px solid ${BORDER}`,
                                                borderRadius: 10,
                                                padding: 15,
                                                backgroundColor: "#FFFFFF",
                                            }}
                                        >
                                            <div className="d-flex align-items-start justify-content-between gap-3">
                                                <div className="d-flex align-items-start gap-3">
                                                    <div
                                                        className="rounded-3 d-flex align-items-center justify-content-center"
                                                        style={{
                                                            width: 40,
                                                            height: 40,
                                                            backgroundColor: "#F7EEEE",
                                                            color: CRIMSON,
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <i className="bi bi-file-earmark-text" />
                                                    </div>
                                                    <div>
                                                        <p style={{ ...styles.infoValue, fontSize: 13.5, marginBottom: 3 }}>
                                                            {document.document_type
                                                                ? String(document.document_type).replaceAll("_", " ")
                                                                : "Document"}
                                                        </p>
                                                        <p style={{ color: MUTED, fontFamily, fontSize: 11.5, margin: 0 }}>
                                                            Uploaded {formatDateTime(document.uploaded_at)}
                                                        </p>
                                                    </div>
                                                </div>

                                                {document.file_url && (
                                                    <a
                                                        href={document.file_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        style={{
                                                            color: CRIMSON,
                                                            textDecoration: "none",
                                                            fontWeight: 700,
                                                            fontFamily,
                                                            fontSize: 12,
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        View <i className="bi bi-box-arrow-up-right ms-1" />
                                                    </a>
                                                )}
                                            </div>

                                            {document.remarks && (
                                                <div
                                                    className="mt-3"
                                                    style={{
                                                        backgroundColor: SOFT_BG,
                                                        borderRadius: 7,
                                                        padding: "8px 10px",
                                                    }}
                                                >
                                                    <p style={{ ...styles.infoLabel, fontSize: 9, marginBottom: 2 }}>
                                                        Remarks
                                                    </p>
                                                    <p className="mb-0" style={{ color: INK, fontFamily, fontSize: 11.5, lineHeight: 1.5 }}>
                                                        {document.remarks}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div
                                className="text-center py-5"
                                style={{
                                    border: `1px dashed ${BORDER}`,
                                    borderRadius: 10,
                                    backgroundColor: SOFT_BG,
                                }}
                            >
                                <div
                                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                                    style={{ width: 48, height: 48, backgroundColor: "#FFFFFF", color: MUTED }}
                                >
                                    <i className="bi bi-folder2-open fs-5" />
                                </div>
                                <p style={{ ...styles.infoValue, marginBottom: 4 }}>No documents uploaded</p>
                                <p style={{ ...styles.infoValueSoft, fontSize: 12.5 }}>
                                    Documents attached to this Purchase Order will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* Timeline                                                          */}
            {/* ---------------------------------------------------------------- */}
            {activeTab === "timeline" && (
                <div style={styles.sectionCard}>
                    <div style={styles.sectionHeader}>
                        <i className="bi bi-clock-history me-2" />
                        Purchase Order Timeline
                    </div>
                    <div style={styles.sectionBody}>
                        {timelineSteps.map((step, index) => {
                            const tone = getTimelineTone(step);
                            const isCompleted = Boolean(step.date);
                            const isLast = index === timelineSteps.length - 1;

                            return (
                                <div
                                    key={step.key}
                                    className="d-flex align-items-start"
                                    style={{ paddingBottom: isLast ? 0 : 22 }}
                                >
                                    <div
                                        className="d-flex flex-column align-items-center me-3"
                                        style={{ minWidth: 38 }}
                                    >
                                        <div
                                            className="rounded-circle d-flex align-items-center justify-content-center"
                                            style={{
                                                width: 38,
                                                height: 38,
                                                backgroundColor: isCompleted ? tone.bg : "#F4F4F4",
                                                border: `1px solid ${isCompleted ? tone.border : "#D8D8D8"}`,
                                                color: isCompleted ? tone.icon : "#A2A2A2",
                                            }}
                                        >
                                            <i
                                                className={
                                                    isCompleted
                                                        ? step.tone === "rejected"
                                                            ? "bi bi-x-lg"
                                                            : "bi bi-check-lg"
                                                        : "bi bi-dot"
                                                }
                                            />
                                        </div>
                                        {!isLast && (
                                            <div
                                                style={{
                                                    width: 2,
                                                    minHeight: 44,
                                                    backgroundColor: isCompleted ? tone.line : BORDER,
                                                    marginTop: 3,
                                                }}
                                            />
                                        )}
                                    </div>

                                    <div className="pt-1">
                                        <p
                                            style={{
                                                ...styles.infoValue,
                                                marginBottom: 4,
                                                color: isCompleted
                                                    ? step.tone === "rejected"
                                                        ? RED
                                                        : INK
                                                    : "#8C8C8C",
                                            }}
                                        >
                                            {step.label}
                                        </p>
                                        <p
                                            className="mb-0"
                                            style={{
                                                color: isCompleted
                                                    ? step.tone === "rejected"
                                                        ? RED
                                                        : step.tone === "issued"
                                                            ? BLUE
                                                            : step.tone === "accepted"
                                                                ? GREEN
                                                                : MUTED
                                                    : MUTED,
                                                fontSize: 12,
                                                fontWeight: isCompleted ? 650 : 500,
                                                fontFamily,
                                            }}
                                        >
                                            {isCompleted ? formatDateTime(step.date) : "Pending"}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        {timeline.rejected_at && purchaseOrder.rejection_remarks && (
                            <div
                                className="mt-4"
                                style={{
                                    backgroundColor: "#FFF5F5",
                                    border: "1px solid #F1D0D3",
                                    borderRadius: 10,
                                    padding: 13,
                                }}
                            >
                                <p style={{ ...styles.infoLabel, color: RED }}>Supplier Rejection Remarks</p>
                                <p className="mb-0" style={{ ...styles.infoValueSoft, lineHeight: 1.6 }}>
                                    {purchaseOrder.rejection_remarks}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* Next Action                                                       */}
            {/* ---------------------------------------------------------------- */}
            <div style={styles.sectionCard}>
                <div style={styles.sectionHeader}>
                    <i className="bi bi-arrow-right-circle me-2" />
                    Next Action
                </div>
                <div style={styles.sectionBody}>
                    <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start gap-3">
                        <div className="d-flex align-items-start gap-3">
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                style={{
                                    width: 40,
                                    height: 40,
                                    backgroundColor:
                                        status === "REJECTED" || status === "CANCELLED"
                                            ? "#FDEAEA"
                                            : status === "ACCEPTED"
                                                ? "#E7F6EC"
                                                : status === "ISSUED"
                                                    ? "#E3F0FF"
                                                    : "#F7EEEE",
                                    color:
                                        status === "REJECTED" || status === "CANCELLED"
                                            ? RED
                                            : status === "ACCEPTED"
                                                ? GREEN
                                                : status === "ISSUED"
                                                    ? BLUE
                                                    : CRIMSON,
                                }}
                            >
                                <i
                                    className={
                                        status === "ACCEPTED"
                                            ? "bi bi-check-circle"
                                            : status === "REJECTED" || status === "CANCELLED"
                                                ? "bi bi-x-circle"
                                                : status === "ISSUED"
                                                    ? "bi bi-hourglass-split"
                                                    : "bi bi-send"
                                    }
                                />
                            </div>
                            <div>
                                <p style={{ ...styles.infoValue, marginBottom: 4 }}>
                                    {status === "DRAFT"
                                        ? "Issue the Purchase Order"
                                        : status === "ISSUED"
                                            ? "Awaiting supplier response"
                                            : status === "ACCEPTED"
                                                ? "Procurement process complete"
                                                : status === "REJECTED"
                                                    ? "Purchase Order rejected"
                                                    : "Purchase Order cancelled"}
                                </p>
                                <p
                                    className="mb-0"
                                    style={{
                                        ...styles.infoValueSoft,
                                        maxWidth: 740,
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {nextActionText}
                                </p>
                            </div>
                        </div>

                        <div className="flex-shrink-0">
                            {status === "DRAFT" && (
                                <button
                                    type="button"
                                    style={styles.actionBtn}
                                    onClick={() => setShowIssueModal(true)}
                                    disabled={issuing}
                                >
                                    <i className="bi bi-send me-2" />
                                    {issuing ? "Issuing..." : "Issue Purchase Order"}
                                </button>
                            )}

                            {status === "ISSUED" && (
                                <button type="button" style={styles.actionBtnDisabled} disabled>
                                    <i className="bi bi-hourglass-split me-2" />
                                    Waiting for Supplier Response
                                </button>
                            )}

                            {status === "ACCEPTED" && (
                                <button type="button" style={{ ...styles.actionBtnDisabled, color: GREEN }} disabled>
                                    <i className="bi bi-check-circle me-2" />
                                    Procurement Complete
                                </button>
                            )}

                            {status === "REJECTED" && (
                                <button type="button" style={{ ...styles.actionBtnDisabled, color: RED }} disabled>
                                    <i className="bi bi-x-circle me-2" />
                                    Supplier Rejected
                                </button>
                            )}

                            {status === "CANCELLED" && (
                                <button type="button" style={{ ...styles.actionBtnDisabled, color: RED }} disabled>
                                    <i className="bi bi-slash-circle me-2" />
                                    Purchase Order Cancelled
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <IssuePurchaseOrderModal
                show={showIssueModal}
                purchaseOrder={purchaseOrder}
                onClose={() => setShowIssueModal(false)}
                onConfirm={handleIssuePurchaseOrder}
            />
        </ProcurementHeadLayout>
    );
};

export default PurchaseOrderDetails;
